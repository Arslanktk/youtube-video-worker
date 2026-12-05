#!/usr/bin/env python3
"""Kokoro TTS narration for the video worker.

One WAV file per narration segment, exactly like the pipeline on the
main machine (make_narration_day41.py): Kokoro-82M ONNX, local and
offline, no key, no account, no network.

Usage:
  python3 narrate.py --segments segments.json --voice af_heart --speed 1.0 \
      --model models/kokoro/kokoro-v1.0.onnx \
      --voices models/kokoro/voices-v1.0.bin --out-dir work/<job>/narration

segments.json: [{"id": "s1", "text": "..."}, ...]
Writes <id>.wav files and prints a JSON summary to stdout:
  {"segments": [{"id": "s1", "file": "...", "duration": 4.95, "words": 18}], "total": 39.77}

Only Kokoro voice ids are accepted. The avocado voices (Twenty, casper,
MAI_03, MAI_01, chip) come from a hosted CLI on the main machine and do
not exist on the worker; jobs that ask for them are rejected by
build_scene.py before this script runs.
"""
import argparse
import json
import os
import sys
import wave

import numpy as np

KOKORO_VOICES = {
    "af_heart", "af_bella", "af_nicole", "af_sky",
    "am_adam", "am_eric", "am_fenrir", "am_liam", "am_michael",
    "am_onyx", "am_puck",
    "bm_fable", "bm_george",
    "hm_omega", "hm_psi",
}


def main() -> int:
    ap = argparse.ArgumentParser(description="Kokoro TTS, one WAV per segment")
    ap.add_argument("--segments", required=True, help="JSON list of {id, text}")
    ap.add_argument("--voice", required=True, help="Kokoro voice id")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--model", required=True, help="kokoro-v1.0.onnx path")
    ap.add_argument("--voices", required=True, help="voices-v1.0.bin path")
    ap.add_argument("--out-dir", required=True)
    args = ap.parse_args()

    if args.voice not in KOKORO_VOICES:
        print(f"ERROR: voice {args.voice!r} is not a Kokoro voice", file=sys.stderr)
        print(f"Accepted Kokoro voices: {sorted(KOKORO_VOICES)}", file=sys.stderr)
        return 2
    if not (0.5 <= args.speed <= 2.0):
        print(f"ERROR: speed {args.speed} out of range 0.5-2.0", file=sys.stderr)
        return 2
    if not os.path.exists(args.model):
        print(f"ERROR: model file not found: {args.model}", file=sys.stderr)
        return 2
    if not os.path.exists(args.voices):
        print(f"ERROR: voices file not found: {args.voices}", file=sys.stderr)
        return 2

    with open(args.segments, encoding="utf-8") as f:
        segments = json.load(f)
    if not segments:
        print("ERROR: no segments in file", file=sys.stderr)
        return 2

    from kokoro_onnx import Kokoro

    kokoro = Kokoro(args.model, args.voices)
    os.makedirs(args.out_dir, exist_ok=True)

    out_segments = []
    total = 0.0
    for seg in segments:
        seg_id = seg["id"]
        text = seg["text"]
        if not text or not text.strip():
            print(f"ERROR: segment {seg_id} has empty text", file=sys.stderr)
            return 2
        samples, sr = kokoro.create(
            text, voice=args.voice, speed=args.speed, lang="en-us"
        )
        pcm = (np.asarray(samples) * 32767).astype(np.int16)
        out_path = os.path.join(args.out_dir, f"{seg_id}.wav")
        with wave.open(out_path, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes(pcm.tobytes())
        dur = len(samples) / sr
        total += dur
        out_segments.append(
            {
                "id": seg_id,
                "file": out_path,
                "duration": round(dur, 2),
                "words": len(text.split()),
            }
        )
        print(f"{seg_id}: {dur:.2f}s words={len(text.split())}", file=sys.stderr)

    print(json.dumps({"segments": out_segments, "total": round(total, 2)}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
