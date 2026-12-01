/**
 * =========================================================================
 * 1. DITHER-SDK ENGINE (vanilla port of github.com/Mvkweb/dither-sdk lib/dither)
 *    matrices.ts · blue-noise.ts · shader.tsx · motion.ts · style.ts · lively.tsx
 * =========================================================================
 */
// ---- matrices.ts: Bayer ranks (bit-interleaved) + 64x64 void-and-cluster blue noise
const bayerRanks = size => {
  const ranks = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let rank = 0;
      for (let bit = 1; bit < size; bit *= 2) {
        const xb = Math.floor(x / bit) % 2, yb = Math.floor(y / bit) % 2;
        rank = rank * 4 + 2 * ((xb + yb) % 2) + yb;
      }
      ranks[y * size + x] = rank;
    }
  }
  return ranks;
};
const fromRanks = (size, ranks, steps) => ({
  size, ranks, steps, thresholds: Float32Array.from(ranks, r => (r + 0.5) / steps)
});
const BLUE_NOISE_64_BASE64 = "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";
const THRESHOLD_MAPS = {
  bayer2: fromRanks(2, bayerRanks(2), 4),
  bayer4: fromRanks(4, bayerRanks(4), 16),
  bayer8: fromRanks(8, bayerRanks(8), 64),
  'blue-noise': fromRanks(64, Uint8Array.from(atob(BLUE_NOISE_64_BASE64), c => c.charCodeAt(0)), 256)
};
const getThresholdMap = m => THRESHOLD_MAPS[m] || THRESHOLD_MAPS.bayer4;
const wrapIdx = (v, n) => ((Math.floor(v) % n) + n) % n;
function getThreshold(x, y, matrix) {
  const map = getThresholdMap(matrix);
  return map.thresholds[wrapIdx(y, map.size) * map.size + wrapIdx(x, map.size)];
}

// ---- tokens.ts
const MOTION = { ease: 'cubic-bezier(0.23, 1, 0.32, 1)', fast: 150, base: 240, slow: 600 };
const clamp01 = v => Math.min(1, Math.max(0, v));
const easeOut = t => 1 - (1 - t) ** 3;

// ---- style.ts: cell paths, dither masks and ramps as SVG tiles (CSS mask-image)
function cellsPath(w, h, inked) {
  let d = '';
  for (let y = 0; y < h; y++) {
    let start = -1;
    for (let x = 0; x <= w; x++) {
      const on = x < w && inked(x, y);
      if (on && start === -1) start = x;
      else if (!on && start !== -1) { d += `M${start} ${y}h${x - start}v1h${start - x}z`; start = -1; }
    }
  }
  return d;
}
const svgUrl = (w, h, path) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges"><path d="${path}"/></svg>`)}")`;

const maskCache = new Map();
/** One even coverage. Returns { url, w, h } in cells. */
function ditherMask(level, matrix = 'bayer4') {
  const key = `m:${level}:${matrix}`;
  if (maskCache.has(key)) return maskCache.get(key);
  const { size, thresholds } = getThresholdMap(matrix);
  const t = { url: svgUrl(size, size, cellsPath(size, size, (x, y) => level > thresholds[y * size + x])), w: size, h: size };
  maskCache.set(key, t);
  return t;
}
/** ditherRamp: coverage falls from `from` at `edge` to `to` over `length` cells. */
function ditherRamp({ edge = 'bottom', length = 24, extent = length, from = 1, to = 0.0625, matrix = 'bayer4' }) {
  const key = `r:${edge}:${length}:${extent}:${from}:${to}:${matrix}`;
  if (maskCache.has(key)) return maskCache.get(key);
  const { size, thresholds } = getThresholdMap(matrix);
  const fade = Math.max(1, Math.round(length));
  const along = Math.ceil(Math.max(fade, extent) / size) * size;
  const vertical = edge === 'top' || edge === 'bottom';
  const w = vertical ? size : along, h = vertical ? along : size;
  const levelAt = i => {
    const s = edge === 'top' || edge === 'left' ? i : along - 1 - i;
    return s >= fade ? to : from + (to - from) * ((s + 0.5) / fade);
  };
  const t = { url: svgUrl(w, h, cellsPath(w, h, (x, y) => levelAt(vertical ? y : x) > thresholds[(y % size) * size + (x % size)])), w, h, edge };
  maskCache.set(key, t);
  return t;
}
const EDGE_POS = { bottom: 'left bottom', left: 'left top', right: 'right top', top: 'left top' };
/** Mask an element with a tile; `repeat` follows the ramp direction. */
function applyTile(el, tile, cell, extra = {}) {
  const s = el.style;
  const size = `${tile.w * cell}px ${tile.h * cell}px`;
  const rep = !tile.edge ? 'repeat' : (tile.edge === 'top' || tile.edge === 'bottom' ? 'repeat-x' : 'repeat-y');
  const pos = tile.edge ? EDGE_POS[tile.edge] : 'left top';
  s.webkitMaskImage = s.maskImage = tile.url;
  s.webkitMaskSize = s.maskSize = size;
  s.webkitMaskRepeat = s.maskRepeat = rep;
  s.webkitMaskPosition = s.maskPosition = pos;
  Object.assign(s, extra);
}
function clearMask(el) {
  const s = el.style;
  s.webkitMaskImage = s.maskImage = 'none';
}

// ---- shader.tsx: GLSL helpers + fragment core (threshold texture, palette texture, levels)
const GLSL_HELPERS = `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
vec3 dither_permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = dither_permute(dither_permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
float fbm(vec2 p) {
  float sum = 0.0; float amp = 0.5;
  mat2 rotate = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) { sum += amp * snoise(p); p = rotate * p * 2.02 + vec2(11.3, 4.7); amp *= 0.5; }
  return clamp(0.5 + 0.5 * sum / 0.9375, 0.0, 1.0);
}
vec4 dither_paletteEntry(float index) {
  return texture2D(u_palette, vec2((index + 0.5) / u_paletteSize, 0.5));
}
`;
const DITHER_VERT = `attribute vec2 a_position; void main() { gl_Position = vec4(a_position, 0.0, 1.0); }`;
const buildDitherFrag = (field, uniformNames) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_levels;
uniform sampler2D u_thresholds;
uniform float u_matrixSize;
uniform float u_rankStep;
uniform sampler2D u_palette;
uniform float u_paletteSize;
${uniformNames.map(([n, sz]) => `uniform ${['', 'float', 'vec2', 'vec3', 'vec4'][sz]} ${n};`).join('\n')}
${GLSL_HELPERS}
${field}
void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 uv = (cell + 0.5) / u_resolution;
  float tone = clamp(field(uv, u_resolution, u_time), 0.0, 1.0);
  float steps = u_levels - 1.0;
  tone = floor(tone * steps + 0.5) / steps;
  vec2 at = (mod(cell, u_matrixSize) + 0.5) / u_matrixSize;
  float stored = floor(texture2D(u_thresholds, at).r * 255.0 + 0.5);
  float threshold = (stored + 0.5 * u_rankStep) / 256.0;
  float scaled = tone * (u_paletteSize - 1.0);
  float index = floor(scaled);
  index = min(index + step(threshold, scaled - index), u_paletteSize - 1.0);
  vec4 color = dither_paletteEntry(index);
  gl_FragColor = vec4(color.rgb * color.a, color.a);
}`;

/** CSS colour -> [r,g,b,a] in 0..1 (hex, rgb(a), or 'transparent'). */
function toRgba(c) {
  if (Array.isArray(c)) return c.length === 4 ? c : [...c, 1];
  if (c === 'transparent') return [0, 0, 0, 0];
  if (c[0] === '#') {
    const h = c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1);
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255, 1];
  }
  const m = c.match(/[\d.]+/g).map(Number);
  return [m[0] / 255, m[1] / 255, m[2] / 255, m[3] ?? 1];
}

/**
 * DitherShader: a GLSL `field` drawn one canvas pixel per cell, scaled up crisp.
 * Pauses offscreen + in hidden tabs, 30fps cap, still frame under reduced motion,
 * accumulates time so speed changes never jump.
 */
const SHADERS = new Set();
class DitherShader {
  constructor(host, { field, uniforms = {}, palette = ['#08080b', '#eef1f7'], matrix = 'bayer4', cell = 2, fps = 30, stillTime = 0, speed = 1 }) {
    this.host = host;
    this.uniforms = { ...uniforms };
    this.palette = palette; this.matrix = matrix; this.cell = cell;
    this.fps = fps; this.stillTime = stillTime; this.speed = speed;
    this.time = stillTime; this.lastDraw = -Infinity; this.dirty = true; this.inView = true;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'dither-gl';
    this.canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(this.canvas);
    const gl = this.canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    this.gl = gl;
    const names = Object.keys(uniforms).sort().map(n => [n, typeof uniforms[n] === 'number' ? 1 : uniforms[n].length]);
    const compile = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('[dither-core]', gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, DITHER_VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, buildDitherFrag(field, names)));
    gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const loc = n => gl.getUniformLocation(prog, n);
    this.u = { res: loc('u_resolution'), time: loc('u_time'), levels: loc('u_levels'), msize: loc('u_matrixSize'), rstep: loc('u_rankStep'), psize: loc('u_paletteSize') };
    gl.uniform1i(loc('u_thresholds'), 0);
    gl.uniform1i(loc('u_palette'), 1);
    this.custom = names.map(([n]) => [n, loc(n)]);
    const tex = () => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    this.thTex = tex(); this.palTex = tex();
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.uploadMatrix(); this.uploadPalette();
    this.ro = new ResizeObserver(() => { this.resize(); this.dirty = true; });
    this.ro.observe(host);
    this.io = new IntersectionObserver(([e]) => { this.inView = e?.isIntersecting ?? true; }, { rootMargin: '80px' });
    this.io.observe(host);
    this.resize();
    SHADERS.add(this);
  }
  destroy() {
    SHADERS.delete(this);
    this.ro?.disconnect();
    this.io?.disconnect();
    this.canvas?.remove();
    this.gl = null;
  }
  uploadMatrix() {
    const gl = this.gl, map = getThresholdMap(this.matrix), rs = 256 / map.steps;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.thTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, map.size, map.size, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, Uint8Array.from(map.ranks, r => r * rs));
    gl.uniform1f(this.u.msize, map.size); gl.uniform1f(this.u.rstep, rs);
    gl.uniform1f(this.u.levels, map.steps + 1);
  }
  uploadPalette() {
    const gl = this.gl, cols = this.palette.map(toRgba), bytes = new Uint8Array(cols.length * 4);
    cols.forEach((c, i) => bytes.set(c.map(v => Math.round(v * 255)), i * 4));
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.palTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols.length, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    gl.uniform1f(this.u.psize, cols.length);
  }
  /** Whole-device-pixel cells; canvas = columns x rows, CSS-scaled with pixelated edges. */
  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    const css = Math.max(1, Math.round(this.cell * dpr)) / dpr;
    const cols = Math.max(1, Math.ceil(w / css)), rows = Math.max(1, Math.ceil(h / css));
    if (this.canvas.width !== cols || this.canvas.height !== rows) {
      this.canvas.width = cols; this.canvas.height = rows;
    }
    this.canvas.style.width = `${cols * css}px`;
    this.canvas.style.height = `${rows * css}px`;
  }
  set({ palette, matrix, cell, uniforms, speed } = {}) {
    if (!this.gl) return;
    if (matrix && matrix !== this.matrix) { this.matrix = matrix; this.uploadMatrix(); this.dirty = true; }
    if (palette && palette.join('|') !== this.palette.join('|')) { this.palette = palette; this.uploadPalette(); this.dirty = true; }
    if (cell && cell !== this.cell) { this.cell = cell; this.resize(); this.dirty = true; }
    if (uniforms) { Object.assign(this.uniforms, uniforms); this.dirty = true; }
    if (speed) this.speed = speed;
  }
  tick(now, delta, still) {
    if (!this.gl) return;
    if (still) {
      if (!this.dirty && this.wasStill) return;
      this.time = this.stillTime; this.wasStill = true;
    } else {
      this.wasStill = false;
      if (!this.inView || document.hidden) return;
      this.time += delta * this.speed;
      if (now - this.lastDraw < 1000 / this.fps - 2 && !this.dirty) return;
    }
    this.lastDraw = now; this.dirty = false;
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform2f(this.u.res, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.u.time, this.time);
    for (const [n, l] of this.custom) {
      const v = this.uniforms[n];
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.length === 2) gl.uniform2f(l, v[0], v[1]);
      else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]);
      else gl.uniform4f(l, v[0], v[1], v[2], v[3]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

// ---- lively.tsx: DitherFx — dithered hover sweep + press ripple, one pixel per cell.
// Nothing runs while idle: effects start a rAF that stops when they finish.
const packRgba = ([r, g, b], a = 1) =>
  ((Math.round(a * 255) << 24) | (Math.round(b * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(r * 255)) >>> 0;
const FX_SWEEP_MS = 620, FX_RIPPLE_MS = 560;
class DitherFx {
  constructor(host, { cell = 2, strength = 0.55, color = null } = {}) {
    this.host = host; this.cell = cell; this.strength = strength; this.colorFn = color;
    this.enter = -1; this.presses = []; this.raf = 0;
    const c = this.canvas = document.createElement('canvas');
    c.className = 'dither-fx';
    c.setAttribute('aria-hidden', 'true');
    host.prepend(c);
    const go = () => { if (!this.raf) this.raf = requestAnimationFrame(t => this.frame(t)); };
    host.addEventListener('pointerenter', () => { if (state.reducedMotion) return; this.enter = performance.now(); go(); });
    host.addEventListener('focus', () => { if (state.reducedMotion || !host.matches(':focus-visible')) return; this.enter = performance.now(); go(); });
    host.addEventListener('pointerdown', e => {
      if (state.reducedMotion) return;
      const r = host.getBoundingClientRect();
      this.presses.push({ x: e.clientX - r.left, y: e.clientY - r.top, start: performance.now() });
      go();
    });
    host.addEventListener('keydown', e => {
      if (state.reducedMotion || (e.key !== 'Enter' && e.key !== ' ')) return;
      this.presses.push({ x: host.clientWidth / 2, y: host.clientHeight / 2, start: performance.now() });
      go();
    });
  }
  frame(now) {
    this.raf = 0;
    const step = this.cell, cols = Math.max(1, Math.ceil(this.host.clientWidth / step)), rows = Math.max(1, Math.ceil(this.host.clientHeight / step));
    const c = this.canvas;
    if (c.width !== cols || c.height !== rows) {
      c.width = cols; c.height = rows; c.style.width = `${cols * step}px`; c.style.height = `${rows * step}px`; this.img = null;
    }
    const ctx = c.getContext('2d');
    if (!this.img) { this.img = ctx.createImageData(cols, rows); this.px = new Uint32Array(this.img.data.buffer); }
    const px = this.px; px.fill(0);
    const ink = packRgba((this.colorFn ? this.colorFn() : PALETTES[state.palette].rgb).map(v => v / 255));
    const m = getThresholdMap(state.matrix === 'blue-noise' ? 'bayer4' : state.matrix);
    const lit = (x, y, tone) => { if (tone > m.thresholds[(y % m.size) * m.size + (x % m.size)]) px[y * cols + x] = ink; };
    const amount = this.strength;
    let active = false;
    if (this.enter >= 0) {
      const t = (now - this.enter) / FX_SWEEP_MS;
      if (t >= 1) this.enter = -1;
      else {
        active = true;
        const width = Math.max(6, cols * 0.18);
        const front = -width + t * (cols + rows + width * 2);
        const fade = Math.sin(Math.PI * t);
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
          const d = Math.abs(x + y * 0.6 - front) / width;
          if (d < 1) lit(x, y, (1 - d * d) * amount * fade);
        }
      }
    }
    this.presses = this.presses.filter(p => now - p.start < FX_RIPPLE_MS);
    for (const p of this.presses) {
      active = true;
      const t = (now - p.start) / FX_RIPPLE_MS, cx = p.x / step, cy = p.y / step;
      const far = Math.hypot(Math.max(cx, cols - cx), Math.max(cy, rows - cy));
      const radius = far * easeOut(t), band = 2 + 4 * (1 - t), peak = amount * (1 - t);
      const x0 = Math.max(0, Math.floor(cx - radius - band)), x1 = Math.min(cols - 1, Math.ceil(cx + radius + band));
      const y0 = Math.max(0, Math.floor(cy - radius - band)), y1 = Math.min(rows - 1, Math.ceil(cy + radius + band));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const d = Math.abs(Math.hypot(x - cx, y - cy) - radius) / band;
        if (d < 1) lit(x, y, (1 - d) * peak);
      }
    }
    ctx.putImageData(this.img, 0, 0);
    if (active) this.raf = requestAnimationFrame(t => this.frame(t));
  }
}
function mountFx(root, selector, opts) {
  root.querySelectorAll(selector).forEach(el => { if (!el._fx) el._fx = new DitherFx(el, opts); });
}

// ---- dither-slider.tsx: Bayer ramp cell by cell — sparse far from the thumb, solid
// for two cells, then a one-cell gap. Hover/drag fades in a longer, denser ramp.
const SLD_REST = { floor: 2 / 16, length: 30 }, SLD_HOT = { floor: 5 / 16, length: 60 };
function sliderRampPath(end, cols, rows, ramp, matrix) {
  const { size, thresholds } = getThresholdMap(matrix);
  const levelAt = d => d < 2 ? 1 : Math.max(ramp.floor, 1 - ((d - 2 + 0.5) / ramp.length) * (1 - ramp.floor));
  return cellsPath(Math.min(cols, Math.max(0, end)), rows, (x, y) => {
    const corner = x === 0 && (y === 0 || y === rows - 1);
    return !corner && levelAt(end - 1 - x) > thresholds[(y % size) * size + (x % size)];
  });
}
const notchPath = (w, h, n) => `M${n} 0H${w - n}V${n}H${w}V${h - n}H${w - n}V${h}H${n}V${h - n}H0V${n}H${n}Z`;

const SLIDERS = [];
function mountDitherSlider(el, { get, set, muted = () => false }) {
  if (el._sliderMounted) return el._sliderMounted;
  el.classList.add('dsl');
  el.setAttribute('role', 'slider');
  el.setAttribute('tabindex', '0');
  el.setAttribute('aria-valuemin', '0');
  el.setAttribute('aria-valuemax', '100');
  el.innerHTML = `
    <span class="dsl-track"></span>
    <svg class="dsl-fill dsl-rest" aria-hidden="true" shape-rendering="crispEdges"><path/></svg>
    <svg class="dsl-fill dsl-hot" aria-hidden="true" shape-rendering="crispEdges"><path/></svg>
    <span class="dsl-thumb"><svg aria-hidden="true" shape-rendering="crispEdges"><path class="t-body"/><path class="t-shade"/><path class="t-grip"/></svg></span>`;
  const s = { el, get, set, muted };
  const fromX = x => {
    const r = el.getBoundingClientRect(), tw = s.tw || 14;
    return clamp01((x - r.left - tw / 2) / Math.max(1, r.width - tw));
  };
  el.addEventListener('pointerdown', e => {
    el.setPointerCapture(e.pointerId);
    el.dataset.dragging = '';
    set(fromX(e.clientX)); paintSliders();
    const move = ev => { set(fromX(ev.clientX)); paintSliders(); };
    const up = () => {
      delete el.dataset.dragging;
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      syncUI();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  });
  el.addEventListener('keydown', e => {
    const d = { ArrowRight: 0.01, ArrowUp: 0.01, ArrowLeft: -0.01, ArrowDown: -0.01, PageUp: 0.1, PageDown: -0.1 }[e.key];
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); set(e.key === 'Home' ? 0 : 1); syncUI(); return; }
    if (d === undefined) return;
    e.preventDefault(); set(clamp01(get() + d)); syncUI();
  });
  SLIDERS.push(s);
  el._sliderMounted = s;
  return s;
}
function paintSlider(s) {
  const el = s.el, w = el.clientWidth;
  if (!w) return;
  const cell = Math.max(2, state.cell);
  const rows = Math.max(2, Math.round(8 / cell));
  const across = Math.max(3, Math.round(14 / cell)) | 1;
  const tall = Math.max(rows + 4, Math.round(20 / cell));
  const tw = across * cell, th = tall * cell;
  s.tw = tw;
  const ratio = s.muted() ? 0 : clamp01(s.get());
  const centre = tw / 2 + ratio * (w - tw);
  const cols = Math.floor(w / cell);
  const end = Math.round(centre / cell - across / 2) - 1;
  el.style.setProperty('--dsl-h', `${rows * cell}px`);
  el.style.setProperty('--dsl-th', `${th}px`);
  el.querySelectorAll('.dsl-fill').forEach(svg => {
    svg.setAttribute('viewBox', `0 0 ${cols} ${rows}`);
    svg.setAttribute('width', cols * cell);
    svg.setAttribute('height', rows * cell);
  });
  el.querySelector('.dsl-rest path').setAttribute('d', sliderRampPath(end, cols, rows, SLD_REST, state.matrix));
  el.querySelector('.dsl-hot path').setAttribute('d', sliderRampPath(end, cols, rows, SLD_HOT, state.matrix));
  const thumb = el.querySelector('.dsl-thumb');
  thumb.style.width = `${tw}px`; thumb.style.height = `${th}px`;
  thumb.style.transform = `translate3d(${(centre - tw / 2).toFixed(1)}px, -50%, 0)`;
  const svg = thumb.querySelector('svg');
  svg.setAttribute('viewBox', `0 0 ${across} ${tall}`);
  svg.setAttribute('width', tw); svg.setAttribute('height', th);
  svg.querySelector('.t-body').setAttribute('d', notchPath(across, tall, 1));
  const { size, thresholds } = getThresholdMap('bayer4');
  svg.querySelector('.t-shade').setAttribute('d', cellsPath(across, tall, (x, y) => {
    const corner = (x === 0 || x === across - 1) && (y === 0 || y === tall - 1);
    const shade = clamp01((y - tall * 0.45) / (tall * 0.55)) * 0.7;
    return !corner && shade > thresholds[(y % size) * size + (x % size)];
  }));
  const mid = (across - 1) / 2;
  svg.querySelector('.t-grip').setAttribute('d', `M${mid} ${Math.round(tall * 0.3)}h1v${Math.round(tall * 0.4)}h-1z`);
  el.classList.toggle('is-muted', s.muted());
  el.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
}
function paintSliders() {
  for (let i = SLIDERS.length - 1; i >= 0; i--) {
    if (!SLIDERS[i].el.isConnected) SLIDERS.splice(i, 1);
  }
  SLIDERS.forEach(paintSlider);
  paintLevelLabels();
}

/** Step an element's dither mask through Bayer levels: a dithered dissolve. */
function ditherDissolve(el, show, { ms = 320, cell = 2, max = 1 } = {}) {
  cancelAnimationFrame(el._dissolve || 0);
  const from = Number(el.dataset.level ?? (show ? 0 : max));
  const to = show ? max : 0;
  const start = performance.now();
  const stepFn = now => {
    const t = state.reducedMotion ? 1 : clamp01((now - start) / ms);
    const lv = from + (to - from) * easeOut(t);
    el.dataset.level = lv;
    const k = Math.round(lv * 16);
    if (k >= 16) clearMask(el);
    else applyTile(el, ditherMask(k / 16), cell);
    el.style.visibility = k === 0 ? 'hidden' : 'visible';
    if (t < 1) el._dissolve = requestAnimationFrame(stepFn);
  };
  el._dissolve = requestAnimationFrame(stepFn);
}
