/**
 * =========================================================================
 * 7C. DESKTOP WIDGET SUITE (ARCHITECTURAL STACKED CLOCK, VERTICAL DITHER SPINE & COMPLICATIONS)
 * =========================================================================
 */

const WD_DIAL_MODES = ['cpu', 'gpu', 'power'];

function buildChronographSvg() {
  const ticks = [];
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMaj = i % 5 === 0;
    const rOut = 77;
    const rIn = isMaj ? 70 : 73.5;
    const x1 = (85 + rIn * Math.cos(a)).toFixed(1);
    const y1 = (85 + rIn * Math.sin(a)).toFixed(1);
    const x2 = (85 + rOut * Math.cos(a)).toFixed(1);
    const y2 = (85 + rOut * Math.sin(a)).toFixed(1);
    ticks.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-opacity="${isMaj ? 0.55 : 0.22}" stroke-width="${isMaj ? 1.4 : 0.9}" />`);
  }
  const rSub = 16;
  const circ = (2 * Math.PI * rSub).toFixed(2);
  return `
    <svg class="wd-dial-svg" viewBox="0 0 170 170" aria-hidden="true">
      <g>${ticks.join('')}</g>
      <!-- Subtle dotted orbital track -->
      <circle cx="85" cy="85" r="64" fill="none" stroke="currentColor" stroke-opacity="0.10" stroke-width="1" stroke-dasharray="1.5 3.5" />
      <!-- Left Subdial: RAM -->
      <circle cx="42" cy="85" r="${rSub}" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.08)" stroke-width="2" />
      <circle cx="42" cy="85" r="${rSub}" fill="none" stroke="var(--dither-accent)" stroke-width="2.2" stroke-linecap="round"
        stroke-dasharray="${circ}" stroke-dashoffset="${circ}" transform="rotate(-90 42 85)" data-sub-arc="ram" />
      <!-- Right Subdial: DISK -->
      <circle cx="128" cy="85" r="${rSub}" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.08)" stroke-width="2" />
      <circle cx="128" cy="85" r="${rSub}" fill="none" stroke="var(--dither-accent)" stroke-opacity="0.82" stroke-width="2.2" stroke-linecap="round"
        stroke-dasharray="${circ}" stroke-dashoffset="${circ}" transform="rotate(-90 128 85)" data-sub-arc="disk" />
      <!-- Bottom Subdial: TEMP -->
      <circle cx="85" cy="129" r="${rSub}" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.08)" stroke-width="2" />
      <circle cx="85" cy="129" r="${rSub}" fill="none" stroke="#e09a78" stroke-opacity="0.85" stroke-width="2.2" stroke-linecap="round"
        stroke-dasharray="${circ}" stroke-dashoffset="${circ}" transform="rotate(-90 85 129)" data-sub-arc="temp" />
    </svg>
  `;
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

    <!-- Top-Right Twin Complication Cards (Calendar + Telemetry Chronograph) -->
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

      <div class="wd-sq-card wd-dial-sq fx" data-wd-dial title="Click to cycle primary metric (CPU / GPU / Power)">
        ${buildChronographSvg()}
        <div class="wd-dial-center-readout">
          <span class="wd-dial-lbl" data-dial-lbl>CPU</span>
          <span class="wd-dial-pct" data-dial-val>24%</span>
        </div>
        <div class="wd-subdial left">
          <b data-sub-val="ram">55%</b>
          <span>RAM</span>
        </div>
        <div class="wd-subdial right">
          <b data-sub-val="disk">87%</b>
          <span>DISK</span>
        </div>
        <div class="wd-subdial bot">
          <b data-sub-val="temp">48°</b>
          <span>TEMP</span>
        </div>
        <div class="wd-dial-hands" aria-hidden="true">
          <span class="wd-dhand hour" data-hand="h"></span>
          <span class="wd-dhand min" data-hand="m"></span>
          <span class="wd-dhand sec" data-hand="s"></span>
          <span class="wd-dhand-cap"></span>
        </div>
      </div>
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
  const secVal = state.timeMode === 'live' ? new Date().getSeconds() : 28;
  const hDeg = ((Number(hh) % 12) + Number(mm) / 60) * 30;
  const mDeg = (Number(mm) + secVal / 60) * 6;
  const sDeg = secVal * 6;

  // Monumental Stacked DitherNumber Clock
  document.querySelectorAll('[data-wd-hh]').forEach(el => renderHtmlDitherClock(el, hh, { scale: 1.45, heightPx: 62 }));
  document.querySelectorAll('[data-wd-mm]').forEach(el => renderHtmlDitherClock(el, mm, { scale: 1.45, heightPx: 62 }));

  // Compact Month Calendar selection
  const wds = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(w => `<span class="wd-cal-wd">${w}</span>`).join('');
  document.querySelectorAll('[data-wd-cal-grid]').forEach(g => {
    g.innerHTML = wds + buildCompactMonthCells();
  });

  // Chronograph Hands + Orbital Subdials
  document.querySelectorAll('[data-hand="h"]').forEach(el => { el.style.transform = `rotate(${hDeg.toFixed(1)}deg)`; });
  document.querySelectorAll('[data-hand="m"]').forEach(el => { el.style.transform = `rotate(${mDeg.toFixed(1)}deg)`; });
  document.querySelectorAll('[data-hand="s"]').forEach(el => { el.style.transform = `rotate(${sDeg.toFixed(1)}deg)`; });

  const dialMode = state.widgets.dialMode || 'cpu';
  const pwrPctMap = { quiet: 42, balanced: 78, perf: 100 };
  const dialMap = {
    cpu:   { lbl: 'CPU', val: `${state.widgets.cpu}%` },
    gpu:   { lbl: 'GPU', val: `${state.widgets.gpu}%` },
    power: { lbl: 'PWR', val: `${pwrPctMap[state.sb.powerProfile]}%` }
  };
  const dInfo = dialMap[dialMode] || dialMap.cpu;
  document.querySelectorAll('[data-dial-lbl]').forEach(el => { el.textContent = dInfo.lbl; });
  document.querySelectorAll('[data-dial-val]').forEach(el => { el.textContent = dInfo.val; });

  const ramPct = state.widgets.ram;
  const diskPct = state.widgets.disk;
  const tempVal = 40 + Math.round(state.widgets.cpu * 0.35);
  const circ = 2 * Math.PI * 16;
  const setArc = (key, pct) => {
    const off = (circ * (1 - clamp01(pct / 100))).toFixed(2);
    document.querySelectorAll(`[data-sub-arc="${key}"]`).forEach(el => {
      el.setAttribute('stroke-dashoffset', off);
    });
  };
  setArc('ram', ramPct);
  setArc('disk', diskPct);
  setArc('temp', ((tempVal - 25) / 65) * 100);
  document.querySelectorAll('[data-sub-val="ram"]').forEach(el => { el.textContent = `${ramPct}%`; });
  document.querySelectorAll('[data-sub-val="disk"]').forEach(el => { el.textContent = `${diskPct}%`; });
  document.querySelectorAll('[data-sub-val="temp"]').forEach(el => { el.textContent = `${tempVal}°`; });

  // Media Dither Progress Bar
  document.querySelectorAll('[data-wd-media-prog]').forEach(el => {
    el.style.width = `${Math.round(track.prog * 100)}%`;
    applyTile(el, ditherMask(0.85, state.matrix), 1);
  });

  renderVerticalDitherSpine(performance.now() * 0.001);
}
