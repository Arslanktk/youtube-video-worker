// Drives the Motion Canvas editor in headless Chromium via CDP (no extra
// deps: Node 24 built-in WebSocket + the Playwright-cached Chromium).
//
// Adapted from the render driver on the main machine for the video
// worker. Two changes from the original:
//  1. The project directory comes from MC_PROJECT (default: ../render
//     next to this file) instead of a hard-coded home path.
//  2. The Chromium binary is found by searching ~/.cache/ms-playwright
//     instead of a hard-coded path. Playwright's folder layout differs
//     between architectures and versions (x64 1.62 uses
//     chromium-<rev>/chrome-linux/chrome and
//     chromium_headless_shell-<rev>/chrome-linux/headless_shell; ARM64
//     1.63+ uses chrome-headless-shell-linux-arm64), so the driver
//     globs for it. Set MC_CHROME to an exact path to override.
//
//   node render-driver.mjs --probe     load the editor, dump buttons/settings,
//                                      take a screenshot, exit
//   node render-driver.mjs --render    load the editor, wait for fonts, click
//                                      RENDER, wait for output/project.mp4
//   node render-driver.mjs --render --browser full   use full Chrome instead
//                                      of the headless shell
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HOME = process.env.HOME;
const DRIVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT =
  process.env.MC_PROJECT ?? path.resolve(DRIVER_DIR, '..', 'render');
const OUT_DIR = path.join(PROJECT, 'output');
const EDITOR_URL = 'http://127.0.0.1:9000/';
const DEBUG_PORT = 9333;
const PROFILE = '/tmp/mc-chrome-profile';

function findBrowser(kind) {
  if (process.env.MC_CHROME) return process.env.MC_CHROME;
  const base = path.join(HOME, '.cache', 'ms-playwright');
  if (!fs.existsSync(base)) return null;
  const dirs = fs.readdirSync(base).sort().reverse();
  const shellPatterns = [
    /chrome-headless-shell-linux.*\/chrome-headless-shell$/,
    /chrome-linux\/headless_shell$/,
  ];
  const fullPatterns = [
    /chrome-linux.*\/chrome$/,
    /chrome-linux\/chrome$/,
  ];
  const patterns = kind === 'full' ? fullPatterns : shellPatterns;
  for (const dir of dirs) {
    const dirPath = path.join(base, dir);
    if (!fs.statSync(dirPath).isDirectory()) continue;
    const walk = (d) => {
      for (const entry of fs.readdirSync(d)) {
        const p = path.join(d, entry);
        const st = fs.statSync(p);
        if (st.isDirectory()) {
          const found = walk(p);
          if (found) return found;
        } else if (patterns.some((re) => re.test(p)) && st.mode & 0o111) {
          return p;
        }
      }
      return null;
    };
    const found = walk(dirPath);
    if (found) return found;
  }
  return null;
}

const args = process.argv.slice(2);
const PROBE = args.includes('--probe');
const RENDER = args.includes('--render');
const BROWSER = args.includes('--browser') ? args[args.indexOf('--browser') + 1] : 'shell';
const TIMEOUT_MS = Number(process.env.RENDER_TIMEOUT_MS ?? 30 * 60 * 1000);

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJson(url, tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch (_) {}
    await sleep(500);
  }
  throw new Error(`could not fetch ${url}`);
}

let msgId = 0;
const pending = new Map();
let ws;
// A CDP round-trip that never answers must fail fast instead of hanging
// the driver forever: the render poll loop's TIMEOUT_MS check is only
// reached after each evaluate() returns, so a stuck evaluate used to
// block the queue indefinitely (Space Day 5 hung 3 times this way).
const CDP_TIMEOUT_MS = Number(process.env.CDP_TIMEOUT_MS ?? 60000);
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    const timer = setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(
          new Error(
            `CDP call timed out after ${CDP_TIMEOUT_MS}ms: ${method}`,
          ),
        );
      }
    }, CDP_TIMEOUT_MS);
    pending.set(id, {
      resolve: v => {
        clearTimeout(timer);
        resolve(v);
      },
      reject: e => {
        clearTimeout(timer);
        reject(e);
      },
    });
    ws.send(JSON.stringify({id, method, params}));
  });
}
async function evaluate(expression, awaitPromise = false) {
  const r = await send('Runtime.evaluate', {
    expression,
    awaitPromise,
    returnByValue: true,
  });
  if (r.exceptionDetails) {
    throw new Error(
      'page eval failed: ' +
        JSON.stringify(r.exceptionDetails).slice(0, 500),
    );
  }
  return r.result?.value;
}

async function main() {
  const exe = findBrowser(BROWSER);
  if (!exe) {
    throw new Error(
      'browser not found in ~/.cache/ms-playwright. Run: ' +
        'npx playwright install chromium chromium-headless-shell',
    );
  }
  console.log('browser:', exe);
  const chrome = spawn(
    exe,
    [
      '--headless',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      `--remote-debugging-port=${DEBUG_PORT}`,
      `--user-data-dir=${PROFILE}`,
      '--window-size=1400,1000',
      '--hide-scrollbars',
      EDITOR_URL,
    ],
    {stdio: ['ignore', 'pipe', 'pipe']},
  );
  chrome.stderr.on('data', d => {
    const s = String(d);
    if (/error|failed|FATAL/i.test(s)) process.stderr.write('[chrome] ' + s);
  });
  const cleanup = () => {
    try {
      chrome.kill('SIGKILL');
    } catch (_) {}
  };
  process.on('exit', cleanup);

  try {
    const targets = await getJson(
      `http://127.0.0.1:${DEBUG_PORT}/json/list`,
    );
    const page = targets.find(t => t.type === 'page');
    if (!page) throw new Error('no page target');
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      const timer = setTimeout(
        () => rej(new Error('WebSocket to Chrome did not open within 30s')),
        30000,
      );
      ws.onopen = () => {
        clearTimeout(timer);
        res();
      };
      ws.onerror = e => {
        clearTimeout(timer);
        rej(e);
      };
      ws.onclose = () => {
        clearTimeout(timer);
        rej(new Error('WebSocket to Chrome closed before opening'));
      };
    });
    // A dead connection must fail pending calls instead of leaving them
    // hanging forever.
    ws.onclose = () => {
      for (const [, p] of pending) {
        p.reject(new Error('WebSocket to Chrome closed'));
      }
      pending.clear();
    };
    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id).resolve(msg.result);
        pending.delete(msg.id);
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        console.log(
          '[page exception]',
          JSON.stringify(msg.params.exceptionDetails).slice(0, 400),
        );
      }
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        console.log(
          '[page console.error]',
          msg.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 400),
        );
      }
    };
    await send('Runtime.enable');
    await send('Page.enable');

    // Wait for the editor canvas to exist.
    let ready = false;
    for (let i = 0; i < 120; i++) {
      ready = await evaluate(`!!document.querySelector('canvas')`);
      if (ready) break;
      await sleep(500);
    }
    console.log('canvas present:', ready);
    await sleep(4000); // let the editor + project settle
    const bodyText = await evaluate(
      `document.body.innerText.slice(0, 600).replace(/\\n+/g, ' | ')`,
    );
    console.log('page text:', bodyText);

    // Fonts: force-load Poppins weights used by the scene, then check.
    const fonts = await evaluate(
      `Promise.all([
         document.fonts.load('700 150px Poppins'),
         document.fonts.load('600 52px Poppins'),
         document.fonts.load('400 52px Poppins'),
       ]).then(() => ({
         bold: document.fonts.check('700 150px Poppins'),
         semi: document.fonts.check('600 52px Poppins'),
         regular: document.fonts.check('400 52px Poppins'),
       }))`,
      true,
    );
    console.log('fonts loaded:', JSON.stringify(fonts));

    // Dump buttons for discovery.
    const buttons = await evaluate(
      `[...document.querySelectorAll('button')].map(b => (b.getAttribute('aria-label') || b.title || b.textContent || '').trim()).filter(Boolean).slice(0, 80)`,
    );
    console.log('buttons:', JSON.stringify(buttons, null, 1));

    if (PROBE) {
      const shot = await send('Page.captureScreenshot', {format: 'png'});
      fs.writeFileSync('/tmp/mc-probe.png', Buffer.from(shot.data, 'base64'));
      console.log('screenshot saved: /tmp/mc-probe.png');
      return;
    }

    if (RENDER) {
      // The Video Settings panel is usually open by default; only open it
      // if the RENDER button is not already visible.
      const renderVisible = await evaluate(`(() => {
        const b = [...document.querySelectorAll('button')].find(b => (b.textContent || '').trim().toUpperCase() === 'RENDER');
        if (!b) return 'missing';
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0 ? 'visible' : 'hidden';
      })()`);
      console.log('render button state:', renderVisible);
      if (renderVisible !== 'visible') {
        const clicked = await evaluate(`(() => {
          const btns = [...document.querySelectorAll('button')];
          const t = btns.find(b => /video settings/i.test(b.getAttribute('aria-label') || b.title || b.textContent || ''));
          if (t) { t.click(); return 'video-settings'; }
          return 'not-found';
        })()`);
        console.log('video settings button:', clicked);
        await sleep(1500);
      }
      const panelText = await evaluate(
        `document.body.innerText.replace(/\\n+/g, ' | ').slice(0, 1500)`,
      );
      console.log('panel text:', panelText);

      // Click RENDER.
      const renderClicked = await evaluate(`(() => {
        const btns = [...document.querySelectorAll('button')];
        const t = btns.find(b => (b.textContent || '').trim().toUpperCase() === 'RENDER');
        if (!t) return 'not-found';
        t.click();
        return 'clicked';
      })()`);
      console.log('render button:', renderClicked);
      if (renderClicked !== 'clicked') {
        throw new Error('RENDER button not found');
      }

      // Poll for completion: the render is only done when ffprobe can read
      // the file (moov atom present = ffmpeg finalized it). File-size
      // stability alone is NOT enough: ffmpeg buffers output.
      const started = Date.now();
      const expected = path.join(OUT_DIR, 'project.mp4');
      const {execFileSync} = await import('node:child_process');
      const validMp4 = () => {
        try {
          execFileSync('ffprobe', [
            '-v', 'error',
            '-show_entries', 'format=duration',
            '-of', 'default=noprint_wrappers=1',
            expected,
          ], {stdio: 'pipe'});
          return true;
        } catch (_) {
          return false;
        }
      };
      while (Date.now() - started < TIMEOUT_MS) {
        await sleep(10000);
        const elapsed = Math.round((Date.now() - started) / 1000);
        // Current playhead frame from the editor status bar.
        const frame = await evaluate(
          `(() => { const els = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /\\[\\d+\\]/.test(e.textContent || '') && /00:00/.test(e.textContent || '')); return els.length ? els[els.length - 1].textContent.trim() : ''; })()`,
        ).catch(() => '');
        if (fs.existsSync(expected) && validMp4()) {
          const st = fs.statSync(expected);
          console.log(`DONE: ${expected} (${st.size} bytes) after ${elapsed}s`);
          return;
        }
        console.log(`... rendering ${elapsed}s${frame ? ' playhead ' + frame : ''}`);
      }
      throw new Error('render timed out');
    }
  } finally {
    cleanup();
  }
}

main().catch(e => {
  console.error('DRIVER FAILED:', e.message);
  process.exit(1);
});
