#!/usr/bin/env bash
# Setup for the video worker on a fresh Ubuntu 24.04 x64 machine.
#
# This is the local / manual version of what the GitHub Actions
# workflow (.github/workflows/render.yml) does on every run. Run it
# once after cloning the repo, and again any time to repair or
# upgrade the install. Every step is idempotent: steps that are
# already done are skipped, so re-running this script is safe.
#
# What it installs (all free, no accounts, no keys):
#   ffmpeg, git, curl, Python 3.12 + venv, espeak-ng
#   Node.js 24 (NodeSource, x64 build)
#   Motion Canvas 3.17.2 + Vite 5.4.21 (npm ci in render/)
#   Playwright Chromium + headless shell (x64 builds)
#   kokoro-onnx + numpy + pillow (Python venv in worker/venv)
#   Kokoro-82M model files (about 340 MB, downloaded once)
#
# Usage:  ./setup.sh
# Run as a normal user with sudo available. Do not run as root.
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MODEL_DIR="$REPO/models/kokoro"
MODEL_URL="https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx"
VOICES_URL="https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin"

say() { echo "== $*"; }

# ---------- system packages ----------
say "system packages"
sudo apt-get update -y
sudo apt-get install -y \
  ffmpeg git curl ca-certificates python3.12 python3.12-venv python3-pip \
  espeak-ng build-essential pkg-config

# ---------- Node.js 24 ----------
if command -v node >/dev/null 2>&1 && node --version | grep -q "^v24\."; then
  say "Node 24 already installed ($(node --version)), skipping"
else
  say "installing Node.js 24"
  curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
node --version
npm --version

# ---------- Motion Canvas project ----------
say "render project dependencies (npm ci)"
cd "$REPO/render"
if [ -d node_modules ] && [ -f node_modules/.package-lock.json ]; then
  echo "node_modules already installed, verifying with npm ci"
fi
npm ci --no-audit --no-fund

# ---------- Playwright Chromium (x64) ----------
# The render driver finds the browser by searching ~/.cache/ms-playwright,
# so any Playwright version works; 1.62.0 is pinned for reproducibility.
if [ -d "$HOME/.cache/ms-playwright" ] && \
   find "$HOME/.cache/ms-playwright" -name "chrome-headless-shell" -o -name "headless_shell" 2>/dev/null | grep -q .; then
  say "Playwright headless shell already installed, skipping"
else
  say "installing Playwright Chromium + headless shell"
  npm install -g playwright@1.62.0 --no-audit --no-fund
  npx --yes playwright@1.62.0 install --with-deps chromium chromium-headless-shell
fi

# ---------- Python venv + Kokoro ----------
say "Python venv + kokoro-onnx"
cd "$REPO"
if [ ! -d worker/venv ]; then
  python3.12 -m venv worker/venv
fi
worker/venv/bin/pip install --quiet --upgrade pip
worker/venv/bin/pip install --quiet -r worker/requirements.txt
worker/venv/bin/python -c "import kokoro_onnx, numpy, PIL; print('kokoro-onnx OK')"

# ---------- Kokoro model files ----------
say "Kokoro model files"
mkdir -p "$MODEL_DIR"
if [ -f "$MODEL_DIR/kokoro-v1.0.onnx" ] && [ "$(stat -c%s "$MODEL_DIR/kokoro-v1.0.onnx")" -gt 300000000 ]; then
  echo "kokoro-v1.0.onnx already present, skipping"
else
  curl -fL "$MODEL_URL" -o "$MODEL_DIR/kokoro-v1.0.onnx"
fi
if [ -f "$MODEL_DIR/voices-v1.0.bin" ] && [ "$(stat -c%s "$MODEL_DIR/voices-v1.0.bin")" -gt 20000000 ]; then
  echo "voices-v1.0.bin already present, skipping"
else
  curl -fL "$VOICES_URL" -o "$MODEL_DIR/voices-v1.0.bin"
fi
ls -la "$MODEL_DIR"

# ---------- directories ----------
say "directories"
mkdir -p "$REPO/jobs/done" "$REPO/jobs/failed" "$REPO/out" "$REPO/work"
chmod +x "$REPO/worker/"*.py "$REPO/worker/"*.mjs 2>/dev/null || true

# ---------- smoke checks (no render, no network beyond the checks above) ----------
say "smoke checks"
ffmpeg -version 2>/dev/null | head -1
ffprobe -version 2>/dev/null | head -1
"$REPO/worker/venv/bin/python" "$REPO/worker/narrate.py" --help >/dev/null
"$REPO/worker/venv/bin/python" "$REPO/worker/build_scene.py" --help >/dev/null
"$REPO/worker/venv/bin/python" "$REPO/worker/frame_check.py" --help >/dev/null
node --check "$REPO/worker/render-driver.mjs" && echo "render-driver.mjs syntax OK"
python3 -m py_compile "$REPO/worker/worker.py" "$REPO/worker/narrate.py" \
  "$REPO/worker/build_scene.py" "$REPO/worker/frame_check.py" \
  && echo "worker python files compile OK"

echo
echo "Setup done. Next steps:"
echo "  1. Test one job:  cd $REPO"
echo "     cp jobs/examples/example-space-day4.json jobs/2026-12-06-space-day4.json"
echo "     WORKER_PYTHON=\$PWD/worker/venv/bin/python \\"
echo "       worker/venv/bin/python worker/worker.py --once --max-jobs 1"
echo "  2. Finished videos and reports appear in out/."
