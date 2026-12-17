/** Gifted Curiofy V3 camera shell; V4 multilingual themes and checked preview adapter. See original style guide. */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const os = require('os');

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


const THEMES = {
  curiofy: DEFAULT_THEME,
  circuitscope: {bgCenter:'#FFFFFF',bgMid:'#F8FAFC',bgEdge:'#E2E8F0',accent:'#2563EB',accentMid:'#059669',accentLight:'#60A5FA',ink:'#0F172A',gridRgba:'rgba(37,99,235,.08)',orbRgba:'rgba(5,150,105,.14)'},
  industrial: {bgCenter:'#FFFFFF',bgMid:'#F1F5F9',bgEdge:'#CBD5E1',accent:'#334155',accentMid:'#F59E0B',accentLight:'#94A3B8',ink:'#0F172A',gridRgba:'rgba(51,65,85,.1)',orbRgba:'rgba(245,158,11,.14)'},
  'electric-cyan': {bgCenter:'#102638',bgMid:'#07111F',bgEdge:'#020617',accent:'#06B6D4',accentMid:'#22D3EE',accentLight:'#67E8F9',ink:'#E2E8F0',gridRgba:'rgba(34,211,238,.10)',orbRgba:'rgba(6,182,212,.15)'},
  energy: {bgCenter:'#FFFFFF',bgMid:'#FFF7ED',bgEdge:'#FED7AA',accent:'#EA580C',accentMid:'#DC2626',accentLight:'#FDBA74',ink:'#431407',gridRgba:'rgba(234,88,12,.08)',orbRgba:'rgba(220,38,38,.13)'},
  historical: {bgCenter:'#F5EFE3',bgMid:'#EFE5D5',bgEdge:'#C7B299',accent:'#925A25',accentMid:'#B77936',accentLight:'#C7B299',ink:'#292524',gridRgba:'rgba(87,83,78,.09)',orbRgba:'rgba(183,121,54,.15)'}
};
function normalizeLanguage(value='ml') {
  const lang={ta:'ta',tamil:'ta',ml:'ml',malayalam:'ml',en:'en',english:'en'}[String(value).toLowerCase().trim()];
  if(!lang) throw Error('Unsupported language'); return lang;
}
function selectTheme(language,topic='',theme='auto') {
  if(typeof theme==='object' && theme!==null) return {...THEMES[language==='ta'?'circuitscope':'curiofy'],...theme};
  if(theme!=='auto'){if(!THEMES[theme])throw Error('Unknown theme');return THEMES[theme];}
  if(/\b(?:history|historical|invention|1820|1947|1968)\b/i.test(topic))return THEMES.historical;
  if(/\b(?:lasers?|night|space|underwater|microscopic|dark)\b/i.test(topic))return THEMES['electric-cyan'];
  if(language==='ta')return THEMES.circuitscope;
  if(/\b(?:factor(?:y|ies)|industrial|plcs?|motors?|vfds?)\b/i.test(topic))return THEMES.industrial;
  if(/\b(?:power|energy|voltage)\b/i.test(topic))return THEMES.energy;
  return THEMES.curiofy;
}

function buildBaseShell({ theme = 'auto', language = 'ml', topic = '', fontsCss = '', customCss = '', overlayHtml = '', stationsHtml = '', camKeys = [], cameraFloat = false, cornerSweeps = [], seekBodyJs = '' }) {
  if (typeof cameraFloat !== 'boolean') throw new TypeError('cameraFloat must be a boolean');
  language=normalizeLanguage(language); theme=selectTheme(language,topic,theme);
  const localFont=language==='ta'?'Noto Sans Tamil':language==='ml'?'Noto Sans Malayalam':'Inter';
  if(camKeys.some((v,i)=>!Array.isArray(v)||v.length<6||v.slice(0,6).some(n=>!Number.isFinite(n))||(i&&v[0]<=camKeys[i-1][0])))throw Error('Camera keys must be finite and strictly increasing');
  return `<!DOCTYPE html>
<html lang="${language}">
<head>
<meta charset="utf-8" />
<style>
  ${fontsCss}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px; height: 1920px; overflow: hidden;
    background: ${theme.bgMid}; color: ${theme.ink};
    font-family: '${localFont}', 'Inter', sans-serif;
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
    font-family: '${localFont}', sans-serif; font-size: 74px; font-weight: 600;
    line-height: 1.18; color: ${theme.ink}; text-align: center;
  }
  .ml-sub {
    font-family: '${localFont}', sans-serif; font-size: 46px; font-weight: 500;
    line-height: 1.28; color: ${theme.ink}; opacity: 0.80; text-align: center;
  }
  .en-hero {
    font-family: 'Inter', sans-serif; font-size: 96px; font-weight: 800;
    letter-spacing: -0.028em; line-height: 1.04; color: ${theme.ink}; text-align: center;
  }
  .en-sub {
    font-family: 'Inter', sans-serif; font-size: 44px; font-weight: 600;
    letter-spacing: -0.015em; line-height: 1.2; color: ${theme.ink}; opacity: 0.78; text-align: center;
  }
  .hl {
    color: ${theme.accent};
    text-shadow: 0 12px 32px ${theme.orbRgba};
  }

  #corner-lines-svg { position: absolute; inset: 0; width: 1080px; height: 1920px; z-index: 38; pointer-events: none; }
  #overlay { position:absolute; inset:0; z-index:46; pointer-events:none; }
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
  <div id="overlay">${overlayHtml}</div>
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

// Project a zero-sized world marker into the upright overlay plane.
function pinCallout(labelId, pointId, dx=0, dy=0) {
  const label=$(labelId), point=$(pointId), layer=$('overlay');
  if (!layer.contains(label) || !$('world').contains(point)) throw Error('Invalid callout anchors');
  const r=point.getBoundingClientRect(), origin=layer.getBoundingClientRect();
  Object.assign(label.style, {position:'absolute', transform:'translate(-50%,-50%)',
    left:(r.left+r.width/2-origin.left+dx)+'px', top:(r.top+r.height/2-origin.top+dy)+'px'});
}
window.seek = async function(t) {
  const [cx, cy, cz, yaw, pitch] = evalCam(t);
  // Keep authored keyframes and allow legacy drift only when requested.
  const floatX = ${cameraFloat} ? Math.sin(t * 1.1) * 10 : 0;
  const floatY = ${cameraFloat} ? Math.cos(t * 0.9) * 8 : 0;
  $('world').style.transform =
    \`translateZ(\${cz}px) rotateY(\${yaw}deg) rotateX(\${pitch}deg) translate3d(\${-cx + floatX}px, \${-cy + floatY}px, 0px)\`;
  updateCorners(t);
  ${seekBodyJs}
};
window.seek(0);
</script>
</body>
</html>`;
}

// Low-level compatibility entry point; final delivery must use production.py.
async function renderTrue4K({htmlContent,audioPath,outputMp4,duration,fps=30,scaleFactor=2,workers=0,assets=[],preview=false,language='ml'}) {
  if(fps!==30)throw Error('30 fps required');
  if(!preview)throw Error('Use production.py render for final exports, duration, branding and QA');
  const parent=path.dirname(path.resolve(outputMp4));fs.mkdirSync(parent,{recursive:true});
  const dir=fs.mkdtempSync(path.join(parent,'.curiofy-'));
  const file=path.join(dir,'scene.html');fs.writeFileSync(file,htmlContent);
  try {
    const args=[path.join(__dirname,'capture.py'),'--html',file,'--out',outputMp4,'--duration',String(duration),'--scale',String(scaleFactor),'--workers',String(workers),'--preview'];
    if(audioPath)args.push('--audio',audioPath);
    for(const a of assets)args.push('--asset',a);
    await new Promise((resolve,reject)=>{
      const proc=spawn(process.env.PYTHON|| (process.platform==='win32'?'python':'python3'),args,{stdio:'inherit'});
      proc.on('error',reject);proc.on('close',code=>code===0?resolve():reject(Error('Renderer exited '+code)));
    });
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
}
module.exports = { DEFAULT_THEME, THEMES, selectTheme, normalizeLanguage, buildBaseShell, renderTrue4K };


// Python planning and shell generation share this selector.
if (require.main === module) {
  const [language, topic, preset] = process.argv.slice(2);
  const selected = selectTheme(normalizeLanguage(language), topic, preset);
  process.stdout.write(Object.keys(THEMES).find(key => THEMES[key] === selected));
}
