/**
 * =========================================================================
 * 7C. DESKTOP WIDGET SUITE (ARCHITECTURAL STACKED CLOCK, VERTICAL DITHER SPINE & COMPLICATIONS)
 * =========================================================================
 */

const WD_DIAL_MODES = ['cpu', 'gpu', 'power'];

/** One telemetry meter row: label · dithered track · value */
function buildMeterRow(key, label) {
  return `
      <div class="wd-meter">
        <span class="wd-meter-k">${label}</span>
        <span class="wd-meter-t"><i class="wd-meter-bg"></i><i class="wd-meter-f" data-fill="${key}"></i></span>
        <span class="wd-meter-v" data-val="${key}">--</span>
      </div>`;
}

/** Structured telemetry card: mono header, digital hero readout, dithered level meters. */
function buildTelemetryCard() {
  return `
      <div class="wd-sq-card wd-tele-sq fx" data-wd-dial title="Click to cycle primary metric (CPU / GPU / Power)">
        <div class="wd-tele-head">
          <span class="wd-tele-tag">TELEMETRY</span>
          <span class="wd-tele-live" aria-hidden="true"></span>
        </div>
        <div class="wd-tele-hero">
          <span class="wd-tele-mode" data-dial-lbl>CPU</span>
          <div class="dither-clock wd-tele-val" data-dial-val></div>
        </div>
        <div class="wd-tele-rows">
          ${buildMeterRow('ram', 'RAM')}
          ${buildMeterRow('disk', 'DISK')}
          ${buildMeterRow('temp', 'TEMP')}
        </div>
        <div class="wd-tele-foot"><span>PROFILE</span><b data-tele-profile>balanced</b></div>
      </div>`;
}

function buildCompactMonthCells() {
  const cells = [];
  // Dec 2026 starts on Tuesday -> leading Mon Nov 30, 31 days in Dec, trailing Jan 1..3
  const list = [{ d: 30, dim: true }];
  for (let d = 1; d <= 31; d++) list.push({ d, dim: false });
  list.push({ d: 1, dim: true }, { d: 2, dim: true }, { d: 3, dim: true });
  return list.map(({ d, dim }) => {
    const isSel = !dim && d === state.calSelectedDay;
    if (dim) return `<span class="wd-cal-d is-dim">${d}</span>`;
    return `<button class="wd-cal-d${isSel ? ' is-today' : ''}" data-wd-cal-day="${d}">${d}</button>`;
  }).join('');
}

function buildWidgetsMarkup(stageKey) {
  const season = SEASONS[state.seasonIdx];
  const track = TRACKS[state.trackIdx];
  const wds = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(w => `<span class="wd-cal-wd">${w}</span>`).join('');

  return `
    <!-- Left-Edge Vertical Bayer-Dithered Audio Waveform Spine -->
    <canvas class="wd-spine-canvas pixel-crisp" id="wd-spine-${stageKey}" width="34" height="640" aria-hidden="true"></canvas>

    <!-- Top-Left: Monumental Stacked DitherNumber Clock + Weather + Sleek Now-Playing Card -->
    <div class="wd-left-col">
      <div class="wd-monumental" data-wd-clock title="Click to toggle time preset (11:36 / 22:19 / Live)">
        <div class="wd-mon-row"><div class="dither-clock wd-mon-hh" data-wd-hh></div></div>
        <div class="wd-mon-row"><div class="dither-clock wd-mon-mm" data-wd-mm></div></div>
        <span class="wd-mon-date">TUESDAY · 01 DECEMBER</span>
      </div>

      <button class="wd-weather-line fx" data-wd-weather title="Click to cycle weather scene">
        <span class="px-slot bar-weather-ico accent-color" data-px="${season.ico}" data-size="11"></span>
        <span class="bar-temp-text">${season.temp}C</span>
        <span class="opacity-40">·</span>
        <span class="exp-season-title">${season.label}</span>
        <span class="opacity-40">·</span>
        <span class="exp-hum">${season.hum}</span>
      </button>

      <div class="wd-now-pill">
        <div class="wd-now-top">
          <div class="wd-now-art">
            <div class="gl-host" id="wd-now-gl-${stageKey}"></div>
          </div>
          <div class="wd-now-meta">
            <span class="wd-now-title exp-track-title">${track.title}</span>
            <span class="wd-now-artist exp-track-artist">${track.artist}</span>
          </div>
          <div class="wd-now-ctrls">
            <button class="media-btn fx" data-deck-media="prev" title="Previous"><span class="px-slot" data-px="prev" data-size="9"></span></button>
            <button class="media-btn play fx" data-deck-media="play" title="Play / Pause"><span class="px-slot exp-play-ico" data-px="${state.mediaPlaying ? 'pause' : 'play'}" data-size="9"></span></button>
            <button class="media-btn fx" data-deck-media="next" title="Next"><span class="px-slot" data-px="next" data-size="9"></span></button>
          </div>
        </div>
        <div class="wd-now-bar">
          <span class="wd-now-bar-fill" data-wd-media-prog style="width:${Math.round(track.prog * 100)}%"></span>
        </div>
      </div>
    </div>

    <!-- Top-Right Twin Complication Cards (Calendar + Telemetry Readout) -->
    <div class="wd-right-pair">
      <div class="wd-sq-card wd-cal-sq">
        <div class="wd-cal-top">
          <span class="wd-cal-month">December</span>
          <span class="wd-cal-year">2026</span>
        </div>
        <div class="wd-cal-matrix" data-wd-cal-grid>
          ${wds}
          ${buildCompactMonthCells()}
        </div>
      </div>

      ${buildTelemetryCard()}
    </div>
  `;
}

let _lastSpineDraw = 0;
/** Draw ordered Bayer-dithered vertical audio waveform spine along the monitor edge. */
function renderVerticalDitherSpine(nowSec = 0) {
  if (state.widgets.mode === 'off') return;
  const pal = PALETTES[state.palette];
  const cell = Math.max(2, state.cell);
  const playing = state.mediaPlaying && !state.reducedMotion;
  const phase = playing ? nowSec * 2.4 : 1.1;

  ['v1', 'v2'].forEach(k => {
    const c = document.getElementById(`wd-spine-${k}`);
    if (!c) return;
    const h = c.clientHeight || 640;
    if (c.height !== h) c.height = h;
    const w = c.width;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    const midX = w * 0.44;
    for (let y = 0; y < h; y += cell) {
      const ny = y / h;
      const env = Math.sin(ny * Math.PI);
      const wave =
        Math.sin(ny * 26 - phase) * 0.45 +
        Math.sin(ny * 58 + phase * 1.45) * 0.30 +
        Math.cos(ny * 105 - phase * 0.85) * 0.25;
      const burst = (playing ? 1.0 : 0.38) * (0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(ny * 7.0 - phase * 0.4), 2));
      const amp = Math.abs(wave) * env * burst * (w * 0.42);
      const span = Math.max(cell, amp);

      for (let x = Math.max(0, Math.floor((midX - span) / cell) * cell); x <= Math.min(w - cell, midX + span); x += cell) {
        const dist = Math.abs(x + cell * 0.5 - midX) / Math.max(1, span);
        const lum = clamp01((1.0 - dist * 0.88) * (0.35 + 0.65 * env));
        if (lum > getThreshold((x / cell) | 0, (y / cell) | 0, state.matrix)) {
          const isAccent = ((y / cell) | 0) % 3 === 0 || dist < 0.32;
          const col = isAccent ? pal.colA : pal.colB;
          ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(0.32 + 0.68 * env).toFixed(2)})`;
          ctx.fillRect(x, y, cell, cell);
        }
      }
    }
  });
}

function tickWidgetSpines(nowSec) {
  if (!state.mediaPlaying || state.reducedMotion) return;
  if (nowSec - _lastSpineDraw < 0.045) return; // ~22fps crisp step
  _lastSpineDraw = nowSec;
  renderVerticalDitherSpine(nowSec);
}

/** Update the telemetry card: hero primary metric + RAM / DISK / TEMP dithered meters. */
function syncTelemetryCard() {
  const w = state.widgets;
  const pwrPctMap = { quiet: 42, balanced: 78, perf: 100 };
  const info = {
    cpu:   { lbl: 'CPU', val: w.cpu },
    gpu:   { lbl: 'GPU', val: w.gpu },
    power: { lbl: 'PWR', val: pwrPctMap[state.sb.powerProfile] ?? 78 }
  }[w.dialMode || 'cpu'] || { lbl: 'CPU', val: w.cpu };

  document.querySelectorAll('[data-dial-lbl]').forEach(el => { el.textContent = info.lbl; });
  document.querySelectorAll('[data-dial-val]').forEach(el => {
    renderHtmlDitherClock(el, `${info.val}%`, { scale: 1.0, heightPx: 30 });
  });

  const tempVal = 40 + Math.round(w.cpu * 0.35);
  const rows = {
    ram:  { pct: w.ram / 100,  txt: `${w.ram}%` },
    disk: { pct: w.disk / 100, txt: `${w.disk}%` },
    temp: { pct: (tempVal - 25) / 65, txt: `${tempVal}°` }
  };

  const meterCell = Math.max(1, Math.min(2, state.cell));
  document.querySelectorAll('.wd-meter-bg').forEach(el => applyTile(el, ditherMask(0.16, state.matrix), meterCell));
  Object.keys(rows).forEach(key => {
    const r = rows[key];
    document.querySelectorAll(`.wd-meter-v[data-val="${key}"]`).forEach(el => { el.textContent = r.txt; });
    document.querySelectorAll(`.wd-meter-f[data-fill="${key}"]`).forEach(el => {
      el.style.width = `${Math.round(clamp01(r.pct) * 1000) / 10}%`;
      applyTile(el, ditherMask(0.88, state.matrix), meterCell);
    });
  });

  document.querySelectorAll('[data-tele-profile]').forEach(el => { el.textContent = state.sb.powerProfile; });
}

function syncWidgets() {
  const mode = state.widgets.mode;
  document.querySelectorAll('.desktop-widgets').forEach(w => {
    w.classList.toggle('is-hidden', mode === 'off');
    w.classList.toggle('is-minimal', mode === 'minimal');
  });
  document.querySelectorAll('#ctrl-widgets .ctrl-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.val === mode);
  });
  if (mode === 'off') return;

  const season = SEASONS[state.seasonIdx];
  const track = TRACKS[state.trackIdx];
  const timeStr = typeof getTimeString === 'function' ? getTimeString() : '11:36';
  const [hh, mm] = timeStr.split(':');

  // Monumental Stacked DitherNumber Clock
  document.querySelectorAll('[data-wd-hh]').forEach(el => renderHtmlDitherClock(el, hh, { scale: 1.45, heightPx: 62 }));
  document.querySelectorAll('[data-wd-mm]').forEach(el => renderHtmlDitherClock(el, mm, { scale: 1.45, heightPx: 62 }));

  // Compact Month Calendar selection
  const wds = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(w => `<span class="wd-cal-wd">${w}</span>`).join('');
  document.querySelectorAll('[data-wd-cal-grid]').forEach(g => {
    g.innerHTML = wds + buildCompactMonthCells();
  });

  // Telemetry Card: hero readout + dithered level meters
  syncTelemetryCard();

  // Media Dither Progress Bar
  document.querySelectorAll('[data-wd-media-prog]').forEach(el => {
    el.style.width = `${Math.round(track.prog * 100)}%`;
    applyTile(el, ditherMask(0.85, state.matrix), 1);
  });

  renderVerticalDitherSpine(performance.now() * 0.001);
}

// Gentle metric drift so the telemetry card stays alive
setInterval(() => {
  if (state.widgets.mode === 'off' || state.reducedMotion) return;
  const w = state.widgets;
  const step = (v, amp, lo, hi) => Math.round(Math.min(hi, Math.max(lo, v + (Math.random() - 0.5) * amp)));
  w.cpu = step(w.cpu, 16, 5, 97);
  w.gpu = step(w.gpu, 11, 4, 93);
  w.ram = step(w.ram, 5, 38, 94);
  w.disk = step(w.disk, 1.4, 74, 96);
  syncTelemetryCard();
}, 1900);
