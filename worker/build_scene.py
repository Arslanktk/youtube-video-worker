#!/usr/bin/env python3
"""Build the Motion Canvas scene for one job (worker v2: real scenes).

The job carries the COMPLETE scene: a per-video .tsx scene file that
lives next to the job JSON as <job-id>.scene.tsx (or the path in the
job's optional "scene_file" field, relative to the job file). The
worker does not generate a scene from data any more; it drops the
job's scene into the render project and renders it with the existing
render driver.

What this script does:
  1. Validates the job (fields, voice, colours, banned words, 1:1
     narration-to-scenes, scene file present, banned words in the
     scene file too).
  2. Copies the scene file to render/src/scenes/worker-scene.tsx.
  3. Copies the job's image assets (jobs/assets/<job-id>/) into
     render/public/img/ and checks every /img/<name> the scene
     references resolves there.
  4. Measures the narration, writes render/src/job-data.ts with the
     timing the scene needs (per-scene durations, intro, hold, gap),
     the brand, the logo, the text-fitted captions (one uniform size
     for the whole job) and the text-fitted end card.
  5. Writes render/src/project.meta with range = intro +
     sum(scene durations) + hold.

Text fit (the standing rule): no headline or caption may run off the
frame. Captions and the end card are fitted here with PIL against
the real Poppins TTFs (wrap to at most 2 lines, shrink the font
until they fit, never below the floor). Headlines live in the scene
file, so the scene author measures them with the same fonts before
writing the scene; frame_check.py also fails the job if any bright
text touches the frame edges, so an overflow can never slip through
silently.

The scene file reads JOB from '../job-data' and must time itself
from JOB.scenes[i].duration (measured narration segment + GAP) so
its timeline always matches the narration exactly. See
jobs/job-schema.md for the full contract.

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
IMG_REF = re.compile(r"/img/([A-Za-z0-9._\-]+)")

# Caption bar: 980 px panel, text budget 900 px, 2 lines max.
CAPTION_WIDTH = 900
CAPTION_START_SIZE = 52
CAPTION_MIN_SIZE = 30
CAPTION_MAX_LINES = 2
# End card: 960 px text budget, 2 lines max.
END_TITLE_WIDTH = 960
END_TITLE_START_SIZE = 72
END_TITLE_MIN_SIZE = 40
END_LINE_START_SIZE = 48
END_LINE_MIN_SIZE = 30

FONT_FILES = {
    400: "Poppins-Regular.ttf",
    600: "Poppins-SemiBold.ttf",
    700: "Poppins-Bold.ttf",
}

_font_cache = {}


def _font(fonts_dir, weight, size):
    key = (weight, size)
    if key not in _font_cache:
        from PIL import ImageFont

        path = os.path.join(fonts_dir, FONT_FILES[weight])
        if not os.path.exists(path):
            fail(f"missing font file for text fitting: {path}")
        _font_cache[key] = ImageFont.truetype(path, size)
    return _font_cache[key]


def _text_width(fonts_dir, text, weight, size):
    return _font(fonts_dir, weight, size).getlength(text)


def _wrap_greedy(fonts_dir, text, weight, size, max_width):
    """Greedy word wrap. Returns a list of lines."""
    words = text.split()
    if not words:
        return [""]
    lines, cur = [], ""
    for word in words:
        trial = f"{cur} {word}".strip() if cur else word
        if _text_width(fonts_dir, trial, weight, size) <= max_width:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def _split_long_word(fonts_dir, word, weight, size, max_width):
    """Hard-split one overlong word into chunks that fit."""
    chunks, cur = [], ""
    for ch in word:
        if _text_width(fonts_dir, cur + ch, weight, size) <= max_width:
            cur += ch
        else:
            if cur:
                chunks.append(cur)
            cur = ch
    if cur:
        chunks.append(cur)
    return chunks


def fit_wrapped(fonts_dir, text, weight, start_size, max_width,
                max_lines, min_size):
    """Wrap text to at most max_lines, shrinking the font until it fits.

    Returns (fitted_text_with_newlines, font_size). Never goes below
    min_size; a single word wider than max_width at min_size is
    hard-split and a warning is printed.
    """
    text = (text or "").strip()
    if not text:
        return "", start_size
    size = start_size
    while size >= min_size:
        lines = _wrap_greedy(fonts_dir, text, weight, size, max_width)
        if len(lines) <= max_lines:
            return "\n".join(lines), size
        size -= 2
    size = min_size
    lines = _wrap_greedy(fonts_dir, text, weight, size, max_width)
    fixed = []
    for line in lines:
        if _text_width(fonts_dir, line, weight, size) <= max_width:
            fixed.append(line)
        else:
            fixed.extend(_split_long_word(fonts_dir, line, weight, size,
                                          max_width))
    print(f"WARNING: text still over {max_lines} lines at size {min_size}: "
          f"{text[:60]!r} -> {len(fixed)} lines", file=sys.stderr)
    return "\n".join(fixed), size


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
    args = ap.parse_args()

    with open(args.job, encoding="utf-8") as f:
        job = json.load(f)
    with open(args.durations, encoding="utf-8") as f:
        narration = json.load(f)

    job_id = job.get("job_id", os.path.splitext(os.path.basename(args.job))[0])
    job_dir = os.path.dirname(os.path.abspath(args.job))
    fonts_dir = os.path.join(args.render_dir, "public", "fonts")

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
        if "id" not in scene:
            fail(f"job {job_id}: every scene needs an 'id'")
        check_banned(f"scene {scene.get('id', '?')} caption",
                     scene.get("caption") or "")
    end_card = job.get("endCard", {"title": job["channel"],
                                   "line": "New Shorts every day"})
    check_banned("endCard title", end_card.get("title", ""))
    check_banned("endCard line", end_card.get("line", ""))

    seg_durations = {s["id"]: s["duration"] for s in narration["segments"]}
    for seg in job["narration"]:
        if seg["id"] not in seg_durations:
            fail(f"job {job_id}: no measured duration for narration {seg['id']!r}")

    # ---------- scene file ----------
    scene_name = job.get("scene_file") or (
        os.path.splitext(os.path.basename(args.job))[0] + ".scene.tsx"
    )
    scene_path = os.path.join(job_dir, scene_name)
    if not os.path.exists(scene_path):
        fail(f"job {job_id}: scene file not found: {scene_path} "
             f"(the job must carry its complete .tsx scene)")
    with open(scene_path, encoding="utf-8") as f:
        scene_src = f.read()
    check_banned("scene file", scene_src)
    if "job-data" not in scene_src:
        print(f"WARNING: job {job_id} scene file does not import "
              f"../job-data; it cannot read its measured durations",
              file=sys.stderr)

    # ---------- images ----------
    assets_dir = os.path.join(job_dir, "assets", job_id)
    img_out = os.path.join(args.render_dir, "public", "img")
    os.makedirs(img_out, exist_ok=True)
    if os.path.isdir(assets_dir):
        for name in sorted(os.listdir(assets_dir)):
            src = os.path.join(assets_dir, name)
            if os.path.isfile(src):
                shutil.copyfile(src, os.path.join(img_out, name))
    for ref in sorted(set(IMG_REF.findall(scene_src))):
        if not os.path.exists(os.path.join(img_out, ref)):
            fail(f"job {job_id}: scene references /img/{ref} but the file "
                 f"is not in render/public/img/ or jobs/assets/{job_id}/")

    # ---------- logo ----------
    logo = job.get("logo")
    if logo:
        logo_path = os.path.join(args.render_dir, "public", "img",
                                 os.path.basename(logo))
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

    # ---------- text fit: captions (one uniform size for the job) ----------
    caption_sizes = []
    fitted_captions = []
    for scene in job["scenes"]:
        text, size = fit_wrapped(
            fonts_dir, scene.get("caption") or "", 600,
            CAPTION_START_SIZE, CAPTION_WIDTH, CAPTION_MAX_LINES,
            CAPTION_MIN_SIZE,
        )
        fitted_captions.append(text)
        caption_sizes.append(size)
    caption_size = min(caption_sizes) if caption_sizes else CAPTION_START_SIZE
    # Re-wrap every caption at the uniform size (a smaller size can
    # only reduce the line count, so they still fit).
    fitted_captions = [
        fit_wrapped(fonts_dir, scene.get("caption") or "", 600,
                    caption_size, CAPTION_WIDTH, CAPTION_MAX_LINES,
                    CAPTION_MIN_SIZE)[0]
        for scene in job["scenes"]
    ]
    for scene, caption in zip(job["scenes"], fitted_captions):
        scene["caption"] = caption

    end_title, end_title_size = fit_wrapped(
        fonts_dir, end_card.get("title", ""), 700,
        END_TITLE_START_SIZE, END_TITLE_WIDTH, 2, END_TITLE_MIN_SIZE,
    )
    end_line, end_line_size = fit_wrapped(
        fonts_dir, end_card.get("line", ""), 400,
        END_LINE_START_SIZE, END_TITLE_WIDTH, 2, END_LINE_MIN_SIZE,
    )

    job_data = {
        "channel": job["channel"],
        "brand": job["brand"],
        "logo": job["logo"],
        "logoWidth": job.get("logoWidth", 120),
        "intro": INTRO,
        "hold": HOLD,
        "gap": GAP,
        "captionFontSize": caption_size,
        "scenes": [
            {"id": s["id"], "duration": s["duration"],
             "caption": s.get("caption") or ""}
            for s in job["scenes"]
        ],
        "endCard": {
            "title": end_title,
            "line": end_line,
            "titleFontSize": end_title_size,
            "lineFontSize": end_line_size,
        },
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

    shutil.copyfile(scene_path,
                    os.path.join(src_dir, "scenes", "worker-scene.tsx"))

    print(json.dumps({"job_id": job_id, "total_seconds": total,
                      "scenes": len(job["scenes"]),
                      "caption_font_size": caption_size}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
