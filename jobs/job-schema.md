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

## Scene fields

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Scene id, e.g. `"opening"`, `"width"` |
| `headline` | string | The one headline on the frame. Keep it short; it wraps at 960 px, about 12 words maximum |
| `subline` | string, optional | Small line above the headline, in the accent colour |
| `caption` | string, optional | Bottom caption bar text. Keep under 80 characters |
| `bigNumber` | string, optional | One huge number, centred. Keep it 10 characters or fewer or it overflows |
| `image` | string or null | Basename of a picture in `jobs/assets/<job-id>/`. Landscape crop 1152x752. `null` means programmatic graphics only |
| `stats` | array, optional | `[{label, sub}]` rows, shown under the headline. A scene uses either `image`, `stats` or `bigNumber`, not two at once |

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
- Total video length (0.5 s intro + narration + 0.2 s gap per scene +
  2.0 s hold) must be 60 seconds or under for a Short. The worker warns
  but still renders if it is over; Muse must not upload a Short over
  60 seconds.
- Banned text anywhere in the title, narration, headlines, sublines,
  captions or stats: the word "hook", and the phrase "free calculator".
  The job is rejected, not rendered.
- Every image file must exist in `jobs/assets/<job-id>/` before the job
  is picked up. Never reuse a picture across two jobs; each job ships
  its own images.
- One voice per video, the whole video. Never splice two voices.

## What the worker returns

`out/<job-id>.mp4` (1080x1920, 30 fps, narration muxed with a 0.5 s
offset) and `out/<job-id>-report.json` with status `ready` or `failed`,
duration, frame check results, frame image paths, and the upload
metadata above. The job file moves to `jobs/done/` or `jobs/failed/`.
