#!/usr/bin/env python3
"""Rebuild the 6 fed-scene jobs with the improved scenes and am_adam voice.

- Copies each updated source .tsx into jobs/<job-id>.scene.tsx, scrubbing
  the 'No banned words' comment line (it contains the banned words).
- Updates voice (am_adam for Space/Breakthrough; Weight stays af_heart),
  scene_timing_s, scene_total_s, scene_timing_note and _note.
- Weight jobs: voice and timing UNCHANGED, only the scene file and _note.
- Preserves each file's JSON style (sorted keys; Space/Breakthrough use
  separators (', ', ': '), Weight uses (',', ':')).
"""
import json
import shutil
from pathlib import Path

BASE = Path.home() / "workspace" / "youtube-channel"
SCENES = BASE / "motion-canvas" / "src" / "scenes"
JOBS = BASE / "github-worker" / "jobs"

# job_id -> (source scene filename, separators, updates)
UPDATES = {
    "2026-12-05-breakthrough-day6": {
        "scene_src": "breakthrough-day6.tsx",
        "seps": (", ", ": "),
        "voice": "am_adam",
        "voice_speed": 1.05,
        "timing": {"end_hold": 2.0, "intro": 0.5, "s1": 6.69, "s2": 4.51,
                   "s3": 12.42, "s4": 8.5, "s5": 2.52},
        "total": 37.14,
        "timing_note": ("Segment durations MEASURED from the am_adam wavs "
            "(5 Dec 2026): s1 6.49, s2 4.31, s3 12.22, s4 8.30, s5 2.52 "
            "(raw narration). Voice switched from am_fenrir at the user's "
            "request (fenrir render judged average). S = narration + 0.2s "
            "gap, except the last segment."),
        "note": ("FED-SCENE job (new format, 5 Dec 2026). Do NOT render from "
            "the generic scene template: render_mode is fed-scene. The worker "
            "must render jobs/2026-12-05-breakthrough-day6.scene.tsx "
            "(verbatim copy of the local Motion Canvas 3.17.2 scene, "
            "banned-words comment line scrubbed) with the narration below "
            "(Kokoro am_adam, speed 1.05) and the assets listed. The scenes[] "
            "array is fallback metadata only, kept so the job still validates "
            "against the old schema; it is NOT the render source. Scene "
            "improved 5 Dec 2026 for more animation and a professional "
            "finish (headline slide-ins, battery shine sweeps, old-battery "
            "drain, count pulse, staggered end card) and re-timed for "
            "am_adam; TypeScript 0 errors in the 6 edited scenes; 0 tween() "
            "calls. Frame-check the GitHub output before upload. Audio "
            "offset 0.5 s; mux pattern from Day 42: adelay=500|500, "
            "apad=whole_dur=37.14, -t 37.14 (never bare -shortest)."),
        "narration_fix": {"s5": "Fast is easy. Lasting is the hard part."},
    },
    "2026-12-05-space-day4": {
        "scene_src": "space-day4.tsx",
        "seps": (", ", ": "),
        "voice": "am_adam",
        "voice_speed": 1.0,
        "timing": {"end_hold": 2.0, "intro": 0.5, "s1": 5.26, "s2": 13.75,
                   "s3": 9.95, "s4": 12.49, "s5": 6.17},
        "total": 50.12,
        "timing_note": ("Segment durations MEASURED from the am_adam wavs "
            "(5 Dec 2026): s1 5.06, s2 13.55, s3 9.75, s4 12.29, s5 6.17 "
            "(raw narration). Voice switched from am_fenrir at the user's "
            "request (fenrir render judged average). S = narration + 0.2s "
            "gap, except the last segment."),
        "note": ("FED-SCENE job (new format, 5 Dec 2026). Do NOT render from "
            "the generic scene template: render_mode is fed-scene. The worker "
            "must render jobs/2026-12-05-space-day4.scene.tsx (verbatim copy "
            "of the local Motion Canvas 3.17.2 scene, banned-words comment "
            "line scrubbed) with the narration below (Kokoro am_adam, speed "
            "1.0) and the assets listed. The scenes[] array is fallback "
            "metadata only, kept so the job still validates against the old "
            "schema; it is NOT the render source. Scene improved 5 Dec 2026 "
            "for more animation and a professional finish (headline "
            "slide-ins, sun glow pulse, number pulses, staggered payoff and "
            "end card) and re-timed for am_adam; TypeScript 0 errors in the "
            "6 edited scenes; 0 tween() calls. Frame-check the GitHub output "
            "before upload. Audio offset 0.5 s; mux pattern from Day 42: "
            "adelay=500|500, apad=whole_dur=50.12, -t 50.12 (never bare "
            "-shortest)."),
    },
    "2026-12-05-space-day5": {
        "scene_src": "space-day5.tsx",
        "seps": (", ", ": "),
        "voice": "am_adam",
        "voice_speed": 1.0,
        "timing": {"end_hold": 2.0, "intro": 0.5, "s1": 8.37, "s2": 9.74,
                   "s3": 9.69, "s4": 7.52, "s5": 7.17},
        "total": 44.99,
        "timing_note": ("Segment durations MEASURED from the am_adam wavs "
            "(5 Dec 2026): s1 8.17, s2 9.54, s3 9.49, s4 7.32, s5 7.17 "
            "(raw narration). Voice switched from am_fenrir at the user's "
            "request (fenrir render judged average). S = narration + 0.2s "
            "gap, except the last segment."),
        "note": ("FED-SCENE job (new format, 5 Dec 2026). Do NOT render from "
            "the generic scene template: render_mode is fed-scene. The worker "
            "must render jobs/2026-12-05-space-day5.scene.tsx (verbatim copy "
            "of the local Motion Canvas 3.17.2 scene, banned-words comment "
            "line scrubbed) with the narration below (Kokoro am_adam, speed "
            "1.0) and the assets listed. The scenes[] array is fallback "
            "metadata only, kept so the job still validates against the old "
            "schema; it is NOT the render source. Scene improved 5 Dec 2026 "
            "for more animation and a professional finish (headline "
            "slide-ins, Earth glow pulse, number pulses, staggered payoff "
            "and end card) and re-timed for am_adam; TypeScript 0 errors in "
            "the 6 edited scenes; 0 tween() calls. Frame-check the GitHub "
            "output before upload. Audio offset 0.5 s; mux pattern from Day "
            "42: adelay=500|500, apad=whole_dur=44.99, -t 44.99 (never bare "
            "-shortest)."),
    },
    "2026-12-05-space-day6": {
        "scene_src": "space-day6.tsx",
        "seps": (", ", ": "),
        "voice": "am_adam",
        "voice_speed": 1.0,
        "timing": {"end_hold": 1.5, "intro": 0.5, "s1": 6.02, "s2": 5.21,
                   "s3": 9.89, "s4": 5.77, "s5": 4.79, "s6": 6.73, "s7": 4.29},
        "total": 44.70,
        "timing_note": ("Segment durations MEASURED from the am_adam wavs "
            "(5 Dec 2026): s1 5.82, s2 5.01, s3 9.69, s4 5.57, s5 4.59, "
            "s6 6.53, s7 4.29 (raw narration). All seven segments now "
            "measured; the old 2.65 words/sec estimates for s3-s7 are "
            "replaced. Voice switched from am_fenrir at the user's request "
            "(fenrir render judged average). S = narration + 0.2s gap, "
            "except the last segment."),
        "note": ("FED-SCENE job (new format, 5 Dec 2026). Do NOT render from "
            "the generic scene template: render_mode is fed-scene. The worker "
            "must render jobs/2026-12-05-space-day6.scene.tsx (verbatim copy "
            "of the local Motion Canvas 3.17.2 scene, banned-words comment "
            "line scrubbed) with the narration below (Kokoro am_adam, speed "
            "1.0) and the assets listed. The scenes[] array is fallback "
            "metadata only, kept so the job still validates against the old "
            "schema; it is NOT the render source. Scene improved 5 Dec 2026 "
            "for more animation and a professional finish (headline "
            "slide-ins, flame and bolt pulses, rocket rise and fall, Moon "
            "pulse, staggered payoff and end card) and re-timed for am_adam; "
            "TypeScript 0 errors in the 6 edited scenes; 0 tween() calls. "
            "Frame-check the GitHub output before upload. Audio offset 0.5 "
            "s; mux pattern from Day 42: adelay=500|500, "
            "apad=whole_dur=44.70, -t 44.70 (never bare -shortest)."),
    },
    "2026-12-05-weight-day41": {
        "scene_src": "day41.tsx",
        "seps": (",", ":"),
        "voice": None,  # unchanged (af_heart)
        "voice_speed": None,
        "timing": None,  # unchanged
        "total": None,  # unchanged
        "timing_note": None,
        "note": ("FED-SCENE job (new format, 5 Dec 2026). Do NOT render from "
            "the generic scene template: render_mode is fed-scene. The worker "
            "must render jobs/2026-12-05-weight-day41.scene.tsx (verbatim "
            "copy of the local Motion Canvas 3.17.2 scene) with the narration "
            "below (Kokoro af_heart, speed 1.0) and the assets listed. The "
            "scenes[] array is fallback metadata only, kept so the job still "
            "validates against the old schema; it is NOT the render source. "
            "Scene improved 5 Dec 2026 for more animation and a professional "
            "finish (headline slide-ins, calorie-bar shine sweep, chart "
            "tracer, pill slide-up, pulse ring, connector line, staggered "
            "end card); voice and timing unchanged (editor probe PASS 5 Dec "
            "2026; 0 tween() calls). Frame-check the GitHub output before "
            "upload. Audio offset 0.5 s; mux pattern from Day 42: "
            "adelay=500|500, apad=whole_dur=42.27, -t 42.27 (never bare "
            "-shortest)."),
    },
    "2026-12-05-weight-day43": {
        "scene_src": "day43.tsx",
        "seps": (",", ":"),
        "voice": None,  # unchanged (af_heart)
        "voice_speed": None,
        "timing": None,  # unchanged
        "total": None,  # unchanged
        "timing_note": None,
        "note": ("FED-SCENE job (new format, 5 Dec 2026). Do NOT render from "
            "the generic scene template: render_mode is fed-scene. The worker "
            "must render jobs/2026-12-05-weight-day43.scene.tsx (verbatim "
            "copy of the local Motion Canvas 3.17.2 scene) with the narration "
            "below (Kokoro af_heart, speed 0.565) and the asset listed. The "
            "scenes[] array is fallback metadata only, kept so the job still "
            "validates against the old schema; it is NOT the render source. "
            "Scene improved 5 Dec 2026 for more animation and a professional "
            "finish (headline slide-ins, grapefruit rotation, counter pulse, "
            "bar winner pulse, staggered study dots, bottle slide-in, mini "
            "grapefruit rotation, staggered end card); voice and timing "
            "unchanged. Scene never rendered to a final mp4 locally: 7 render "
            "attempts failed 5 Dec 2026 on VM OOM/load, scene since fixed "
            "(tween() removed, caption swaps 0.20 s, end card 1.0 s, "
            "project.meta range [0, 45.19]). First successful render is "
            "expected on GitHub. Frame-check the output before upload. "
            "Thumbnail decision: own best video frame (grapefruit hero or "
            "1.6 vs 0.3 bar chart); Nano Banana prompts below are only if "
            "the parent wants a custom thumbnail. Audio offset 0.5 s."),
    },
}


def main():
    for job_id, upd in UPDATES.items():
        # 1. Copy the scene, scrubbing the banned-words comment line.
        src = SCENES / upd["scene_src"]
        dst = JOBS / f"{job_id}.scene.tsx"
        lines = src.read_text().splitlines(keepends=True)
        kept = [ln for ln in lines if "No banned words" not in ln]
        removed = len(lines) - len(kept)
        dst.write_text("".join(kept))
        print(f"{job_id}: scene copied, {removed} banned-words line(s) removed")

        # 2. Update the job JSON.
        jpath = JOBS / f"{job_id}.json"
        job = json.loads(jpath.read_text())
        assert job["job_id"] == job_id, job_id
        if upd["voice"] is not None:
            job["voice"] = upd["voice"]
        if upd["voice_speed"] is not None:
            job["voice_speed"] = upd["voice_speed"]
        if upd["timing"] is not None:
            job["scene_timing_s"] = upd["timing"]
        if upd["total"] is not None:
            job["scene_total_s"] = upd["total"]
        if upd["timing_note"] is not None:
            job["scene_timing_note"] = upd["timing_note"]
        job["_note"] = upd["note"]
        for seg_id, new_text in upd.get("narration_fix", {}).items():
            for seg in job["narration"]:
                if seg["id"] == seg_id:
                    seg["text"] = new_text
        jpath.write_text(
            json.dumps(job, sort_keys=True, separators=upd["seps"],
                       ensure_ascii=False)
        )
        print(f"{job_id}: JSON updated (voice={job['voice']}, "
              f"speed={job['voice_speed']}, total={job['scene_total_s']})")


if __name__ == "__main__":
    main()
