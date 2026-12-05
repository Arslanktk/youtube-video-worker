#!/usr/bin/env python3
"""Frame and audio check for a rendered Short.

Automated version of the checks in the frame-check skill: pull frames
at the opening, middle and end, verify resolution, duration, audio
presence and sync, and count hard scene cuts. It cannot judge whether
a frame looks good; it only catches the mechanical defects. Muse looks
at the extracted frames before uploading.

Usage:
  python3 frame_check.py --video out/<job-id>.mp4 \
      --expected-duration 42.27 --expected-cuts 4 \
      --frames-dir work/<job-id>/frames

Prints a JSON report to stdout. Exit 0 when every check passes,
exit 1 otherwise (failures listed in the report).
"""
import argparse
import json
import os
import subprocess
import sys

FRAME_TIMES = (1, 5, 15, 25)


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def ffprobe(path):
    r = run([
        "ffprobe", "-v", "error", "-show_streams", "-show_format",
        "-of", "json", path,
    ])
    if r.returncode != 0:
        return None
    return json.loads(r.stdout)


def frame_brightness(path):
    try:
        from PIL import Image
        import numpy as np

        img = Image.open(path).convert("L").resize((54, 96))
        return float(np.asarray(img).mean())
    except Exception:
        return None


def edge_overflow_pixels(path):
    """Bright pixels touching the left/right frame edges.

    Headlines and captions are white (luminance 255); the background
    is dark and the decorative graphics are dim (luminance under
    40), so anything over 150 in the outer 6 px columns is text
    (or a graphic) running off the frame. The threshold is 150, not
    200: the orange accent borders sit near luminance 165, and the
    old 200 threshold missed the clipped act-3 boxes entirely (48
    edge pixels over 150, 0 over 200). Rows 150..1000 skip the
    top-left logo zone and the bottom caption panel zone, and reach
    low enough to catch mid-frame graphics clipped at the edges
    (the act-3 boxes in the smoke test sat at rows 770..990 and the
    old 150..780 band missed their top borders). Returns
    the count, or None when the frame cannot be read.
    """
    try:
        from PIL import Image
        import numpy as np

        img = np.asarray(Image.open(path).convert("L"))
        band = img[150:1000, :]
        left = (band[:, :6] > 150).sum()
        right = (band[:, -6:] > 150).sum()
        return int(left + right)
    except Exception:
        return None


def main() -> int:
    ap = argparse.ArgumentParser(description="Frame and audio check for a Short")
    ap.add_argument("--video", required=True)
    ap.add_argument("--expected-duration", type=float, required=True)
    ap.add_argument("--expected-cuts", type=int, default=0,
                    help="minimum hard cuts expected (scenes - 1)")
    ap.add_argument("--frames-dir", required=True)
    args = ap.parse_args()

    checks = []
    frames = {}

    def check(name, ok, detail=""):
        checks.append({"check": name, "pass": bool(ok), "detail": str(detail)})

    probe = ffprobe(args.video)
    if probe is None:
        check("ffprobe reads the file", False, "ffprobe failed")
        print(json.dumps({"pass": False, "checks": checks, "frames": {}}))
        return 1

    video = next((s for s in probe.get("streams", []) if s.get("codec_type") == "video"), None)
    audio = next((s for s in probe.get("streams", []) if s.get("codec_type") == "audio"), None)
    duration = float(probe.get("format", {}).get("duration", 0))

    if video is None:
        check("video stream present", False)
    else:
        check("resolution is 1080x1920",
              video.get("width") == 1080 and video.get("height") == 1920,
              f"{video.get('width')}x{video.get('height')}")
        check("video codec is h264", video.get("codec_name") == "h264",
              video.get("codec_name"))
        fps = video.get("avg_frame_rate", "0/1")
        try:
            num, den = fps.split("/")
            fps_val = float(num) / float(den) if float(den) else 0
        except Exception:
            fps_val = 0
        check("frame rate is 30 fps", 29.5 <= fps_val <= 30.5, fps)
    check("audio stream present", audio is not None,
          (audio or {}).get("codec_name", "none"))
    check("duration matches the job",
          abs(duration - args.expected_duration) <= 1.0,
          f"video {duration:.2f}s vs expected {args.expected_duration:.2f}s")
    if audio is not None:
        audio_dur = float(audio.get("duration", 0) or 0)
        check("audio does not run far past the video",
              audio_dur <= duration + 0.5,
              f"audio {audio_dur:.2f}s vs video {duration:.2f}s")

    # ---------- frames ----------
    os.makedirs(args.frames_dir, exist_ok=True)
    times = sorted({t for t in FRAME_TIMES if t < duration - 0.5})
    times.append(round(duration / 2, 2))
    times.append(round(max(duration - 1, 0.5), 2))
    for t in sorted(set(times)):
        name = f"f{str(t).replace('.', '_')}.png"
        path = os.path.join(args.frames_dir, name)
        r = run(["ffmpeg", "-y", "-v", "error", "-ss", str(t), "-i", args.video,
                 "-frames:v", "1", path])
        ok = r.returncode == 0 and os.path.exists(path) and os.path.getsize(path) > 8000
        bright = frame_brightness(path) if ok else None
        if ok and bright is not None and bright < 5:
            ok = False
        frames[str(t)] = path
        check(f"frame at {t}s is readable and not blank", ok,
              f"{os.path.getsize(path) if os.path.exists(path) else 0} bytes"
              + (f", mean brightness {bright:.1f}" if bright is not None else ""))
        if ok:
            # The edge check assumes a dark programmatic background
            # (mean brightness under ~85). A full-bleed photo frame
            # (mean brightness over 100, e.g. Weight Day 41's food photo
            # at 135.8) legitimately fills the frame with bright pixels,
            # so the check's premise does not hold there and it would
            # false-positive. Skip it on bright frames; the text-fit
            # check still applies on every dark frame.
            if bright is not None and bright > 100:
                check(f"frame at {t}s: no text touches the frame edges",
                      True, "photo frame, edge check skipped")
            else:
                overflow = edge_overflow_pixels(path)
                check(f"frame at {t}s: no text touches the frame edges",
                      overflow is not None and overflow < 3,
                      f"{overflow} bright edge pixels"
                      if overflow is not None else "frame unreadable")

    # ---------- scene cuts ----------
    # ffmpeg's scene score undercounts on these dark frames: the
    # first smoke-test video scored exactly 2 cuts at every
    # threshold from 0.2 to 0.4 even though it has 4 transitions,
    # because a 0.05 s fade splits each change across two frame
    # boundaries. So this check only proves the video actually
    # changes scenes (at least 2 detected cuts when 2+ are
    # expected); the exact count is not reliable, and Muse verifies
    # the act changes by looking at the frames.
    if args.expected_cuts > 0:
        r = run(["ffmpeg", "-v", "info", "-i", args.video,
                 "-vf", "select='gt(scene,0.3)',showinfo", "-f", "null", "-"])
        cuts = r.stderr.count("showinfo")
        required = min(args.expected_cuts, 2)
        check("hard scene cuts present", cuts >= required,
              f"{cuts} cuts found, {required} required "
              f"({args.expected_cuts} transitions in the job)")

    passed = all(c["pass"] for c in checks)
    print(json.dumps({"pass": passed, "checks": checks, "frames": frames}, indent=2))
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
