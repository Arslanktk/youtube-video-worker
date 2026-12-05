#!/usr/bin/env python3
"""Validate the 6 rebuilt fed-scene jobs (same checks as worker/build_scene.py
plus job-vs-scene timing cross-check).

Checks per job:
 1. JSON parses, job_id matches filename.
 2. Scene file present next to the JSON.
 3. Every /img/ reference in the scene file has a matching asset in
    jobs/assets/<job-id>/ (or the repo render/public/img/ for shared logos).
 4. No banned text (word 'hook', phrase 'free calculator') in title,
    narration, scene captions, endCard, or the scene file.
 5. Narration and scenes 1:1, same order.
 6. Timing sums match scene_total_s (intro + segments + end_hold).
 7. Voice is a valid Kokoro voice; one voice per video.
 8. Scene file T constants match the job's scene_timing_s.
 9. Total <= 60 s (Short limit).
"""
import json
import re
import sys
from pathlib import Path

BASE = Path.home() / "workspace" / "youtube-channel"
JOBS = BASE / "github-worker" / "jobs"
RENDER_IMG = BASE / "github-worker" / "render" / "public" / "img"

VALID_VOICES = {
    "af_heart", "af_bella", "af_nicole", "af_sky", "am_adam", "am_eric",
    "am_fenrir", "am_liam", "am_michael", "am_onyx", "am_puck",
    "bm_fable", "bm_george", "hm_omega", "hm_psi",
}
BANNED = [
    (re.compile(r"\bhook\b", re.IGNORECASE), 'word "hook"'),
    (re.compile(r"free\s+calculator", re.IGNORECASE), '"free calculator"'),
]

JOB_IDS = [
    "2026-12-05-breakthrough-day6",
    "2026-12-05-space-day4",
    "2026-12-05-space-day5",
    "2026-12-05-space-day6",
    "2026-12-05-weight-day41",
    "2026-12-05-weight-day43",
]

failures = []


def check(cond, msg):
    status = "PASS" if cond else "FAIL"
    print(f"  [{status}] {msg}")
    if not cond:
        failures.append(msg)


def parse_T(scene_src):
    """Extract the timing constants from the scene .tsx.

    Most scenes use a `const T = {...}` block; day41 uses individual
    constants (INTRO, S1-S5, HOLD). Returns a dict keyed like the job's
    scene_timing_s (intro, s1..., end_hold).
    """
    m = re.search(r"const T = \{(.*?)\};", scene_src, re.DOTALL)
    if m:
        out = {}
        for key, val in re.findall(r"(\w+):\s*([\d.]+)", m.group(1)):
            out["end_hold" if key == "end" else key] = float(val)
        return out
    # day41 style: individual constants
    vals = {}
    for key in ("INTRO", "S1", "S2", "S3", "S4", "S5", "HOLD"):
        mm = re.search(rf"const {key} = ([\d.]+);", scene_src)
        if mm:
            vals[key] = float(mm.group(1))
    if vals:
        return {
            "intro": vals.get("INTRO"),
            "s1": vals.get("S1"),
            "s2": vals.get("S2"),
            "s3": vals.get("S3"),
            "s4": vals.get("S4"),
            "s5": vals.get("S5"),
            "end_hold": vals.get("HOLD"),
        }
    return None


for job_id in JOB_IDS:
    print(f"== {job_id} ==")
    jpath = JOBS / f"{job_id}.json"
    spath = JOBS / f"{job_id}.scene.tsx"
    job = json.loads(jpath.read_text())
    check(job["job_id"] == job_id, "job_id matches filename")
    check(spath.exists(), "scene file present")
    scene_src = spath.read_text()

    # 3. /img/ references resolve to an asset
    refs = sorted(set(re.findall(r"/img/([\w.\-]+)", scene_src)))
    assets_dir = JOBS / "assets" / job_id
    for ref in refs:
        in_assets = (assets_dir / ref).exists()
        in_render = (RENDER_IMG / ref).exists()
        check(in_assets or in_render,
              f"/img/{ref} resolves "
              f"({'assets' if in_assets else 'render/public/img' if in_render else 'MISSING'})")
    # every listed asset exists (repo_path is relative to the repo root)
    for a in job.get("assets", []):
        check((JOBS.parent / a["repo_path"]).exists(),
              f"listed asset exists: {a['repo_path']}")

    # 4. banned text
    texts = [("title", job["title"])]
    texts += [(f"narration {s['id']}", s["text"]) for s in job["narration"]]
    texts += [(f"scene {s['id']} caption", s.get("caption", ""))
              for s in job["scenes"]]
    texts += [("endCard title", job["endCard"]["title"]),
              ("endCard line", job["endCard"]["line"])]
    for where, text in texts:
        for rx, name in BANNED:
            check(not rx.search(text), f"no banned text in {where}")
    for rx, name in BANNED:
        check(not rx.search(scene_src), f"no banned text {name} in scene file")

    # 5. narration and scenes 1:1
    check(len(job["narration"]) == len(job["scenes"]),
          f"narration ({len(job['narration'])}) == scenes ({len(job['scenes'])})")
    check([s["id"] for s in job["narration"]] ==
          [s["id"] for s in job["scenes"]],
          "narration and scene ids in the same order")

    # 6. timing sums (day43 carries the 4 caption swaps as a separate key)
    t = job["scene_timing_s"]
    seg_keys = [k for k in t if k.startswith("s")]
    extra = t.get("caption_swaps_s", 0)
    total = t["intro"] + sum(t[k] for k in seg_keys) + extra + t.get(
        "end_hold", t.get("end", 0))
    check(abs(total - job["scene_total_s"]) < 0.011,
          f"timing sums: intro {t['intro']} + segs "
          f"{sum(t[k] for k in seg_keys):.2f} + swaps {extra} + hold "
          f"{t.get('end_hold', t.get('end', 0))} = {total:.2f} "
          f"== scene_total_s {job['scene_total_s']}")
    check(job["scene_total_s"] <= 60, f"total {job['scene_total_s']}s <= 60s")

    # 7. voice
    check(job["voice"] in VALID_VOICES, f"voice {job['voice']} is a valid Kokoro voice")
    check(job["render_mode"] == "fed-scene", "render_mode is fed-scene")
    check("/" not in job["scene_file"], "scene_file is a bare filename")

    # 8. scene T constants match the job timing
    T = parse_T(scene_src)
    check(T is not None, "scene T block parses")
    if T:
        for k, v in t.items():
            if k == "caption_swaps_s":
                continue  # job-level note, not a scene constant
            key = "end_hold" if k == "end" else k
            if key in T and T[key] is not None:
                check(abs(T[key] - v) < 0.011,
                      f"scene T.{key} {T[key]} == job {k} {v}")
            else:
                check(False, f"scene T missing key {k}")
    print()

if failures:
    print(f"VALIDATION FAILED: {len(failures)} failure(s)")
    for f in failures:
        print(" -", f)
    sys.exit(1)
print("ALL 6 JOBS VALID")
