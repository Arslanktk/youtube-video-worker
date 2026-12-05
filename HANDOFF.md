# Handoff: GitHub Actions video worker (files only)

Built 5 Dec 2026 in `~/workspace/youtube-channel/github-worker/`.
Adapted from the Oracle worker in
`~/workspace/youtube-channel/oracle-worker/` (same worker code,
same job format, same rules). Nothing was pushed to GitHub, no repo
was created, and nothing was uploaded to YouTube. Files only, as
asked. `gh` is not logged in on the main machine, so the repo must
be created by hand or after `gh auth login`.

## Why this exists

The Oracle Always Free VM could not be created: Ampere A1 Flex is
out of capacity in Singapore (the tenancy's only region), in every
size tried (4 OCPU / 24 GB, 2 / 16, 1 / 6, 1 / 8), and the tenancy
cannot subscribe to another region. The user chose on 5 Dec 2026 to
run the worker on GitHub Actions for now, while Singapore retries
continue separately (cron `oracle-singapore-vm-retry`, every 3
hours). If a VM ever comes up, the same files run there.

## What was built

| File | What it does |
|---|---|
| `.github/workflows/render.yml` | Schedule every 30 min + manual dispatch, setup (Node 24, Python 3.12, ffmpeg, espeak-ng, Playwright Chromium, Kokoro), render one job, upload artifact, commit the job move back |
| `worker/worker.py` | Same poller as the Oracle worker, plus `--max-jobs N` (workflow passes 1) and `--job <file>` (manual dispatch of one job) |
| `worker/narrate.py` | Kokoro TTS, one WAV per narration segment (unchanged apart from the docstring) |
| `worker/build_scene.py` | Job JSON to Motion Canvas scene + timings (unchanged) |
| `worker/scene-template.tsx` | The generic Short scene (unchanged apart from the header comment) |
| `worker/render-driver.mjs` | Motion Canvas editor driver (unchanged apart from the comment: x64 Playwright layout documented) |
| `worker/frame_check.py` | Automated frame + audio check (unchanged) |
| `worker/requirements.txt` | kokoro-onnx, numpy, pillow (unchanged) |
| `setup.sh` | Local / manual setup for Ubuntu 24.04 x64 (same steps as the workflow) |
| `render/` | Motion Canvas 3.17.2 project (unchanged: package.json + lockfile, vite config, project.ts, Poppins fonts, all 8 channel logos) |
| `jobs/job-schema.md` | Job format, voices, brand colours, rules (unchanged) |
| `jobs/examples/example-space-day4.json` | The example job, moved out of `jobs/` so scheduled runs never pick it up by accident |
| `jobs/done/.gitkeep`, `jobs/failed/.gitkeep` | Keep the folders tracked when empty |
| `.gitignore` | Same as the Oracle version, except `jobs/done/` and `jobs/failed/` are NOT ignored: the workflow commits the job move back to the repo |
| `README.md` | Go-live guide: create the repo, push, enable Actions, smoke test, add jobs, fetch videos, limits, troubleshooting |
| `HANDOFF.md` | This file |

## What changed from the Oracle worker

- The workflow replaces the always-on VM poller: one run renders
  one job and exits. No `--sync` git pull, no background process,
  no SSH. Delivery is by workflow artifact, not `rsync` over SSH.
- `worker.py` gained `--max-jobs` and `--job`. Everything else in
  the worker is identical: same narration, same scene builder, same
  render driver, same frame check, same banned words, same rules.
- The example job moved from `jobs/` to `jobs/examples/`, so the
  scheduled runs only ever pick up real jobs Muse pushed.
- The workflow commits the job move back to the repo with the
  built-in `GITHUB_TOKEN` (`contents: write`). If the push fails,
  the run warns and the video is still safe in the artifact.
- Runner assumptions changed from ARM / 4 OCPU / 24 GB to x64 /
  2 cores / 7 GB RAM / 14 GB disk. The render driver already
  globbed for the Chromium binary, so no code change was needed
  for x64; only the layout comment was updated.
- Concurrency group `video-worker` with `cancel-in-progress:
  false`, so runs queue instead of racing on the same job.
- Artifact retention is 30 days. Download finished videos promptly.

## What was verified on this machine (5 Dec 2026)

- Workflow YAML parses; cron, dispatch inputs, permissions,
  concurrency, steps and artifact actions check out.
- All 4 Python files compile; render-driver.mjs passes
  `node --check`; example job JSON parses.
- `build_scene.py` ran against the example job with fabricated
  segment durations in a scratch copy: total math correct, scene
  copied, job-data.ts and project.meta generated.
- `narrate.py --help`, `build_scene.py --help` and
  `frame_check.py --help` run clean.
- `worker.py --help` shows the new `--max-jobs` and `--job` flags.
- Diff against the Oracle worker reviewed: worker code identical
  except the worker.py flags/docstring, the docstring and comment
  cleanups, and setup.sh rewritten for x64.
- Zero em dashes in all files. No phone numbers, secrets, API keys
  or OAuth tokens anywhere (grep verified).
- `gh auth status`: not logged into any GitHub host. No repo was
  created, nothing was pushed.

## What could NOT be verified (gaps)

1. **No full end-to-end render anywhere.** The full render + mux +
   frame check chain was never verified on this machine (the Oracle
   smoke test was OOM-killed during narration), and it has not run
   on a GitHub runner either. The first real test is the smoke test
   in README step 4: run the workflow with the example job and
   check the artifact. Until that passes, do not trust the chain.
2. **The workflow has never run.** The YAML is validated by parsing
   only. Action versions (checkout v4, setup-node v4, setup-python
   v5, cache v4, upload-artifact v4) are current as of 5 Dec 2026;
   if GitHub has moved on, pin or bump them.
3. **First-run timing is a guess.** Setup (npm ci, Playwright
   download, Kokoro models) is estimated at 10 to 20 minutes with
   warm caches; the first run is slower. If a run hits the 3 hour
   timeout, check the step timings in the run log.
4. **Disk on the runner is tight but should fit.** The install is
   about 2 to 3 GB (node_modules, Playwright, models) against 14 GB
   free. If a run reports out of disk, drop a cache or prune.
5. **Kokoro on the runner is untested.** kokoro-onnx publishes
   x86_64 wheels and the model files are architecture independent,
   but the venv install and the model download have not run on a
   GitHub-hosted runner yet.
6. **The push-back step is best effort.** If Muse pushes a job at
   the same moment the workflow pushes the job move, the rebase or
   push can fail. The run warns and the video is safe, but the job
   file stays in `jobs/` and the next run may re-render it. Move it
   to `jobs/done/` by hand in that case.
7. **Cut threshold is conservative.** Same note as the Oracle
   worker: on the real Day 10 Short, `frame_check.py` found 2 hard
   cuts where 4 were guessed. If real jobs keep failing on the cuts
   check, lower the threshold in `frame_check.py` or compare
   against the scene count minus one with a tolerance of one, and
   always look at the frames in the report before deciding.

## Exact next steps to go live

1. Create a public repo named `youtube-video-worker` on GitHub
   (no README, no .gitignore, no license). No branch protection on
   the default branch.
2. Push this folder: `git init`, `git add .`, `git commit`, `git
   branch -M main`, add the remote, `git push -u origin main`.
   (Or `gh repo create youtube-video-worker --public --source=.
   --remote=origin --push` after `gh auth login`.)
3. Check Settings, Actions, General: "Allow all actions and
   reusable workflows". No secrets needed.
4. Smoke test: Actions, "Render video job", "Run workflow", tick
   "Render the example job (smoke test)". Download the artifact
   `video-2026-12-06-space-day4`, play the mp4, look at the frames,
   confirm the report says `status: "ready"`.
5. Add real jobs to `jobs/` and push. The next scheduled run
   (within 30 minutes) renders the oldest pending job and uploads
   the artifact. Download it from the run's Artifacts section.
6. When the Singapore VM retry succeeds, the same files run there
   with `./setup.sh` and `worker/worker.py --sync`; delivery
   switches back to SSH. Until then, this repo is the worker.
