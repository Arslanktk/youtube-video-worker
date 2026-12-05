#!/usr/bin/env python3
"""GitHub Actions video worker: render jobs from jobs/ into finished Shorts.

Loop (the same loop Muse runs with the user):
  1. Muse writes a job JSON file into jobs/ (via the GitHub repo) and
     pushes it. The workflow checks the repo out and picks the job up.
  2. The worker renders it: Kokoro narration, Motion Canvas render,
     ffmpeg mux, automated frame check.
  3. The worker writes out/<job-id>.mp4 and out/<job-id>-report.json
     and moves the job file to jobs/done/ (or jobs/failed/).
  4. The workflow uploads the video and the report as artifacts and
     commits the job move back to the repo. Muse downloads the
     artifact, looks at the frames, and uploads to YouTube in the
     browser. The worker never uploads anything, never touches
     YouTube Studio, and never needs a phone number or any secret.

One job at a time, in filename order. A render under heavy parallel
load was OOM-killed on the main machine, so the worker never runs two
renders at once. On GitHub-hosted runners (2 cores, 7 GB RAM) this
matters even more: the workflow always passes --max-jobs 1.

Usage:
  python3 worker.py [--once] [--sync] [--poll-seconds 60]
                    [--max-jobs 1] [--job <filename.json>]
  --once   process whatever is waiting, then exit (for testing)
  --sync   git pull --ff-only before each scan (repo must be a git clone)
  --max-jobs N   process at most N jobs per scan (0 = no limit)
  --job FILE     process only this one job file in jobs/ (with --once)

Environment:
  WORKER_REPO     repo root (default: parent of this file's directory)
  KOKORO_MODEL    kokoro-v1.0.onnx path (default: <repo>/models/kokoro/kokoro-v1.0.onnx)
  KOKORO_VOICES   voices-v1.0.bin path (default: <repo>/models/kokoro/voices-v1.0.bin)
  WORKER_PYTHON   python with kokoro-onnx installed (default: this python)
"""
import argparse
import datetime
import json
import os
import shutil
import signal
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.environ.get("WORKER_REPO", os.path.dirname(HERE))
JOBS_DIR = os.path.join(REPO, "jobs")
DONE_DIR = os.path.join(JOBS_DIR, "done")
FAILED_DIR = os.path.join(JOBS_DIR, "failed")
OUT_DIR = os.path.join(REPO, "out")
WORK_DIR = os.path.join(REPO, "work")
RENDER_DIR = os.path.join(REPO, "render")
MODEL = os.environ.get(
    "KOKORO_MODEL", os.path.join(REPO, "models", "kokoro", "kokoro-v1.0.onnx")
)
VOICES = os.environ.get(
    "KOKORO_VOICES", os.path.join(REPO, "models", "kokoro", "voices-v1.0.bin")
)
WORKER_PYTHON = os.environ.get("WORKER_PYTHON", sys.executable)
VITE_PORT = 9000
# A normal render takes ~2 min. 20 min is generous; the old 60 min let a
# hung render block the queue for an hour before failing (Space Day 5).
RENDER_TIMEOUT_MS = 20 * 60 * 1000

LOG_FILE = os.path.join(REPO, "worker.log")
_vite_proc = None
_stop = False


def log(msg):
    line = f"{datetime.datetime.now().isoformat(timespec='seconds')} {msg}"
    print(line, flush=True)
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass


def run(cmd, cwd=None, env=None, timeout=None):
    merged = dict(os.environ)
    if env:
        merged.update(env)
    return subprocess.run(
        cmd, cwd=cwd, env=merged, timeout=timeout,
        capture_output=True, text=True,
    )


def run_checked(cmd, cwd=None, env=None, timeout=None, step=""):
    r = run(cmd, cwd=cwd, env=env, timeout=timeout)
    if r.returncode != 0:
        tail = (r.stderr or r.stdout or "")[-1500:]
        raise RuntimeError(f"step {step!r} failed (exit {r.returncode}): {tail}")
    return r


def run_streamed(cmd, cwd=None, env=None, timeout=None):
    """Run a command, forwarding its stdout/stderr live line by line,
    and return (returncode, captured_text). Used for the render driver:
    with plain capture_output a stalled driver left no trace in the log
    at all, so a hang was invisible until someone cancelled the run."""
    import queue
    import threading

    merged = dict(os.environ)
    if env:
        merged.update(env)
    p = subprocess.Popen(
        cmd, cwd=cwd, env=merged,
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        text=True, bufsize=1,
    )
    q = queue.Queue()

    def _reader():
        for line in p.stdout:
            q.put(line)
        q.put(None)  # EOF

    threading.Thread(target=_reader, daemon=True).start()
    lines = []
    deadline = time.time() + timeout if timeout else None
    while True:
        try:
            item = q.get(timeout=2)
        except queue.Empty:
            item = ""
        if item is None:
            break
        if item:
            print(item, end="", flush=True)
            lines.append(item)
        if deadline is not None and time.time() > deadline:
            p.kill()
            p.wait()
            raise subprocess.TimeoutExpired(cmd, timeout)
    p.wait()
    return p.returncode, "".join(lines)


def ffprobe_duration(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", path])
    return float(r.stdout.strip()) if r.returncode == 0 else 0.0


def vite_running():
    try:
        import urllib.request

        with urllib.request.urlopen(
            f"http://127.0.0.1:{VITE_PORT}/", timeout=3
        ) as resp:
            return resp.status == 200
    except Exception:
        return False


def ensure_vite():
    global _vite_proc
    if vite_running():
        return
    log("starting vite dev server on port 9000")
    logf = open(os.path.join(REPO, "vite.log"), "ab")
    _vite_proc = subprocess.Popen(
        ["npx", "vite", "--port", "9000", "--host", "127.0.0.1"],
        cwd=RENDER_DIR, stdout=logf, stderr=subprocess.STDOUT,
        start_new_session=True,
    )
    deadline = time.time() + 180
    while time.time() < deadline:
        if vite_running():
            log("vite is up")
            return
        if _vite_proc.poll() is not None:
            raise RuntimeError("vite exited during startup, see vite.log")
        time.sleep(2)
    raise RuntimeError("vite did not come up within 180 s, see vite.log")


def stop_vite():
    global _vite_proc
    if _vite_proc is not None:
        try:
            _vite_proc.terminate()
            _vite_proc.wait(timeout=10)
        except Exception:
            try:
                _vite_proc.kill()
            except Exception:
                pass
        _vite_proc = None


def process_job(job_path):
    job_id = os.path.splitext(os.path.basename(job_path))[0]
    log(f"--- job {job_id} ---")
    steps = []
    report = {
        "job_id": job_id,
        "status": "failed",
        "started_at": datetime.datetime.now().isoformat(timespec="seconds"),
    }
    job_work = os.path.join(WORK_DIR, job_id)
    os.makedirs(job_work, exist_ok=True)
    narration_dir = os.path.join(job_work, "narration")
    frames_dir = os.path.join(job_work, "frames")
    try:
        with open(job_path, encoding="utf-8") as f:
            job = json.load(f)
        title = job.get("title", job_id)
        report["title"] = title
        report["channel"] = job.get("channel", "")
        steps.append("job loaded")
        if not job.get("narration") or not job.get("scenes"):
            raise RuntimeError("job has empty narration or scenes")

        # 1. Narration (Kokoro, local, offline).
        segments_path = os.path.join(job_work, "segments.json")
        with open(segments_path, "w", encoding="utf-8") as f:
            json.dump(job["narration"], f)
        r = run_checked(
            [WORKER_PYTHON, os.path.join(HERE, "narrate.py"),
             "--segments", segments_path,
             "--voice", job.get("voice", "af_heart"),
             "--speed", str(job.get("voice_speed", 1.0)),
             "--model", MODEL, "--voices", VOICES,
             "--out-dir", narration_dir],
            step="narrate",
        )
        narration = json.loads(r.stdout.strip().splitlines()[-1])
        narration_path = os.path.join(job_work, "narration.json")
        with open(narration_path, "w", encoding="utf-8") as f:
            json.dump(narration, f)
        log(f"narration: {narration['total']}s across "
            f"{len(narration['segments'])} segments")
        steps.append("narration done")

        # 2. Join segments to one mp3 and check its length.
        concat_path = os.path.join(job_work, "concat.txt")
        with open(concat_path, "w", encoding="utf-8") as f:
            for seg in narration["segments"]:
                f.write(f"file '{seg['file']}'\n")
        mp3_path = os.path.join(job_work, "narration.mp3")
        run_checked(
            ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
             "-i", concat_path, "-c:a", "libmp3lame", "-q:a", "2", mp3_path],
            step="concat narration",
        )
        mp3_dur = ffprobe_duration(mp3_path)
        if abs(mp3_dur - narration["total"]) > 0.5:
            raise RuntimeError(
                f"narration mp3 is {mp3_dur:.2f}s but segments sum to "
                f"{narration['total']:.2f}s"
            )
        steps.append("narration joined")

        # 3. Build the Motion Canvas scene (validates the job).
        r = run_checked(
            [sys.executable, os.path.join(HERE, "build_scene.py"),
             "--job", job_path, "--durations", narration_path,
             "--render-dir", RENDER_DIR],
            step="build scene",
        )
        build = json.loads(r.stdout.strip().splitlines()[-1])
        total = build["total_seconds"]
        report["expected_duration"] = total
        log(f"scene built: {build['scenes']} scenes, {total}s total")
        steps.append("scene built")

        # 4. Render (silent video; audio is muxed on afterwards).
        # Streamed, not captured: a stalled driver must leave a visible
        # trail in the log instead of vanishing silently.
        ensure_vite()
        raw_video = os.path.join(RENDER_DIR, "output", "project.mp4")
        if os.path.exists(raw_video):
            os.remove(raw_video)
        rc, driver_out = run_streamed(
            ["node", os.path.join(HERE, "render-driver.mjs"), "--render"],
            cwd=RENDER_DIR,
            env={"RENDER_TIMEOUT_MS": str(RENDER_TIMEOUT_MS),
                 "MC_PROJECT": RENDER_DIR},
            timeout=(RENDER_TIMEOUT_MS // 1000) + 600,
        )
        if rc != 0:
            tail = driver_out[-1500:]
            raise RuntimeError(
                f"step 'motion canvas render' failed (exit {rc}): {tail}"
            )
        if not os.path.exists(raw_video) or ffprobe_duration(raw_video) <= 0:
            raise RuntimeError("render produced no readable project.mp4")
        steps.append("render done")

        # 5. Mux narration with the 0.5 s offset (house convention).
        final_path = os.path.join(OUT_DIR, f"{job_id}.mp4")
        run_checked(
            ["ffmpeg", "-y", "-v", "error", "-i", raw_video,
             "-itsoffset", "0.5", "-i", mp3_path,
             "-map", "0:v", "-map", "1:a", "-c:v", "copy",
             "-c:a", "aac", "-b:a", "128k", final_path],
            step="mux narration",
        )
        steps.append("mux done")

        # 6. Automated frame + audio check.
        r = run(
            [sys.executable, os.path.join(HERE, "frame_check.py"),
             "--video", final_path,
             "--expected-duration", str(total),
             "--expected-cuts", str(max(len(job["scenes"]) - 1, 0)),
             "--frames-dir", frames_dir],
        )
        frame_report = json.loads(r.stdout)
        report["frame_check"] = frame_report
        report["frames"] = frame_report.get("frames", {})
        if r.returncode != 0:
            failed = [c for c in frame_report["checks"] if not c["pass"]]
            raise RuntimeError(
                "frame check failed: "
                + "; ".join(f"{c['check']} ({c['detail']})" for c in failed)
            )
        steps.append("frame check passed")

        # 7. Carry the upload metadata through for Muse.
        report["status"] = "ready"
        report["output_file"] = final_path
        report["duration"] = ffprobe_duration(final_path)
        report["description"] = job.get("description", "")
        report["tags"] = job.get("tags", [])
        report["hashtags"] = job.get("hashtags", [])
        report["thumbnail_text"] = job.get("thumbnail_text", "")
        report["thumbnail_prompts"] = job.get("thumbnail_prompts", [])
        report["settings"] = job.get("settings", {})
        log(f"job {job_id} READY: {final_path}")
    except Exception as e:
        report["status"] = "failed"
        report["error"] = str(e)
        report["step"] = steps[-1] if steps else "start"
        log(f"job {job_id} FAILED at {report['step']}: {e}")
    finally:
        report["steps"] = steps
        report["finished_at"] = datetime.datetime.now().isoformat(timespec="seconds")

    report_path = os.path.join(OUT_DIR, f"{job_id}-report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    dest = DONE_DIR if report["status"] == "ready" else FAILED_DIR
    os.makedirs(dest, exist_ok=True)
    shutil.move(job_path, os.path.join(dest, os.path.basename(job_path)))
    # The scene file is part of the job record; move it with the job.
    scene_src = os.path.join(JOBS_DIR, f"{job_id}.scene.tsx")
    if os.path.exists(scene_src):
        shutil.move(scene_src, os.path.join(dest, os.path.basename(scene_src)))
    log(f"job {job_id} -> {os.path.basename(dest)}/, report {report_path}")
    return report["status"]


def scan_and_run(max_jobs=0, only_job=None):
    os.makedirs(JOBS_DIR, exist_ok=True)
    os.makedirs(DONE_DIR, exist_ok=True)
    os.makedirs(FAILED_DIR, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(WORK_DIR, exist_ok=True)
    if only_job:
        path = os.path.join(JOBS_DIR, os.path.basename(only_job))
        if not os.path.exists(path):
            raise RuntimeError(f"job not found in jobs/: {only_job}")
        process_job(path)
        return 1
    waiting = sorted(
        f for f in os.listdir(JOBS_DIR) if f.endswith(".json")
    )
    done = 0
    for name in waiting:
        if _stop:
            break
        if max_jobs and done >= max_jobs:
            break
        process_job(os.path.join(JOBS_DIR, name))
        done += 1
    return done


def main():
    ap = argparse.ArgumentParser(description="GitHub Actions video worker")
    ap.add_argument("--once", action="store_true")
    ap.add_argument("--sync", action="store_true",
                    help="git pull before each scan")
    ap.add_argument("--poll-seconds", type=int, default=60)
    ap.add_argument("--max-jobs", type=int, default=0,
                    help="process at most N jobs per scan (0 = no limit); "
                         "GitHub Actions always passes 1")
    ap.add_argument("--job", default=None,
                    help="process only this one job file in jobs/ "
                         "(use with --once)")
    args = ap.parse_args()

    def _handle(signum, frame):
        global _stop
        _stop = True
        log("shutdown requested")

    signal.signal(signal.SIGINT, _handle)
    signal.signal(signal.SIGTERM, _handle)

    log(f"worker started, repo {REPO}")
    try:
        while not _stop:
            if args.sync:
                r = run(["git", "-C", REPO, "pull", "--ff-only"])
                if r.returncode != 0:
                    log("git pull failed (offline or not a git repo); "
                        "continuing with local jobs")
            try:
                scan_and_run(max_jobs=args.max_jobs, only_job=args.job)
            except RuntimeError as e:
                log(f"scan failed: {e}")
                return 2
            if args.once or _stop:
                break
            for _ in range(args.poll_seconds):
                if _stop:
                    break
                time.sleep(1)
    finally:
        stop_vite()
        log("worker stopped")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
