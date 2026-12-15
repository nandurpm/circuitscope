/**
 * Curiofy 3D World-Space Camera, Kinetic Text Animation & True 4K UHD (2160x3840, <20MB) Engine
 * ---------------------------------------------------------------------------------------------
 * IMPORTANT:
 *  - Always ask the user for THEME colors before generating scenes.
 *  - Load official fonts (AnekMalayalam + SFPRODISPLAY), BGM, brand logos (white-to-alpha matted),
 *    and any matching motion-graphics clips from the public Curiofy Master Edit Kit:
 *    https://drive.google.com/drive/folders/1Xp7lDrL9muj_qErshNOVvg5EztY47V0R
 *  - Invent 100% bespoke voiceover-matched HTML/SVG/Keyed-Video stations inside `buildBaseShell`.
 *  - NEVER copy or reuse props/layouts from previous demo Reels!
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const WebSocket = require('ws');

const DEFAULT_THEME = {
  bgCenter: '#FFFFFF',
  bgMid: '#FAF8FF',
  bgEdge: '#F2ECFC',
  accent: '#6D28D9',
  accentMid: '#7C3AED',
  accentLight: '#A78BFA',
  ink: '#14111F',
  gridRgba: 'rgba(91,33,182,0.085)',
  orbRgba: 'rgba(139,92,246,0.20)',
};

function buildBaseShell({ theme = DEFAULT_THEME, fontsCss = '', customCss = '', stationsHtml = '', camKeys = [], cornerSweeps = [], seekBodyJs = '' }) {
  return `<!DOCTYPE html>
<html lang="ml">
<head>
<meta charset="utf-8" />
<style>
  ${fontsCss}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px; height: 1920px; overflow: hidden;
    background: ${theme.bgMid}; color: ${theme.ink};
    font-family: 'AnekML', 'SFPro', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  #viewport {
    position: relative; width: 1080px; height: 1920px; overflow: hidden;
    background: radial-gradient(circle at 50% 45%, ${theme.bgCenter} 0%, ${theme.bgMid} 58%, ${theme.bgEdge} 100%);
    perspective: 1150px;
  }
  #world {
    position: absolute; top: 0; left: 0; width: 1080px; height: 1920px;
    transform-style: preserve-3d; transform-origin: 540px 960px; will-change: transform;
  }
  /* Subtle localized circular-faded grid patches (NEVER full-screen everywhere!) */
  .grid-patch {
    position: absolute; width: 880px; height: 880px; pointer-events: none;
    transform: translateZ(-220px);
    background-image:
      linear-gradient(to right, ${theme.gridRgba} 1.5px, transparent 1.5px),
      linear-gradient(to bottom, ${theme.gridRgba} 1.5px, transparent 1.5px);
    background-size: 54px 54px;
    -webkit-mask-image: radial-gradient(circle at center, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.20) 48%, transparent 74%);
    mask-image: radial-gradient(circle at center, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.20) 48%, transparent 74%);
  }
  .z-orb {
    position: absolute; border-radius: 50%; pointer-events: none;
    background: radial-gradient(circle, ${theme.orbRgba} 0%, transparent 72%);
  }
  .station { position: absolute; width: 1080px; height: 1920px; transform-style: preserve-3d; }

  /* Signature Curiofy Borderless Kinetic Typography Hierarchy */
  .ml-hero {
    font-family: 'AnekML', sans-serif; font-size: 74px; font-weight: 600;
    line-height: 1.18; color: ${theme.ink}; text-align: center;
  }
  .ml-sub {
    font-family: 'AnekML', sans-serif; font-size: 46px; font-weight: 500;
    line-height: 1.28; color: ${theme.ink}; opacity: 0.80; text-align: center;
  }
  .en-hero {
    font-family: 'SFPro', sans-serif; font-size: 96px; font-weight: 800;
    letter-spacing: -0.028em; line-height: 1.04; color: ${theme.ink}; text-align: center;
  }
  .en-sub {
    font-family: 'SFPro', sans-serif; font-size: 44px; font-weight: 600;
    letter-spacing: -0.015em; line-height: 1.2; color: ${theme.ink}; opacity: 0.78; text-align: center;
  }
  .hl {
    color: ${theme.accent};
    text-shadow: 0 12px 32px ${theme.orbRgba};
  }

  #corner-lines-svg { position: absolute; inset: 0; width: 1080px; height: 1920px; z-index: 38; pointer-events: none; }
  #edge-fade {
    position: absolute; inset: 0; z-index: 45; pointer-events: none;
    background:
      linear-gradient(to bottom, rgba(16,12,30,0.16) 0%, transparent 11%, transparent 82%, rgba(16,12,30,0.22) 100%),
      linear-gradient(to right, rgba(16,12,30,0.07) 0%, transparent 9%, transparent 88%, rgba(16,12,30,0.12) 100%);
  }
  ${customCss}
</style>
</head>
<body>
<div id="viewport">
  <div id="world">
    ${stationsHtml}
  </div>
  <!-- Alternating Top & Bottom Corner Interactive Accents (slanted lines + traveling dot + sparkle/orbit ring) -->
  <svg id="corner-lines-svg" viewBox="0 0 1080 1920" fill="none">
    <path id="cl-tr-1" d="M 650 -40 L 1120 430" stroke="${theme.accentMid}" stroke-width="7" stroke-linecap="round" opacity="0"/>
    <path id="cl-tr-2" d="M 745 -40 L 1120 335" stroke="${theme.accentLight}" stroke-width="4" stroke-linecap="round" opacity="0"/>
    <circle id="cd-tr" cx="885" cy="195" r="9" fill="${theme.accent}" opacity="0"/>
    <g id="cs-tr" transform="translate(948 168)" opacity="0"><path d="M0 -24 Q4 -4 24 0 Q4 4 0 24 Q-4 4 -24 0 Q-4 -4 0 -24 Z" fill="${theme.accentMid}"/></g>

    <path id="cl-tl-1" d="M -40 420 L 420 -40" stroke="${theme.accentMid}" stroke-width="7" stroke-linecap="round" opacity="0"/>
    <path id="cl-tl-2" d="M -40 325 L 325 -40" stroke="${theme.accentLight}" stroke-width="4" stroke-linecap="round" opacity="0"/>
    <circle id="cd-tl" cx="190" cy="190" r="9" fill="${theme.accent}" opacity="0"/>
    <circle id="cr-tl" cx="132" cy="176" r="26" stroke="${theme.accentMid}" stroke-width="3.5" stroke-dasharray="12 10" opacity="0"/>

    <path id="cl-bl-1" d="M -40 1480 L 440 1960" stroke="${theme.accentMid}" stroke-width="7" stroke-linecap="round" opacity="0"/>
    <path id="cl-bl-2" d="M -40 1575 L 345 1960" stroke="${theme.accentLight}" stroke-width="4" stroke-linecap="round" opacity="0"/>
    <circle id="cd-bl" cx="200" cy="1720" r="9" fill="${theme.accent}" opacity="0"/>
    <g id="cs-bl" transform="translate(134 1756)" opacity="0"><path d="M0 -22 Q4 -4 22 0 Q4 4 0 22 Q-4 4 -22 0 Q-4 -4 0 -22 Z" fill="${theme.accentMid}"/></g>

    <path id="cl-br-1" d="M 640 1960 L 1120 1480" stroke="${theme.accentMid}" stroke-width="7" stroke-linecap="round" opacity="0"/>
    <path id="cl-br-2" d="M 735 1960 L 1120 1575" stroke="${theme.accentLight}" stroke-width="4" stroke-linecap="round" opacity="0"/>
    <circle id="cd-br" cx="880" cy="1720" r="9" fill="${theme.accent}" opacity="0"/>
    <circle id="cr-br" cx="946" cy="1748" r="26" stroke="${theme.accentMid}" stroke-width="3.5" stroke-dasharray="12 10" opacity="0"/>
  </svg>
  <div id="edge-fade"></div>
</div>
<script>
const $ = id => document.getElementById(id);
const clamp = (v, a=0, b=1) => Math.max(a, Math.min(b, v));
const lerp  = (a, b, t) => a + (b - a) * t;
const speedGraph     = t => 1 - Math.pow(1 - clamp(t), 4.6);
const easeInOutCubic = t => { const x = clamp(t); return x < 0.5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2; };
const easeOutSine    = t => Math.sin((clamp(t) * Math.PI) / 2);
const springOut      = t => { const x = clamp(t), c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

/* Smooth station visibility window */
function winOp(t, a, b, fade = 0.18) {
  if (t < a - fade || t > b + fade) return 0;
  if (t < a) return easeInOutCubic((t - (a - fade)) / fade);
  if (t > b) return easeInOutCubic(1 - (t - b) / fade);
  return 1;
}

/* Kinetic Line/Word Spring Pop-Up + Optional 3D Z-Depth Fly-In + Blur-to-Sharp */
function animTextPop(el, t, start, dur = 0.38, { dy = 52, dz = 0, scaleFrom = 0.86, blurPx = 7 } = {}) {
  if (!el) return;
  const u = clamp((t - start) / dur);
  if (u <= 0) {
    el.style.opacity = '0';
    el.style.transform = \`translate3d(0px, \${dy}px, \${dz}px) scale(\${scaleFrom})\`;
    el.style.filter = blurPx ? \`blur(\${blurPx}px)\` : 'none';
    return;
  }
  const sp = springOut(u), sg = speedGraph(u);
  el.style.opacity = clamp(u * 2.5).toFixed(3);
  el.style.transform = \`translate3d(0px, \${lerp(dy, 0, sp).toFixed(1)}px, \${lerp(dz, 0, sg).toFixed(1)}px) scale(\${lerp(scaleFrom, 1, sp).toFixed(4)})\`;
  const b = blurPx * (1 - clamp(sg * 1.4));
  el.style.filter = b > 0.15 ? \`blur(\${b.toFixed(2)}px)\` : 'none';
}

/* Paired Same-Frame Kinetic Dimming & Upward Pivot when Phrase 2 arrives */
function animDimShift(el, t, dimStart, dur = 0.35, { dimOpacity = 0.34, shiftY = -26, dimScale = 0.90 } = {}) {
  if (!el || t < dimStart) return;
  const u = clamp((t - dimStart) / dur);
  const e = easeInOutCubic(u);
  el.style.opacity = lerp(1, dimOpacity, e).toFixed(3);
  el.style.transform = \`translate3d(0px, \${lerp(0, shiftY, e).toFixed(1)}px, 0px) scale(\${lerp(1, dimScale, e).toFixed(4)})\`;
}

/* Rolling Numeric Counter (e.g., ₹0 -> ₹399, 0 -> 400 GB) */
function animCounter(el, t, start, dur, target, { prefix = '', suffix = '' } = {}) {
  if (!el) return;
  const u = clamp((t - start) / dur);
  const val = Math.round(target * speedGraph(u));
  el.textContent = \`\${prefix}\${val}\${suffix}\`;
}

/* SVG stroke-dashoffset Calligraphic Underline / Ring / Arrow Draw */
function animStrokeDraw(el, t, start, dur = 0.42, length = 300) {
  if (!el) return;
  const u = clamp((t - start) / dur);
  el.style.strokeDasharray = \`\${length}\`;
  el.style.strokeDashoffset = (length * (1 - speedGraph(u))).toFixed(1);
  el.style.opacity = u > 0 ? '1' : '0';
}

const CAM_KEYS = ${JSON.stringify(camKeys)};
const CORNER_SWEEPS = ${JSON.stringify(cornerSweeps)};

function evalCam(t) {
  if (!CAM_KEYS.length) return [0, 0, 0, 0, 0];
  if (t <= CAM_KEYS[0][0]) return CAM_KEYS[0].slice(1, 6);
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    const a = CAM_KEYS[i], b = CAM_KEYS[i+1];
    if (t >= a[0] && t <= b[0]) {
      const u = clamp((t - a[0]) / (b[0] - a[0]));
      const mode = b[6] || 'silky';
      const e = mode === 'snappy' ? speedGraph(u) : (mode === 'slow' ? easeOutSine(u) : easeInOutCubic(u));
      return [lerp(a[1],b[1],e), lerp(a[2],b[2],e), lerp(a[3],b[3],e), lerp(a[4],b[4],e), lerp(a[5],b[5],e)];
    }
  }
  return CAM_KEYS[CAM_KEYS.length - 1].slice(1, 6);
}

function updateCorners(t) {
  ['cl-tr-1','cl-tr-2','cl-tl-1','cl-tl-2','cl-bl-1','cl-bl-2','cl-br-1','cl-br-2'].forEach(id => {
    const el = $(id); el.style.strokeDasharray = '0 9999'; el.style.strokeDashoffset = '0'; el.style.opacity = '0';
  });
  ['cd-tr','cd-tl','cd-bl','cd-br','cs-tr','cs-bl','cr-tl','cr-br'].forEach(id => { $(id).style.opacity = '0'; });
  const DOT_PATHS = {
    'cl-tr-1': ['cd-tr', 650, -40, 1120, 430, 'cs-tr', 948, 168, 'star'],
    'cl-tl-1': ['cd-tl', -40, 420,  420, -40, 'cr-tl', 132, 176, 'ring'],
    'cl-bl-1': ['cd-bl', -40, 1480, 440, 1960,'cs-bl', 134, 1756,'star'],
    'cl-br-1': ['cd-br', 640, 1960, 1120,1480,'cr-br', 946, 1748,'ring'],
  };
  CORNER_SWEEPS.forEach(([id1, id2, st, dur]) => {
    [[id1, 0, 0.72], [id2, 0.10, 0.52]].forEach(([id, delay, maxOp]) => {
      const u = (t - (st + delay)) / dur;
      if (u > 0 && u < 1) {
        const el = $(id), L = 700, seg = 230 * Math.sin(u * Math.PI);
        const head = lerp(0, L + 220, speedGraph(u * 0.85) * 0.5 + u * 0.5);
        el.style.strokeDasharray = \`\${Math.max(2, seg).toFixed(1)} 2000\`;
        el.style.strokeDashoffset = \`\${(seg - head).toFixed(1)}\`;
        el.style.opacity = (maxOp * Math.sin(u * Math.PI)).toFixed(3);
      }
    });
    const u0 = (t - st) / dur;
    if (u0 > 0 && u0 < 1 && DOT_PATHS[id1]) {
      const [did, x1, y1, x2, y2, aid, ax, ay, kind] = DOT_PATHS[id1];
      const e0 = easeInOutCubic(u0), env = Math.sin(u0 * Math.PI);
      const dot = $(did);
      dot.setAttribute('cx', lerp(x1, x2, e0).toFixed(1));
      dot.setAttribute('cy', lerp(y1, y2, e0).toFixed(1));
      dot.style.opacity = (env * 0.88).toFixed(3);
      const acc = $(aid);
      acc.style.opacity = (env * 0.72).toFixed(3);
      if (kind === 'star') {
        acc.setAttribute('transform', \`translate(\${ax} \${ay}) rotate(\${(u0*145).toFixed(1)}) scale(\${(0.4+env*0.72).toFixed(3)})\`);
      } else {
        acc.setAttribute('transform', \`rotate(\${(u0*180).toFixed(1)} \${ax} \${ay})\`);
        acc.setAttribute('r', (18 + env * 16).toFixed(1));
      }
    }
  });
}

window.seek = function(t) {
  const [cx, cy, cz, yaw, pitch] = evalCam(t);
  const floatX = Math.sin(t * 1.1) * 10;
  const floatY = Math.cos(t * 0.9) * 8;
  $('world').style.transform =
    \`translateZ(\${cz.toFixed(1)}px) rotateY(\${yaw.toFixed(2)}deg) rotateX(\${pitch.toFixed(2)}deg) translate3d(\${(-cx + floatX).toFixed(1)}px, \${(-cy + floatY).toFixed(1)}px, 0px)\`;
  updateCorners(t);
  ${seekBodyJs}
};
window.seek(0);
</script>
</body>
</html>`;
}

async function renderTrue4K({ htmlContent, audioPath, outputMp4, duration, fps = 30, scaleFactor = 2, port = 9355 }) {
  const totalFrames = Math.ceil(duration * fps);
  const chromeBin = fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : '/usr/bin/chromium';
  const chrome = spawn(chromeBin, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    `--window-size=${1080 * scaleFactor},${1920 * scaleFactor}`, `--remote-debugging-port=${port}`, 'about:blank'
  ], { stdio: 'ignore' });

  const getJson = () => new Promise((res, rej) => {
    http.get(`http://127.0.0.1:${port}/json`, r => { let d=''; r.on('data', c=>d+=c); r.on('end', ()=>res(JSON.parse(d))); }).on('error', rej);
  });
  let target;
  for (let i = 0; i < 40; i++) {
    try { target = (await getJson()).find(x => x.type === 'page'); if (target) break; } catch {}
    await new Promise(r => setTimeout(r, 150));
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.on('open', r));
  let id = 0; const pending = new Map();
  ws.on('message', m => {
    const o = JSON.parse(m);
    if (o.id && pending.has(o.id)) { const { res, rej } = pending.get(o.id); pending.delete(o.id); o.error ? rej(o.error) : res(o.result); }
  });
  const send = (method, params = {}) => new Promise((res, rej) => { const cid = ++id; pending.set(cid, { res, rej }); ws.send(JSON.stringify({ id: cid, method, params })); });

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: scaleFactor, mobile: false });
  const ft = await send('Page.getFrameTree');
  await send('Page.setDocumentContent', { frameId: ft.frameTree.frame.id, html: htmlContent });
  await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
  await new Promise(r => setTimeout(r, 400));

  const ff = spawn('ffmpeg', [
    '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', '-',
    '-i', audioPath,
    '-c:v', 'libx264', '-profile:v', 'high', '-level:v', scaleFactor >= 2 ? '5.1' : '4.2',
    '-preset', 'medium', '-crf', scaleFactor >= 2 ? '21' : '18',
    '-maxrate', '4500k', '-bufsize', '9000k', '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'copy', '-movflags', '+faststart', '-shortest', outputMp4
  ], { stdio: ['pipe', 'ignore', 'pipe'] });
  ff.stderr.on('data', () => {});

  for (let f = 0; f < totalFrames; f++) {
    await send('Runtime.evaluate', { expression: `window.seek(${(f / fps).toFixed(4)})` });
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
    if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  ws.close(); chrome.kill();
}

module.exports = { DEFAULT_THEME, buildBaseShell, renderTrue4K };
