# GitHub Actions Video Worker

A free, files-only video rendering worker for the YouTube Shorts
channels, running on GitHub Actions. Muse is the mastermind: it
writes the scripts, the SEO and the thumbnails. This worker only
renders the videos and reports back. Muse uploads them in the
browser, retouches them and adds the descriptions. The loop runs
every day.

This is the GitHub Actions version of the Oracle worker. The Oracle
Always Free VM could not be created (Ampere A1 out of capacity in
Singapore, the tenancy's only region), so the worker runs here for
now, on GitHub-hosted Ubuntu runners. The Singapore VM retries
continue separately; if a VM ever comes up, the same files can run
there instead (see "Moving to an Oracle VM" below).

## The loop

1. Muse writes a job JSON file into `jobs/` (see
   `jobs/job-schema.md`) and pushes it to this repo.
2. Every 30 minutes the workflow checks the repo out on a fresh
   GitHub-hosted Ubuntu runner, sets up Node 24, Python 3.12,
   ffmpeg, Playwright Chromium and Kokoro, and renders ONE pending
   job: Kokoro narration, Motion Canvas render, ffmpeg mux,
   automated frame check.
3. The workflow uploads `out/<job-id>.mp4`,
   `out/<job-id>-report.json` and the extracted frames as a workflow
   artifact, and commits the job move to `jobs/done/` (or
   `jobs/failed/`, with the error in the report) back to the repo,
   so the next run picks the next job.
4. Muse downloads the finished video and the report from the
   artifact, looks at the extracted frames, and uploads to YouTube
   in the browser.

The worker never uploads to YouTube, never touches YouTube Studio,
and never needs a phone number, an API key or any secret. The only
credential used is the built-in `GITHUB_TOKEN`, which pushes the job
move back to this same repo. There are no secrets anywhere in this
repo.

## What is in this repo

| Path | What it is |
|---|---|
| `.github/workflows/render.yml` | The workflow: schedule every 30 min + manual dispatch, setup, render one job, upload artifact, commit the job move |
| `worker/worker.py` | The poller: jobs in, videos and reports out (`--max-jobs 1`, `--job <file>`) |
| `worker/narrate.py` | Kokoro TTS, one WAV per narration segment |
| `worker/build_scene.py` | Job JSON to Motion Canvas scene + timings |
| `worker/scene-template.tsx` | The generic Short scene (house style, hard lessons baked in) |
| `worker/render-driver.mjs` | Drives the Motion Canvas editor in headless Chromium |
| `worker/frame_check.py` | Automated frame + audio check |
| `worker/requirements.txt` | kokoro-onnx, numpy, pillow |
| `setup.sh` | Local / manual setup for Ubuntu 24.04 x64 (same steps as the workflow) |
| `render/` | The Motion Canvas 3.17.2 project (package.json, vite config, Poppins fonts, the 8 channel logos) |
| `jobs/job-schema.md` | The job file format and the rules the worker enforces |
| `jobs/examples/example-space-day4.json` | A complete example job (Space and Maths Day 4), for smoke tests only |
| `jobs/done/`, `jobs/failed/` | Where finished and failed jobs land (committed by the workflow) |
| `models/kokoro/` | Kokoro model files, downloaded by the workflow (not committed) |
| `out/`, `work/` | Finished videos, reports, narration and frames (not committed; carried by artifacts) |

## Go live: exact steps

### 1. Create the repo on GitHub

On github.com, create a new repository named `youtube-video-worker`
(or any name), visibility **Public**, no README, no .gitignore, no
license (the files already include everything). Public is
recommended: job files and prompts are public by design, and public
repos get unlimited free Actions minutes on GitHub-hosted runners.
A private repo works too, but the free plan includes only 2,000
Actions minutes a month; a run takes roughly 10 to 20 minutes with
warm caches.

Do not add branch protection to the default branch: the workflow
pushes the job move back to it with the built-in `GITHUB_TOKEN`.

### 2. Push this folder to the repo

From this folder on the main machine:

```
cd ~/workspace/youtube-channel/github-worker
git init
git add .
git commit -m "GitHub Actions video worker"
git branch -M main
git remote add origin https://github.com/<your-username>/youtube-video-worker.git
git push -u origin main
```

(If `gh` is already logged in, `gh repo create youtube-video-worker
--public --source=. --remote=origin --push` does the same in one
command. `gh` is not logged in on the main machine as of 5 Dec 2026;
log in first or use the web flow above.)

### 3. Enable Actions

Actions are on by default for a new repo. Check it in the repo:
Settings, then Actions, then General. "Allow all actions and
reusable workflows" must be selected. No secrets are needed.

### 4. Smoke test with the example job (do this first)

In the repo on github.com, go to Actions, then "Render video job",
then "Run workflow". Tick "Render the example job (smoke test)"
and run it. The run should:

- Set up the runner (first run is slow: npm install, Playwright
  download, Kokoro models, about 340 MB; later runs use caches).
- Render the Space Day 4 example job.
- Upload an artifact named `video-2026-12-06-space-day4`.
- Commit the job move to `jobs/done/`.

Download the artifact, unzip it, play the mp4, and look at the
frames. The report JSON says `status: "ready"` when the frame check
passed. If the run fails, read the step log and the `worker.log`
inside the artifact; see Troubleshooting below.

### 5. Add real jobs

Muse writes a job JSON file into `jobs/`, named
`YYYY-MM-DD-<channel>-day<N>.json` (see `jobs/job-schema.md`),
plus any scene images in `jobs/assets/<job-id>/`, and pushes to
`main`. The next scheduled run (within 30 minutes) picks the oldest
pending job, renders it, uploads the artifact, and moves the job to
`jobs/done/` or `jobs/failed/`.

One job per run, in filename order. To run more than one job in 30
minutes, trigger the workflow manually (Actions, "Render video job",
"Run workflow") or push jobs one at a time; each run handles one job.

### 6. Fetch finished videos

In the repo on github.com, go to Actions, open the run, scroll to
Artifacts, and download `video-<job-id>`. It contains:

- `<job-id>.mp4` (1080x1920, 30 fps, narration muxed)
- `<job-id>-report.json` (status, duration, frame check, upload
  metadata: description, tags, hashtags, thumbnail text and prompts)
- `frames/` (the frames the frame check extracted)
- `worker.log` (the full run log)

Artifacts are kept for 30 days. Download each video promptly; the
runner is thrown away after the run, so the artifact is the only
copy. If a job failed, the artifact is named `failed-<job-id>` and
contains the report and the log instead.

## Rules the worker enforces

- One Kokoro voice per video, the whole video. Avocado voices
  (Twenty, casper, MAI_03) do not exist on the worker; jobs asking
  for one are rejected.
- The word "hook" and the phrase "free calculator" are rejected
  anywhere in a job (title, narration, headlines, captions, stats).
- Narration segments and scenes must match 1:1, in order.
- 1080x1920, 30 fps. Narration is muxed with a 0.5 s offset.
- One job at a time. A render under heavy parallel load was
  OOM-killed on the main machine, so the worker never runs two
  renders at once. GitHub-hosted runners have only 2 cores and
  7 GB RAM, so this matters even more here.
- On any error the worker stops cleanly, writes the error into the
  report, moves the job to `jobs/failed/`, and goes on to the next
  job. It never retries a failed job by itself.

## Runner limits, honestly stated

- GitHub-hosted `ubuntu-24.04` runners have 2 cores, 7 GB RAM and
  14 GB of disk, and a 6 hour job limit. This workflow sets a 3 hour
  timeout per run. A Short normally renders in 2 to 3 minutes; with
  setup, a run takes roughly 10 to 20 minutes with warm caches.
- Scheduled runs can start late; GitHub does not promise exact
  times. If no job is waiting, the run exits cleanly and does
  nothing.
- GitHub disables scheduled workflows on a repo with no activity
  for 60 days. Pushing jobs counts as activity, so the schedule
  stays alive while jobs keep flowing.
- The workflow commits the job move back to the repo. If that push
  fails (for example Muse pushed a new job at the same moment), the
  run warns but does not fail: the video is already uploaded as an
  artifact, and the next run may re-render the same job. Fix by
  moving the already-rendered job file into `jobs/done/` by hand.
- The free Actions minutes on a private repo are 2,000 a month.
  At 3 Shorts a day on 7 channels (21 jobs), that is about 21 runs
  a day, roughly 4 to 7 hours of runner time a day, which is more
  than the private free allowance. Keep the repo public.

## Moving to an Oracle VM

If the Singapore VM (or a VM in another region) ever becomes
available, the same files run there: clone this repo on the VM, run
`./setup.sh`, test one job with `worker/worker.py --once
--max-jobs 1`, then start the worker in the background with
`worker/worker.py --sync` (it polls `jobs/` and pulls new jobs).
The only difference is delivery: on the VM, Muse downloads finished
videos from `out/` over SSH instead of from workflow artifacts.
The Oracle setup is documented in the original worker repo
(`~/workspace/youtube-channel/oracle-worker/`).

## Troubleshooting

- `browser not found`: Playwright Chromium is missing. The
  workflow installs it every run; if the install step failed, check
  the step log and re-run the workflow.
- `vite did not come up`: check `vite.log` in the run log. Port
  9000 may be taken by a stale vite process on a self-hosted
  runner; on GitHub-hosted runners each run is a fresh machine, so
  re-run the workflow.
- `render timed out`: a Short normally renders in 2 to 3 minutes.
  The timeout is 3 hours per run. Check the render-driver output
  in the run log.
- `frame check failed`: read the failures in
  `<job-id>-report.json` in the artifact and look at the extracted
  frames. Fix the job (or the scene template) and re-queue it by
  moving the job file back into `jobs/` and pushing.
- `kokoro model not found`: the download step failed or the cache
  was empty. Re-run the workflow; the step downloads the model
  files (about 340 MB) when they are missing.
- Workflow does not run on schedule: scheduled workflows only run
  on the default branch, and only while the repo has had activity
  in the last 60 days. Check the Actions tab for the next scheduled
  run.
- `git push` in the commit step failed: see "Runner limits" above;
  the video is safe in the artifact.
- Out of disk on the runner: the run logs `df -h` at the start.
  The install is about 2 to 3 GB (node_modules, Playwright,
  models). If the runner runs out of space, clear the npm or
  Playwright cache in the workflow, or remove cached steps.
