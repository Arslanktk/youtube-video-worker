#!/usr/bin/env python3
"""Build the Motion Canvas scene for one job.

Reads a job JSON file plus the measured narration segment durations,
and writes into the render project:
  render/src/job-data.ts    the job, as a TypeScript literal
  render/src/project.meta   range = intro + sum(scene durations) + hold
  render/src/scenes/worker-scene.tsx   copy of worker/scene-template.tsx

Scene durations are measured, not guessed: each scene lasts its
narration segment plus the 0.2 s silence gap, exactly like the
hand-timed day41.tsx (0.5 intro + narration + 2.0 hold).

Job images: scene image files must live in jobs/assets/<job-id>/ next
to the job file. They are copied into render/public/img/ and the scene
image path is rewritten to /img/<basename>. Images should already be
landscape crops (1152x752 is the house crop); the template shows them
at 980 px wide.

Usage:
  python3 build_scene.py --job jobs/<job-id>.json \
      --durations work/<job-id>/narration.json \
      --render-dir render
"""
import argparse
import json
import os
import re
import shutil
import sys

INTRO = 0.5
HOLD = 2.0
GAP = 0.2

BANNED_TEXT = [
    (re.compile(r"\bhook\b", re.IGNORECASE), 'the word "hook"'),
    (re.compile(r"free\s+calculator", re.IGNORECASE), '"free calculator"'),
]

KOKORO_VOICES = {
    "af_heart", "af_bella", "af_nicole", "af_sky",
    "am_adam", "am_eric", "am_fenrir", "am_liam", "am_michael",
    "am_onyx", "am_puck",
    "bm_fable", "bm_george",
    "hm_omega", "hm_psi",
}

HEX = re.compile(r"^#[0-9a-fA-F]{6}$")


def fail(msg: str) -> None:
    print(f"ERROR: {msg}", file=sys.stderr)
    raise SystemExit(2)


def check_banned(where: str, text: str) -> None:
    for pattern, name in BANNED_TEXT:
        if pattern.search(text or ""):
            fail(f"banned text in {where}: {name} (standing rule, job rejected)")


def main() -> int:
    ap = argparse.ArgumentParser(description="Build Motion Canvas scene from a job")
    ap.add_argument("--job", required=True)
    ap.add_argument("--durations", required=True,
                    help="narration.json from narrate.py")
    ap.add_argument("--render-dir", required=True)
    ap.add_argument("--template", default=None,
                    help="scene-template.tsx (default: next to this script)")
    args = ap.parse_args()

    template = args.template or os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "scene-template.tsx"
    )
    with open(args.job, encoding="utf-8") as f:
        job = json.load(f)
    with open(args.durations, encoding="utf-8") as f:
        narration = json.load(f)

    job_id = job.get("job_id", os.path.splitext(os.path.basename(args.job))[0])

    # ---------- validation ----------
    for field in ("channel", "title", "voice", "narration", "scenes", "brand"):
        if field not in job:
            fail(f"job {job_id} is missing required field {field!r}")
    if job["voice"] not in KOKORO_VOICES:
        fail(f"job {job_id}: voice {job['voice']!r} is not a Kokoro voice")
    if not job["narration"] or not job["scenes"]:
        fail(f"job {job_id}: narration and scenes must not be empty")
    if len(job["narration"]) != len(job["scenes"]):
        fail(
            f"job {job_id}: narration has {len(job['narration'])} segments but "
            f"scenes has {len(job['scenes'])}; they must match 1:1"
        )
    for key in ("background", "accent", "panel"):
        if key not in job["brand"] or not HEX.match(job["brand"][key] or ""):
            fail(f"job {job_id}: brand.{key} must be a #RRGGBB colour")
    check_banned("title", job["title"])
    for seg in job["narration"]:
        check_banned(f"narration {seg.get('id', '?')}", seg.get("text", ""))
    for scene in job["scenes"]:
        for field in ("headline", "subline", "caption", "bigNumber"):
            check_banned(f"scene {scene.get('id', '?')} {field}", scene.get(field) or "")
        for stat in scene.get("stats") or []:
            check_banned(f"scene {scene.get('id', '?')} stat", stat.get("label", ""))
            check_banned(f"scene {scene.get('id', '?')} stat", stat.get("sub", ""))

    seg_durations = {s["id"]: s["duration"] for s in narration["segments"]}
    for seg in job["narration"]:
        if seg["id"] not in seg_durations:
            fail(f"job {job_id}: no measured duration for narration {seg['id']!r}")

    # ---------- images ----------
    job_dir = os.path.dirname(os.path.abspath(args.job))
    assets_dir = os.path.join(job_dir, "assets", job_id)
    img_out = os.path.join(args.render_dir, "public", "img")
    for scene in job["scenes"]:
        src_image = scene.get("image")
        if not src_image:
            scene["image"] = None
            continue
        base = os.path.basename(src_image)
        candidate = os.path.join(assets_dir, base)
        if not os.path.exists(candidate):
            fail(f"job {job_id}: scene {scene.get('id', '?')} image not found: {candidate}")
        shutil.copyfile(candidate, os.path.join(img_out, base))
        scene["image"] = f"/img/{base}"

    # ---------- logo ----------
    logo = job.get("logo")
    if logo:
        logo_path = os.path.join(args.render_dir, "public", "img", os.path.basename(logo))
        if not os.path.exists(logo_path):
            fail(f"job {job_id}: logo file not found in render/public/img: {logo}")
        job["logo"] = f"/img/{os.path.basename(logo)}"
    else:
        job["logo"] = None

    # ---------- durations and total ----------
    total = INTRO
    for scene, seg in zip(job["scenes"], job["narration"]):
        scene["duration"] = round(seg_durations[seg["id"]] + GAP, 2)
        total += scene["duration"]
    total = round(total + HOLD, 2)
    if total > 60:
        print(
            f"WARNING: job {job_id} total is {total}s, over the 60 s Short limit",
            file=sys.stderr,
        )

    job_data = {
        "channel": job["channel"],
        "brand": job["brand"],
        "logo": job["logo"],
        "logoWidth": job.get("logoWidth", 120),
        "intro": INTRO,
        "hold": HOLD,
        "gap": GAP,
        "scenes": job["scenes"],
        "endCard": job.get(
            "endCard", {"title": job["channel"], "line": "New Shorts every day"}
        ),
    }

    src_dir = os.path.join(args.render_dir, "src")
    os.makedirs(os.path.join(src_dir, "scenes"), exist_ok=True)
    with open(os.path.join(src_dir, "job-data.ts"), "w", encoding="utf-8") as f:
        f.write("export const JOB = ")
        f.write(json.dumps(job_data, ensure_ascii=False, indent=2))
        f.write(";\n")

    meta = {
        "version": 1,
        "shared": {
            "background": job["brand"]["background"],
            "range": [0, total],
            "size": {"x": 1080, "y": 1920},
            "audioOffset": 0.5,
        },
        "preview": {"fps": 30, "resolutionScale": 1},
        "rendering": {
            "fps": 30,
            "resolutionScale": 1,
            "colorSpace": "srgb",
            "exporter": {
                "name": "@motion-canvas/ffmpeg",
                "options": {"fastStart": True, "includeAudio": True},
            },
        },
    }
    with open(os.path.join(src_dir, "project.meta"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
        f.write("\n")

    shutil.copyfile(template, os.path.join(src_dir, "scenes", "worker-scene.tsx"))

    print(json.dumps({"job_id": job_id, "total_seconds": total, "scenes": len(job["scenes"])}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
