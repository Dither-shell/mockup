/**
 * =========================================================================
 * 3. APPLICATION STATE & PRESETS
 * =========================================================================
 */
const PALETTES = {
  twotone: { hex: '#b8c8ff', rgb: [184, 200, 255], glInk: [0.72, 0.78, 1.00], colA: [244, 246, 252], colB: [184, 200, 255] },
  mono:    { hex: '#d8dde8', rgb: [216, 221, 232], glInk: [0.85, 0.87, 0.91], colA: [246, 248, 252], colB: [192, 198, 212] },
  warm:    { hex: '#e7ccb2', rgb: [231, 204, 178], glInk: [0.91, 0.80, 0.70], colA: [250, 245, 238], colB: [231, 204, 178] }
};

const SEASONS = [
  { id: 0, key: 'snow',   label: 'Winter Snow',   short: 'Snow',   temp: '-4°',  feels: '-8°C',  wind: '11 km/h', hum: '82%', ico: 'snow',  inkBoost: [0.80, 0.86, 1.00] },
  { id: 1, key: 'rain',   label: 'Autumn Rain',   short: 'Rain',   temp: '9°',   feels: '6°C',   wind: '22 km/h', hum: '91%', ico: 'rain',  inkBoost: [0.64, 0.78, 0.98] },
  { id: 2, key: 'sun',    label: 'Summer Sun',    short: 'Sunny',  temp: '27°',  feels: '29°C',  wind: '7 km/h',  hum: '44%', ico: 'sun',   inkBoost: [0.96, 0.85, 0.66] },
  { id: 3, key: 'spring', label: 'Spring Breeze', short: 'Spring', temp: '16°',  feels: '15°C',  wind: '14 km/h', hum: '58%', ico: 'leaf',  inkBoost: [0.74, 0.92, 0.82] },
  { id: 4, key: 'night',  label: 'Clear Night',   short: 'Night',  temp: '-1°',  feels: '-4°C',  wind: '6 km/h',  hum: '71%', ico: 'moon',  inkBoost: [0.72, 0.78, 1.00] },
  { id: 5, key: 'storm',  label: 'Thunderstorm',  short: 'Storm',  temp: '12°',  feels: '9°C',   wind: '38 km/h', hum: '94%', ico: 'storm', inkBoost: [0.84, 0.78, 1.00] }
];

const TRACKS = [
  { title: 'Iron Armor', artist: 'YooloBot XP', dur: '2:48', prog: 0.62 },
  { title: '#SAD (6/) Dop…', artist: 'Pressplay Media', dur: '3:14', prog: 0.44 },
  { title: 'Polaris Nocturne', artist: 'Zig Core FM', dur: '4:06', prog: 0.78 }
];

const BT_DEVICES = [
  { name: 'Studio Buds', bat: '90%' },
  { name: 'WH-1000XM5', bat: '74%' }
];

// Left-edge workspace bar: each workspace lists its open windows (Pixora app ids)
const WORKSPACES = [
  { id: 1, name: 'term',  apps: ['ghostty', 'btop'] },
  { id: 2, name: 'web',   apps: ['zen'] },
  { id: 3, name: 'code',  apps: ['zed', 'ghostty', 'nvim'] },
  { id: 4, name: 'chat',  apps: ['discord'] },
  { id: 5, name: 'media', apps: [] }
];

const SPRING_PRESETS = {
  silky:  { openW: { k: 240, d: 28, m: 1 }, openH: { k: 195, d: 26, m: 1 }, closeW: { k: 310, d: 34, m: 1 }, closeH: { k: 290, d: 33, m: 1 } },
  snappy: { openW: { k: 420, d: 35, m: 1 }, openH: { k: 360, d: 33, m: 1 }, closeW: { k: 460, d: 40, m: 1 }, closeH: { k: 440, d: 39, m: 1 } },
  bouncy: { openW: { k: 290, d: 19, m: 1 }, openH: { k: 240, d: 18, m: 1 }, closeW: { k: 320, d: 28, m: 1 }, closeH: { k: 300, d: 27, m: 1 } }
};

const state = {
  matrix: 'bayer4',
  cell: 1,
  palette: 'twotone',
  springPreset: 'silky',
  wp: 'polaris',
  timeMode: '11:36',
  reducedMotion: false,
  seasonIdx: 4,
  workspace: 3,
  volLevel: 0.72,
  sunLevel: 0.84,
  micLevel: 0.92,
  outMuted: false,
  micMuted: false,
  recRunning: true,
  recSeconds: 2,
  mediaPlaying: true,
  trackIdx: 0,
  calMonthOffset: 0,
  calSelectedDay: 1,
  toggles: { wifi: true, patch: true, quiet: false },
  sb: {
    variant: 'bento',
    netMode: 'lan',
    btOn: true,
    btDeviceIdx: 0,
    keepAwake: true,
    nightLight: false,
    gameMode: false,
    powerProfile: 'balanced'
  },
  launcher: {
    variant: 'simple',
    v1: { query: '', cat: 'all', selectedIdx: 0, running: { ghostty: true, zen: true }, activeId: null },
    v2: { query: '', cat: 'all', selectedIdx: 0, running: { nvim: true }, activeId: null },
    pinned: { ghostty: true, zen: true, nvim: true, zed: true, antigravity: true, btop: true }
  },
  widgets: {
    mode: 'full',
    dialMode: 'cpu',
    cpu: 24,
    ram: 55,
    gpu: 32,
    disk: 87
  }
};

/**
 * =========================================================================
 * 4. DITHERCN STATIC MASKS, HTML DITHER-NUMBER & SCALLOP FILL-PATTERNS
 * =========================================================================
 */
function applyStaticDitherMasks() {
  const c = Math.max(1, state.cell), m = state.matrix;
  const put = (sel, tile, cell = c) => document.querySelectorAll(sel).forEach(el => applyTile(el, tile, cell));
  put('.dither-mask-subtle', ditherMask(0.42, m));
  put('.dither-mask-rec', ditherRamp({ edge: 'left', length: 30, from: 0.8, to: 0.125, matrix: m }), Math.max(2, c));
  put('.p-dither-fill', ditherMask(0.58, m), Math.min(2, c));
  put('.p-switch-fill', ditherRamp({ edge: 'right', length: 14, from: 0.9, to: 0.25, matrix: m }), 2);
  put('.wh-fade', ditherRamp({ edge: 'bottom', length: 70, from: 1, to: 0, matrix: m }), Math.max(2, c));
}

// Generate vertical Bayer gradient tile for real accessible HTML DitherNumber
function buildVerticalDitherTile(rgb, heightPx, matrix, cellPx) {
  const dim = matrix === 'bayer2' ? 2 : (matrix === 'bayer4' ? 4 : 8);
  const step = Math.max(1, cellPx);
  const w = dim * step;
  const h = Math.max(16, Math.round(heightPx));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  for (let gy = 0; gy < h; gy += step) {
    const t = gy / Math.max(1, h - step);
    // Classic $0 reference vertical luminance ramp: dense top -> open halftone bottom
    const lum = 1.0 - Math.pow(t, 1.3) * 0.5;
    for (let gx = 0; gx < w; gx += step) {
      const th = getThreshold((gx / step) | 0, (gy / step) | 0, matrix);
      const lit = lum > th;
      ctx.fillStyle = lit
        ? `rgba(${rgb[0]},${rgb[1]},${rgb[2]},1)`
        : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.22)`;
      ctx.fillRect(gx, gy, step, step);
    }
  }
  return c.toDataURL();
}

function renderHtmlDitherClock(container, text, opts = {}) {
  if (!container) return;
  const pal = PALETTES[opts.palette || state.palette];
  const heightPx = opts.heightPx || 28;
  const cellPx = Math.max(1, Math.round(state.cell * (opts.scale || 1)));
  const urlA = `url("${buildVerticalDitherTile(pal.colA, heightPx, state.matrix, cellPx)}")`;
  const urlB = `url("${buildVerticalDitherTile(pal.colB, heightPx, state.matrix, cellPx)}")`;

  const chars = [...String(text)];
  const isTime = chars.length === 5 && chars[2] === ':';
  container.innerHTML = '';

  chars.forEach((ch, idx) => {
    const span = document.createElement('span');
    span.className = 'dc-glyph';
    span.textContent = ch;

    if (isTime) {
      const isGroupB = idx === 1 || idx === 2 || idx === 4;
      span.style.backgroundImage = isGroupB ? urlB : urlA;
      if (ch === ':') span.classList.add('is-colon');
    } else {
      const isSecond = idx % 2 === 1;
      span.style.backgroundImage = isSecond ? urlB : urlA;
    }
    container.appendChild(span);
  });
}

// Dithered 3D Ask Orb Avatar
function renderAskOrb(canvasId) {
  const c = document.getElementById(canvasId);
  if (!c) return;
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  const pal = PALETTES[state.palette];
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.44;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x - cx) / r;
      const dy = (y - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1) continue;
      const nz = Math.sqrt(1 - d2);
      const diff = Math.max(0.05, -0.45 * dx - 0.55 * dy + 0.72 * nz);
      const lit = diff > getThreshold(x, y, state.matrix);
      if (lit) {
        ctx.fillStyle = `rgb(${pal.colB[0]},${pal.colB[1]},${pal.colB[2]})`;
        ctx.fillRect(x, y, 1, 1);
      } else {
        ctx.fillStyle = '#12131c';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

let _scallopSeq = 0;
/** Shared borderless multi-lobe scalloped SVG FillPattern renderer. */
function renderScallopBadge(host, { size = 36, lobes = 10, ratio = 1, bg = '#08080b', dotOpacity = 0.48, altOpacity = 0.30 } = {}) {
  if (!host) return;
  host.querySelectorAll('svg.scallop-bg').forEach(n => n.remove());
  const c = size / 2, baseR = size * 0.422, amp = size * 0.043, steps = 120;
  let pathD = '';
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = baseR + amp * Math.cos(lobes * a);
    const x = (c + r * Math.cos(a)).toFixed(2);
    const y = (c + r * Math.sin(a)).toFixed(2);
    pathD += (i === 0 ? `M${x} ${y}` : `L${x} ${y}`);
  }
  pathD += 'Z';

  const pal = PALETTES[state.palette];
  const uid = host.id || `sc-${++_scallopSeq}`;
  const clipId = `clip-${uid}`;
  const patId = `pat-${uid}`;
  const fillTop = (size * (1 - clamp01(ratio))).toFixed(1);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.classList.add('scallop-bg');
  svg.style.cssText = `position:absolute;inset:0;width:${size}px;height:${size}px;pointer-events:none;z-index:0;`;
  svg.innerHTML = `
    <defs>
      <clipPath id="${clipId}"><path d="${pathD}"/></clipPath>
      <pattern id="${patId}" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect x="0" y="0" width="1.5" height="1.5" fill="${pal.hex}" fill-opacity="${dotOpacity}"/>
        <rect x="2" y="2" width="1.5" height="1.5" fill="${pal.hex}" fill-opacity="${altOpacity}"/>
      </pattern>
    </defs>
    <path d="${pathD}" fill="${bg}"/>
    <g clip-path="url(#${clipId})">
      <rect x="0" y="${fillTop}" width="${size}" height="${size}" fill="url(#${patId})"/>
    </g>
  `;
  host.prepend(svg);
}

// Borderless 10-Lobe Scallop Dial with SVG FillPattern progress
function renderScallopDial(btnId, ratio) {
  renderScallopBadge(document.getElementById(btnId), { size: 36, lobes: 10, ratio });
}
