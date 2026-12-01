/**
 * =========================================================================
 * 6. RIGHT-EDGE QUICK SETTINGS SIDEBAR
 * =========================================================================
 */
function buildSidebarMarkup(key) {
  const tile = (k, ico, label, cls = '') => `
    <button class="qs-tile ${cls}" data-qs="${k}" aria-pressed="false">
      <span class="qs-w qs-w1"></span><span class="qs-w qs-w2"></span>
      <span class="qs-ico px-slot" data-px="${ico}" data-size="14"></span>
      <span class="qs-text"><span class="qs-label">${label}</span><span class="qs-sub" data-qs-sub="${k}"></span></span>
    </button>`;
  const slider = (k, ico, title) => `
    <div class="sb-slider-row">
      <button class="sb-slider-ico" data-mute="${k}" title="${title}"><span class="px-slot" data-px="${ico}" data-size="12" data-ico="${k}"></span></button>
      <div data-slider="${k}" aria-label="${title}"></div>
      <span class="sb-val" data-val="${k}"></span>
    </div>`;
  return `
    <span class="sb-bezel-glow" aria-hidden="true"></span>

    <div class="sb-head sb-row" data-stagger="0">
      <canvas class="sb-avatar pixel-crisp" id="sb-avatar-${key}" width="28" height="28" style="width:28px;height:28px"></canvas>
      <div class="sb-head-text">
        <b>mvk</b>
        <span>polaris · up 1h 33m</span>
      </div>
      <button class="sb-icon-btn fx" data-act="Session locked" title="Lock"><span class="px-slot" data-px="lock" data-size="12"></span></button>
      <button class="sb-icon-btn fx" data-act="Power menu" title="Power"><span class="px-slot" data-px="power" data-size="12"></span></button>
    </div>

    <div class="qs-grid sb-row" data-stagger="1">
      ${tile('net', 'wifi', 'Wi-Fi')}
      ${tile('bt', 'bluetooth', 'Bluetooth')}
    </div>

    <div class="sb-hero sb-row" data-stagger="2">
      <div class="sb-wp wp-layer wp-polaris"></div>
      <div class="sb-wp wp-layer wp-clouds"></div>
      <div class="sb-wp wp-layer wp-void"></div>
      <div class="gl-host" id="sb-gl-${key}"></div>
      <div class="sb-hero-fade"></div>
      <div class="sb-hero-top">
        <span class="sb-hero-loc">BUCHAREST · RO</span>
        <div class="wp-picks">
          <button class="wp-pick" data-wp="polaris" title="Polaris"></button>
          <button class="wp-pick" data-wp="clouds" title="Clouds"></button>
          <button class="wp-pick" data-wp="void" title="Void"></button>
        </div>
      </div>
      <div class="sb-hero-foot">
        <div class="dither-clock size-hero sb-hero-temp"></div>
        <div class="sb-hero-cond">
          <b><span class="px-slot bar-weather-ico" data-px="moon" data-size="12"></span><span class="exp-season-title">Clear Night</span></b>
          <span>feels <span class="exp-feels">-4°C</span> · <span class="exp-wind">6 km/h</span></span>
        </div>
      </div>
    </div>

    <div class="qs-grid sb-row" data-stagger="3">
      ${tile('nightLight', 'moon', 'Night Light', 'small')}
      ${tile('quiet', 'bell', 'Focus', 'small')}
      ${tile('keepAwake', 'coffee', 'Keep Awake', 'small')}
      ${tile('gameMode', 'gamepad', 'Game Mode', 'small')}
    </div>

    <div class="sb-sliders sb-row" data-stagger="4">
      ${slider('vol', 'volume', 'Output volume')}
      ${slider('mic', 'mic', 'Microphone')}
      ${slider('sun', 'sun', 'Brightness')}
    </div>

    <div class="sb-foot sb-row" data-stagger="5">
      <div class="pp-seg" role="radiogroup" aria-label="Power profile">
        <span class="pp-ind"><i></i></span>
        <button class="pp-opt" data-pwr="quiet" role="radio">Saver</button>
        <button class="pp-opt" data-pwr="balanced" role="radio">Balanced</button>
        <button class="pp-opt" data-pwr="perf" role="radio">Perf</button>
      </div>
      <button class="sb-rec fx" title="Screen recording">
        <span class="sb-rec-fill"></span>
        <span class="sb-rec-led"></span>
        <span class="sb-rec-label">00:00</span>
      </button>
    </div>
  `;
}

/**
 * The slab springs in from the bezel (your Silky/Snappy/Bouncy presets). Each row
 * dissolves in through the 17 Bayer levels instead of fading, staggered by row,
 * and the leading edge smears into a dither ramp proportional to speed.
 */
function createEdgeSidebarSpring({ shellEl, bodyEl, scrimEl, buttonEl, trayBtnEl, onOpen }) {
  let open = false, target = 0, pos = 0, vel = 0, rafId = null, lastTs = 0;
  const travel = () => shellEl.offsetWidth - 28 + 24;
  const rows = () => bodyEl.querySelectorAll('.sb-row');
  const smear = shellEl.querySelector('.sb-smear');
  const shadow = shellEl.querySelector('.sb-shadow');

  function apply(p, v) {
    shellEl.style.visibility = p > 0.002 ? 'visible' : 'hidden';
    shellEl.style.transform = `translate3d(${((1 - p) * travel()).toFixed(2)}px, 0, 0)`;
    shadow.style.opacity = clamp01(p).toFixed(3);
    const sm = Math.min(30, Math.abs(v) * 14);
    smear.style.width = `${Math.round(sm / 2) * 2}px`;
    if (sm > 1) applyTile(smear, ditherRamp({ edge: 'right', length: 16, from: 1, to: 0 }), 2);
    rows().forEach(el => {
      const st = Number(el.dataset.stagger || 0);
      const span = 0.42;
      const local = open
        ? clamp01((p - 0.22 - st * 0.07) / span)
        : clamp01((p - 0.35) / 0.5);
      const k = Math.round(local * 16);
      if (el._k !== k) {
        el._k = k;
        if (k >= 16) clearMask(el);
        else applyTile(el, ditherMask(k / 16, 'bayer4'), 2);
      }
      el.style.transform = `translate3d(${((1 - easeOut(local)) * 12).toFixed(2)}px, 0, 0)`;
    });
  }

  function step(now) {
    const dt = Math.min(0.028, (now - lastTs) / 1000 || 0.016);
    lastTs = now;
    const cfg = SPRING_PRESETS[state.springPreset][target === 1 ? 'openW' : 'closeW'];
    vel += ((-cfg.k * (pos - target) - cfg.d * vel) / cfg.m) * dt;
    pos += vel * dt;
    if (target === 0 && pos < 0) { pos = 0; vel = 0; }
    apply(pos, vel);
    if (Math.abs(pos - target) < 0.001 && Math.abs(vel) < 0.004) {
      pos = target; vel = 0; apply(pos, 0); rafId = null;
      if (target === 0) shellEl.classList.remove('is-open');
    } else rafId = requestAnimationFrame(step);
  }

  function setOpen(next) {
    open = next; target = open ? 1 : 0;
    if (open) { onOpen?.(); shellEl.classList.add('is-open'); requestAnimationFrame(paintSliders); }
    scrimEl.classList.toggle('active', open);
    trayBtnEl?.classList.toggle('active', open);
    const span = buttonEl?.querySelector('span:last-child');
    if (span) span.textContent = open ? 'Close Sidebar' : 'Spring Sidebar';
    if (state.reducedMotion) {
      pos = target; vel = 0; apply(pos, 0);
      if (!open) shellEl.classList.remove('is-open');
      return;
    }
    if (!rafId) { lastTs = performance.now(); rafId = requestAnimationFrame(step); }
  }

  apply(0, 0);
  return { toggle: () => setOpen(!open), setOpen, isOpen: () => open };
}

const QS_TILES = {
  net:        () => [state.sb.netMode !== 'off', state.sb.netMode === 'off' ? 'Off' : 'Polaris_5G · 63%'],
  bt:         () => [state.sb.btOn, state.sb.btOn ? 'Studio Buds · 90%' : 'Off'],
  nightLight: () => [state.sb.nightLight, state.sb.nightLight ? 'Warm · 3400K' : 'Off'],
  quiet:      () => [state.toggles.quiet, state.toggles.quiet ? 'Until 18:00' : 'Off'],
  keepAwake:  () => [state.sb.keepAwake, state.sb.keepAwake ? 'Active' : 'Off'],
  gameMode:   () => [state.sb.gameMode, state.sb.gameMode ? 'Boost' : 'Off']
};

function paintLevelLabels() {
  const vals = {
    vol: state.outMuted ? 'mute' : `${Math.round(state.volLevel * 100)}`,
    mic: state.micMuted ? 'mute' : `${Math.round(state.micLevel * 100)}`,
    sun: `${Math.round(state.sunLevel * 100)}`
  };
  document.querySelectorAll('[data-val]').forEach(el => { el.textContent = vals[el.dataset.val]; });
  renderScallopDial('scallop-vol', state.outMuted ? 0.04 : state.volLevel);
  renderScallopDial('scallop-sun', state.sunLevel);
}

function syncSidebar() {
  const ditherFloor = ditherRamp({ edge: 'bottom', length: 5, from: 0.75, to: 0 });
  document.querySelectorAll('.qs-w1').forEach(el => applyTile(el, ditherMask(1 / 16), 2));
  document.querySelectorAll('.qs-w2').forEach(el => applyTile(el, ditherFloor, 2));
  document.querySelectorAll('.pp-ind i').forEach(el => applyTile(el, ditherRamp({ edge: 'bottom', length: 14, from: 0.6, to: 0.125 }), 2));
  document.querySelectorAll('.sb-rec-fill').forEach(el => applyTile(el, ditherRamp({ edge: 'left', length: 40, from: 0.7, to: 0.0625 }), 2));
  document.querySelectorAll('.sb-bezel-glow').forEach(el => applyTile(el, ditherRamp({ edge: 'right', length: 6, from: 0.4, to: 0 }), 2));
  document.querySelectorAll('.ln-bezel-line').forEach(el => applyTile(el, ditherRamp({ edge: 'top', length: 2, from: 0.9, to: 0.1, matrix: state.matrix }), Math.max(2, state.cell)));
  document.querySelectorAll('.ln-app-floor').forEach(el => applyTile(el, ditherRamp({ edge: 'bottom', length: 6, from: 0.85, to: 0, matrix: state.matrix }), Math.max(2, state.cell)));
  document.querySelectorAll('.sb-hero-fade').forEach(el => applyTile(el, ditherRamp({ edge: 'bottom', length: 48, from: 1, to: 0 }), 2));

  Object.entries(QS_TILES).forEach(([k, fn]) => {
    const [on, sub] = fn();
    document.querySelectorAll(`[data-qs="${k}"]`).forEach(t => { t.classList.toggle('on', !!on); t.setAttribute('aria-pressed', String(!!on)); });
    document.querySelectorAll(`[data-qs-sub="${k}"]`).forEach(el => { el.textContent = sub; });
  });
  document.querySelectorAll('[data-qs="net"] .qs-ico').forEach(slot => { slot.innerHTML = buildPixelSvg(state.sb.netMode === 'lan' ? 'netTree' : 'wifi', 14); });
  document.querySelectorAll('[data-qs-sub="net"]').forEach(el => {
    el.textContent = { lan: 'enp2s0 · 1 GbE', wifi: 'Polaris_5G · 63%', off: 'Off' }[state.sb.netMode];
  });
  document.querySelectorAll('[data-qs="net"] .qs-label').forEach(el => { el.textContent = state.sb.netMode === 'lan' ? 'Ethernet' : 'Wi-Fi'; });

  document.querySelectorAll('[data-mute="vol"]').forEach(b => b.classList.toggle('muted', state.outMuted));
  document.querySelectorAll('[data-mute="mic"]').forEach(b => b.classList.toggle('muted', state.micMuted));
  document.querySelectorAll('[data-ico="mic"]').forEach(s => { s.innerHTML = buildPixelSvg(state.micMuted ? 'micOff' : 'mic', 12); });

  document.querySelectorAll('.wp-pick').forEach(b => b.classList.toggle('active', b.dataset.wp === state.wp));
  document.querySelectorAll('.pp-seg').forEach(seg => {
    const idx = ['quiet', 'balanced', 'perf'].indexOf(state.sb.powerProfile);
    seg.querySelector('.pp-ind').style.transform = `translateX(${idx * 100}%)`;
    seg.querySelectorAll('.pp-opt').forEach(b => {
      const on = b.dataset.pwr === state.sb.powerProfile;
      b.classList.toggle('active', on); b.setAttribute('aria-checked', String(on));
    });
  });
  document.querySelectorAll('.sb-rec').forEach(b => b.classList.toggle('is-rec', state.recRunning));
  const rec = recString();
  document.querySelectorAll('.sb-rec-label').forEach(el => { el.textContent = state.recRunning ? rec : 'Record'; });

  const season = SEASONS[state.seasonIdx];
  document.querySelectorAll('.sb-hero-temp').forEach(el => renderHtmlDitherClock(el, season.temp, { scale: 1.35, heightPx: 42 }));

  // Night light: a dithered warm layer that dissolves in through Bayer levels
  document.querySelectorAll('.stage-night-light').forEach(el => {
    const dots = el.querySelector('.nl-dots');
    if (dots) applyTile(dots, ditherMask(2 / 16), 2);
    if (el._on === undefined && !state.sb.nightLight) { el._on = false; el.dataset.level = 0; }
    if (el._on !== state.sb.nightLight) { el._on = state.sb.nightLight; ditherDissolve(el, state.sb.nightLight, { ms: 420, cell: 3 }); }
  });
  paintSliders();
}

function recString() {
  return `${String(Math.floor(state.recSeconds / 60)).padStart(2, '0')}:${String(state.recSeconds % 60).padStart(2, '0')}`;
}

function showStageToast(stageKey, msg, iconSrc = null) {
  const el = document.getElementById(`toast-${stageKey}`);
  if (!el) return;
  el.innerHTML = '';
  if (iconSrc) {
    const img = document.createElement('img');
    img.src = iconSrc;
    img.alt = '';
    img.style.cssText = 'width:15px;height:15px;image-rendering:pixelated;flex-shrink:0;';
    el.appendChild(img);
  }
  const span = document.createElement('span');
  span.textContent = msg;
  el.appendChild(span);
  el.classList.add('show');
  clearTimeout(el._tid);
  el._tid = setTimeout(() => el.classList.remove('show'), 2100);
}
