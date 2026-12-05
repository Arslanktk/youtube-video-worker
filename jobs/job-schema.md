# Job file format

A job is one JSON file in `jobs/`, named `YYYY-MM-DD-<channel>-day<N>.json`
(for example `2026-12-06-space-day4.json`). Muse writes it, pushes it
to the repo, the worker pulls it and renders it. The worker never
uploads anything; the finished video and report land in `out/`.

## Required fields

| Field | Type | Meaning |
|---|---|---|
| `job_id` | string | Unique id, same as the filename without `.json` |
| `channel` | string | Channel name, e.g. `"Space and Maths"` |
| `title` | string | Exact YouTube title. Carried through for Muse; the worker only checks it for banned words |
| `voice` | string | Kokoro voice id (see Voices below) |
| `voice_speed` | number | Kokoro speed, default `1.0`. Breakthrough uses `1.05`, Rise `0.95` |
| `brand` | object | `{background, accent, panel}` as `#RRGGBB` colours |
| `logo` | string | Logo filename in `render/public/img/`, e.g. `"logo-space-and-maths.png"`, or `null` |
| `logoWidth` | number | Logo width in px, default `120` |
| `narration` | array | `[{id, text}]`, one segment per scene, in order. `id` is `s1`, `s2`, ... |
| `scenes` | array | One scene per narration segment, same order, same count |
| `endCard` | object | `{title, line}`, shown on the final 2 second hold |

## The scene file (v2: the job carries the complete scene)

The worker does NOT generate a scene from data any more. Every job
ships its own complete Motion Canvas scene as a `.tsx` file next to
the job JSON, named `<job-id>.scene.tsx` (or the path in the job's
optional `"scene_file"` field, relative to the job file). The worker
drops that file into the render project as
`render/src/scenes/worker-scene.tsx` and renders it with the
existing render driver. The scene file moves to `jobs/done/` or
`jobs/failed/` with the job JSON, so the record of what rendered
stays together.

The scene is a normal Motion Canvas scene (`makeScene2D`), in the
house style of the local `day10.tsx` / `day41.tsx` scenes: real hero
images, animated graphics, one headline per frame, a new visual
element every 2-3 seconds, hard cuts (0.05 s opacity swap) between
acts, static logo top-left, caption bar at the bottom. It reads
timing and text from `../job-data`, which the worker writes from
the measured narration:

| JOB field | Meaning |
|---|---|
| `JOB.brand` | `{background, accent, panel}` from the job |
| `JOB.logo`, `JOB.logoWidth` | Logo path (`/img/...`) and width, or `null` |
| `JOB.intro`, `JOB.hold`, `JOB.gap` | `0.5`, `2.0`, `0.2` seconds |
| `JOB.scenes[i].id` | Scene id from the job |
| `JOB.scenes[i].duration` | Measured narration segment + 0.2 s gap. Time every act from this; never hard-code act lengths |
| `JOB.scenes[i].caption` | Bottom caption text for the act, already text-fitted (2 lines max) |
| `JOB.captionFontSize` | One uniform caption size for the whole job |
| `JOB.endCard` | `{title, line, titleFontSize, lineFontSize}`, already text-fitted |

Timeline contract: the scene must last exactly
`intro + sum(scene durations) + hold` seconds. The 0.35 s act
transition (hard cut + caption swap) is absorbed inside each act's
duration, and the end card hold is `JOB.hold`. The example scene
(`jobs/examples/example-space-day4.scene.tsx`) shows the exact
pattern: deduct the transition cost from the first beat of each
act, 0.05 s per in-act visual swap from the following beat.

## Scene fields (in the job JSON)

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Scene id, e.g. `"opening"`, `"width"` |
| `caption` | string, optional | Bottom caption bar text for the act. The worker wraps it to at most 2 lines and shrinks it until it fits; keep it short |

The headline, subline, numbers, stats, charts and images all live
in the scene file, not in the job JSON. Measure every headline in
the scene with PIL against the real Poppins TTFs in
`render/public/fonts/` before writing it: no line may be wider than
960 px at its font size. The frame check also fails the job if any
bright text touches the frame edges, so an overflow can never slip
through silently.

## Images

Scene images live in `jobs/assets/<job-id>/` and are copied into
`render/public/img/` before the render. The scene references them
as `/img/<basename>`. Landscape crop 1152x752 (the house crop).
Every `/img/<name>` the scene references must resolve to a file in
`render/public/img/` (logos, already in the repo) or in the job's
assets folder, or the job is rejected. Never reuse a picture across
two jobs; each job ships its own images.

## Optional fields (carried through for Muse, not used by the worker)

`description`, `tags`, `hashtags`, `thumbnail_text`, `thumbnail_prompts`,
`settings` (channel, visibility, audience, language, category, disclosure),
`sources`. The worker copies them into the report JSON so Muse has the
exact upload metadata next to the finished video.

## Voices (Kokoro only)

The worker uses Kokoro-82M ONNX, local and offline. Only these voice
ids are accepted: `af_heart`, `af_bella`, `af_nicole`, `af_sky`,
`am_adam`, `am_eric`, `am_fenrir`, `am_liam`, `am_michael`, `am_onyx`,
`am_puck`, `bm_fable`, `bm_george`, `hm_omega`, `hm_psi`.

The avocado voices (`Twenty`, `casper`, `MAI_03`, `MAI_01`, `chip`)
come from a hosted CLI that exists only on the main machine. They do
not exist on the worker and a job asking for one is rejected. Approved
Kokoro voice per channel (5 Dec 2026):

| Channel | Worker voice | Note |
|---|---|---|
| Weight Insider | `af_heart`, speed 1.0 | Approved 5 Dec |
| Space and Maths | `am_fenrir`, speed 1.0 | Approved switch from Day 4 |
| Breakthrough Engineering | `am_fenrir`, speed 1.05 | Approved switch from Day 4 |
| Geo Explained | `hm_omega`, speed 1.0 | Current voice, keep |
| GTA 6 Explained | `am_fenrir`, speed 1.0 | Approved voice Twenty is avocado, not portable; am_fenrir is the documented fallback |
| Rise and Fall | `am_fenrir`, speed 0.95 | Approved voice casper is avocado, not portable; no Kokoro voice picked yet, am_fenrir is the worker default |
| Trade Charts Explained | `am_fenrir`, speed 1.0 | Approved voice casper is avocado, not portable; am_fenrir is the worker default |
| Plant Engineer | `am_fenrir`, speed 1.0 | Current voice MAI_03 is avocado, not portable; no Kokoro voice picked yet, am_fenrir is the worker default |

## Brand colours

The job carries its own colours. Verified house values:

| Channel | background | accent | panel |
|---|---|---|---|
| Weight Insider | `#0B1220` | `#2DD4BF` | `#16233A` |
| Space and Maths | `#1B1440` | `#F59E0B` | `#241B4D` |

For other channels, use the background and accent from their existing
scene files and pick the panel as a darker shade of the background.

## Rules the worker enforces (job rejected if broken)

- Narration segments and scenes must match 1:1 and in the same order.
- Every job must carry its scene file (`<job-id>.scene.tsx` next to
  the job JSON, or the path in `"scene_file"`). No scene file, no render.
- Total video length (0.5 s intro + narration + 0.2 s gap per scene +
  2.0 s hold) must be 60 seconds or under for a Short. The worker warns
  but still renders if it is over; Muse must not upload a Short over
  60 seconds.
- Banned text anywhere in the title, narration, captions, end card or
  the scene file: the word "hook", and the phrase "free calculator".
  The job is rejected, not rendered. The worker scans the whole
  scene file, so the banned words must not appear in it even in
  comments; scrub them out when adapting a local scene file.
- Every image file the scene references must exist in
  `render/public/img/` or `jobs/assets/<job-id>/` before the job is
  picked up. Never reuse a picture across two jobs; each job ships
  its own images.
- One voice per video, the whole video. Never splice two voices.
- Text fit: no headline or caption may run off the frame. Measure
  headlines with PIL against the real Poppins TTFs; the worker fits
  captions and the end card and fails the job if any bright text
  touches the frame edges. Never build a row of Node-wrapped
  Rect+Txt children with a Motion Canvas Layout: the Layout flattens
  them into one row, so the texts land beside their boxes and the row
  runs off both frame edges (this broke the example scene's act-3
  boxes in smoke test 47536647845). Give every box, number and
  separator an explicit position instead.

## What the worker returns

`out/<job-id>.mp4` (1080x1920, 30 fps, narration muxed with a 0.5 s
offset) and `out/<job-id>-report.json` with status `ready` or `failed`,
duration, frame check results, frame image paths, and the upload
metadata above. The job file moves to `jobs/done/` or `jobs/failed/`.
