/**
 * =========================================================================
 * 6. RIGHT-EDGE QUICK SETTINGS SIDEBAR (CLASSIC / BENTO / DECK VARIANTS)
 * =========================================================================
 */
const SB_VARIANTS = [
  { id: 'classic', label: 'Classic' },
  { id: 'bento', label: 'Bento' },
  { id: 'deck', label: 'Deck' }
];

function buildSidebarPager() {
  return `
    <div class="sb-pager sb-row" data-stagger="6" role="tablist" aria-label="Sidebar layout">
      ${SB_VARIANTS.map(v => `
        <button class="sb-page-tab fx${state.sb.variant === v.id ? ' active' : ''}" data-sb-var="${v.id}" role="tab" aria-selected="${state.sb.variant === v.id}">
          <span class="sb-page-dot"></span>
          <span>${v.label}</span>
        </button>
      `).join('')}
    </div>
  `;
}

function buildSidebarMarkup(key, variant = state.sb.variant) {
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
  const wpPicks = `
    <div class="wp-picks">
      <button class="wp-pick" data-wp="polaris" title="Polaris"></button>
      <button class="wp-pick" data-wp="clouds" title="Clouds"></button>
      <button class="wp-pick" data-wp="void" title="Void"></button>
    </div>`;

  if (variant === 'bento') {
    const dev = BT_DEVICES[state.sb.btDeviceIdx % BT_DEVICES.length];
    return `
      <span class="sb-bezel-glow" aria-hidden="true"></span>

      <!-- Atmospheric Banner + Overlapping Avatar & Scalloped Actions -->
      <div class="sb-bento-head sb-row" data-stagger="0">
        <div class="sb-bento-banner">
          <div class="sb-wp wp-layer wp-polaris"></div>
          <div class="sb-wp wp-layer wp-clouds"></div>
          <div class="sb-wp wp-layer wp-void"></div>
          <div class="gl-host" id="sb-gl-${key}"></div>
          <div class="sb-bento-banner-fade"></div>
          <div class="sb-bento-banner-top">
            <span class="sb-bento-loc">
              <span class="px-slot bar-weather-ico" data-px="moon" data-size="11"></span>
              <span class="exp-season-title">Clear Night</span>
            </span>
            ${wpPicks}
          </div>
        </div>
        <div class="sb-bento-user">
          <div class="sb-bento-avatar-wrap">
            <canvas class="sb-avatar pixel-crisp" id="sb-avatar-${key}" width="30" height="30" style="width:30px;height:30px;border-radius:999px;"></canvas>
          </div>
          <div class="sb-bento-greet">
            <b>Good Evening, mvk</b>
            <span>polaris · up 1h 33m</span>
          </div>
          <div class="sb-bento-actions">
            <button class="sb-scallop-mini fx" data-act-fn="cycle-palette" title="Cycle Accent"><span class="px-slot" data-px="pen" data-size="11"></span></button>
            <button class="sb-scallop-mini fx" data-act-fn="cycle-season" title="Cycle Weather"><span class="px-slot" data-px="gear" data-size="11"></span></button>
            <button class="sb-scallop-mini fx" data-act="Session locked" title="Lock"><span class="px-slot" data-px="lock" data-size="11"></span></button>
            <button class="sb-scallop-mini fx" data-act="Power menu" title="Power"><span class="px-slot" data-px="power" data-size="11"></span></button>
          </div>
        </div>
      </div>

      <!-- Upper Asymmetric Bento Telemetry Cluster -->
      <div class="sb-bento-top sb-row" data-stagger="1">
        <button class="sb-net-pill fx" data-qs="net" aria-pressed="true" title="Cycle Wi-Fi / Ethernet / Off">
          <span class="sb-net-fill"></span>
          <span class="sb-scallop-badge" data-scallop="10">
            <span class="px-slot sb-net-ico" data-px="wifi" data-size="13"></span>
          </span>
          <div class="dither-clock sb-net-num" data-bento-net></div>
          <span class="sb-net-sub" data-bento-net-lbl>Polaris_5G</span>
        </button>

        <div class="sb-bt-card" data-bento-bt-card>
          <button class="sb-bt-top" data-qs="bt" aria-pressed="true" title="Toggle Bluetooth">
            <span class="sb-scallop-badge" data-scallop="10">
              <span class="px-slot" data-px="bluetooth" data-size="13"></span>
            </span>
            <div class="dither-clock" data-bento-bt></div>
          </button>
          <button class="sb-bt-dev fx" data-cycle-bt title="Switch paired Bluetooth device">
            <span data-bt-dev-name>${dev.name}</span>
            <span class="px-slot" data-px="scale" data-size="10"></span>
          </button>
        </div>

        <div class="sb-micro-col">
          <div class="sb-micro-row">
            <button class="sb-micro-sq fx" data-act="Region captured to ~/Pictures" title="Screenshot"><span class="px-slot" data-px="crop" data-size="13"></span></button>
            <button class="sb-micro-sq fx" data-act="Sampled accent hex" title="Color Picker"><span class="px-slot" data-px="pipette" data-size="13"></span></button>
          </div>
          <button class="qs-tile small" data-qs="nightLight" aria-pressed="false" style="flex:1;height:auto;padding:0 9px;gap:7px;">
            <span class="qs-w qs-w1"></span><span class="qs-w qs-w2"></span>
            <span class="qs-ico px-slot" data-px="moon" data-size="12"></span>
            <span class="qs-text"><span class="qs-label" style="font-size:10.5px;">Night</span><span class="qs-sub" data-qs-sub="nightLight"></span></span>
          </button>
        </div>
      </div>

      <!-- Brightness Expressive Track -->
      <div class="sb-sliders sb-row" data-stagger="2">
        ${slider('sun', 'sun', 'Brightness')}
      </div>

      <!-- Flanking Vertical Fader Rails + Central Power Profile & Toggles -->
      <div class="sb-bento-mid sb-row" data-stagger="3">
        <div class="sb-vrail" data-vrail="mic" title="Drag vertically to adjust Mic gain">
          <span class="sb-vrail-fill"></span>
          <button class="sb-vrail-ico fx" data-mute="mic" data-scallop="8" title="Toggle Mic Mute">
            <span class="px-slot" data-px="mic" data-size="13" data-ico="mic"></span>
          </button>
          <div class="sb-vrail-meta">
            <span class="sb-vrail-lbl">Mic</span>
            <span class="sb-vrail-pct" data-val="mic">92</span>
          </div>
        </div>

        <div class="sb-bento-center">
          <div class="sb-bento-toggles">
            <button class="qs-tile small" data-qs="quiet" aria-pressed="false" style="height:44px;padding:0 10px;gap:8px;">
              <span class="qs-w qs-w1"></span><span class="qs-w qs-w2"></span>
              <span class="qs-ico px-slot" data-px="bell" data-size="13"></span>
              <span class="qs-text"><span class="qs-label" style="font-size:11px;">Focus</span><span class="qs-sub" data-qs-sub="quiet"></span></span>
            </button>
            <button class="sb-micro-sq fx" data-qs="gameMode" aria-pressed="false" title="Game Mode" style="height:44px;">
              <span class="px-slot" data-px="gamepad" data-size="14"></span>
            </button>
          </div>

          <button class="qs-tile small" data-qs="keepAwake" aria-pressed="true" style="height:44px;padding:0 10px;gap:8px;">
            <span class="qs-w qs-w1"></span><span class="qs-w qs-w2"></span>
            <span class="qs-ico px-slot" data-px="coffee" data-size="13"></span>
            <span class="qs-text"><span class="qs-label" style="font-size:11px;">Keep Awake</span><span class="qs-sub" data-qs-sub="keepAwake"></span></span>
          </button>

          <button class="sb-pwr-card fx" data-cycle-pwr title="Click to cycle Power Profile (Saver / Balanced / Perf)">
            <div class="gl-host" id="sb-pwr-gl-${key}"></div>
            <div class="sb-pwr-top">
              <span class="px-slot" data-px="sliders" data-size="12"></span>
              <span class="sb-pwr-dots" data-pwr-dots>
                <i></i><i></i><i></i>
              </span>
            </div>
            <div class="sb-pwr-meta">
              <span>Power Profile</span>
              <b data-pwr-label>Balanced</b>
            </div>
          </button>
        </div>

        <div class="sb-vrail" data-vrail="vol" title="Drag vertically to adjust Output volume">
          <span class="sb-vrail-fill"></span>
          <button class="sb-vrail-ico fx" data-mute="vol" data-scallop="8" title="Toggle Output Mute">
            <span class="px-slot" data-px="volume" data-size="13"></span>
          </button>
          <div class="sb-vrail-meta">
            <span class="sb-vrail-lbl">Out</span>
            <span class="sb-vrail-pct" data-val="vol">72</span>
          </div>
        </div>
      </div>

      <!-- Recording Transport Dock -->
      <div class="sb-bento-rec sb-row" data-stagger="4">
        <button class="sb-rec fx" title="Toggle Screen Recording">
          <span class="sb-rec-fill"></span>
          <span class="sb-rec-led"></span>
          <span class="sb-rec-label">00:02</span>
        </button>
        <button class="sb-rec-pause fx" data-rec-act="toggle" title="Pause / Resume Recording">
          <span class="px-slot sb-rec-ico" data-px="pause" data-size="10"></span>
          <span class="sb-rec-state">Pause</span>
        </button>
        <button class="sb-rec-stop fx" data-rec-act="reset" title="Reset Recording Timer">
          <span style="width:7px;height:7px;background:currentColor;display:block;"></span>
        </button>
      </div>

      ${buildSidebarPager()}
    `;
  }

  if (variant === 'deck') {
    const track = TRACKS[state.trackIdx];
    return `
      <span class="sb-bezel-glow" aria-hidden="true"></span>

      <div class="sb-deck-head sb-row" data-stagger="0">
        <div class="flex flex-col">
          <div class="dither-clock size-sb" data-sb-clock></div>
          <span class="font-mono-tech text-[9px] text-[#6d7388] mt-1">Tue, Dec 1 · polaris</span>
        </div>
        <div class="flex items-center gap-1">
          <button class="sb-icon-btn fx" data-act="Region captured to ~/Pictures" title="Screenshot"><span class="px-slot" data-px="crop" data-size="12"></span></button>
          <button class="sb-icon-btn fx" data-act="Session locked" title="Lock"><span class="px-slot" data-px="lock" data-size="12"></span></button>
          <button class="sb-icon-btn fx" data-act="Power menu" title="Power"><span class="px-slot" data-px="power" data-size="12"></span></button>
        </div>
      </div>

      <div class="sb-deck-media sb-row" data-stagger="1">
        <div class="flex items-center justify-between gap-2">
          <div class="flex flex-col min-w-0">
            <span class="text-[11.5px] font-semibold text-[#eef1f8] truncate exp-track-title">${track.title}</span>
            <span class="text-[10px] text-[#7a8094] truncate exp-track-artist">${track.artist}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button class="media-btn fx" data-deck-media="prev" title="Previous"><span class="px-slot" data-px="prev" data-size="10"></span></button>
            <button class="media-btn play fx" data-deck-media="play" title="Play / Pause"><span class="px-slot exp-play-ico" data-px="pause" data-size="10"></span></button>
            <button class="media-btn fx" data-deck-media="next" title="Next"><span class="px-slot" data-px="next" data-size="10"></span></button>
          </div>
        </div>
        <div class="sb-deck-wave">
          <div class="gl-host" id="sb-wave-gl-${key}"></div>
        </div>
        <div class="flex items-center gap-2">
          <div data-slider="scrub" aria-label="Scrub track"></div>
          <span class="font-mono-tech text-[9px] text-[#7a8094] exp-track-dur">${track.dur}</span>
        </div>
      </div>

      <div class="sb-deck-grid sb-row" data-stagger="2">
        ${tile('net', 'wifi', 'Wi-Fi', 'small')}
        ${tile('bt', 'bluetooth', 'Bluetooth', 'small')}
        ${tile('nightLight', 'moon', 'Night Light', 'small')}
        ${tile('quiet', 'bell', 'Focus', 'small')}
        ${tile('keepAwake', 'coffee', 'Keep Awake', 'small')}
        ${tile('gameMode', 'gamepad', 'Game Mode', 'small')}
      </div>

      <div class="sb-deck-mixer sb-row" data-stagger="3">
        ${slider('vol', 'volume', 'Output volume')}
        ${slider('mic', 'mic', 'Microphone')}
        ${slider('sun', 'sun', 'Brightness')}
      </div>

      <div class="flex items-center justify-between gap-2 px-1 sb-row" data-stagger="4">
        <div class="flex items-center gap-2">
          <span class="px-slot bar-weather-ico accent-color" data-px="moon" data-size="12"></span>
          <span class="font-mono-tech text-[9.5px] text-[#9ea5ba]"><span class="exp-season-title">Clear Night</span> · <span class="exp-feels">-4°C</span></span>
        </div>
        ${wpPicks}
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

      ${buildSidebarPager()}
    `;
  }

  // Default: Variant 01 (Classic Polaris Edge Slab)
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
        ${wpPicks}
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

    ${buildSidebarPager()}
  `;
}

function mountVerticalRails(root = document) {
  root.querySelectorAll('.sb-vrail[data-vrail]').forEach(rail => {
    if (rail._vrailMounted) return;
    rail._vrailMounted = true;
    const kind = rail.dataset.vrail;
    const setFromY = clientY => {
      const r = rail.getBoundingClientRect();
      const val = clamp01(1 - (clientY - r.top - 18) / Math.max(24, r.height - 36));
      if (kind === 'mic') { state.micLevel = val; state.micMuted = false; }
      else { state.volLevel = val; state.outMuted = false; }
      syncSidebar();
      paintSliders();
    };
    rail.addEventListener('pointerdown', e => {
      if (e.target.closest('[data-mute]')) return;
      rail.setPointerCapture(e.pointerId);
      setFromY(e.clientY);
      const move = ev => setFromY(ev.clientY);
      const up = () => {
        rail.removeEventListener('pointermove', move);
        rail.removeEventListener('pointerup', up);
        rail.removeEventListener('pointercancel', up);
        syncUI();
      };
      rail.addEventListener('pointermove', move);
      rail.addEventListener('pointerup', up);
      rail.addEventListener('pointercancel', up);
    });
  });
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
    let rem = Math.min(0.08, (now - lastTs) / 1000 || 0.016);
    lastTs = now;
    const cfg = SPRING_PRESETS[state.springPreset][target === 1 ? 'openW' : 'closeW'];
    while (rem > 0) {
      const dt = Math.min(0.016, rem);
      rem -= dt;
      vel += ((-cfg.k * (pos - target) - cfg.d * vel) / cfg.m) * dt;
      pos += vel * dt;
      if (target === 0 && pos < 0) { pos = 0; vel = 0; }
    }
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
  bt:         () => [state.sb.btOn, state.sb.btOn ? `${BT_DEVICES[state.sb.btDeviceIdx % BT_DEVICES.length].name} · ${BT_DEVICES[state.sb.btDeviceIdx % BT_DEVICES.length].bat}` : 'Off'],
  nightLight: () => [state.sb.nightLight, state.sb.nightLight ? '3400K' : 'Off'],
  quiet:      () => [state.toggles.quiet, state.toggles.quiet ? '18:00' : 'Off'],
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
  document.querySelectorAll('.sb-hero-fade, .sb-bento-banner-fade').forEach(el => applyTile(el, ditherRamp({ edge: 'bottom', length: 48, from: 1, to: 0 }), 2));

  // Bento & Deck Scalloped Badges
  document.querySelectorAll('.sb-scallop-mini').forEach(el => renderScallopBadge(el, { size: 24, lobes: 8, ratio: 0.75, bg: '#13141c', dotOpacity: 0.42 }));
  document.querySelectorAll('[data-scallop]').forEach(el => {
    const size = el.classList.contains('sb-vrail-ico') ? 34 : 34;
    renderScallopBadge(el, { size, lobes: Number(el.dataset.scallop || 10), ratio: 0.9, bg: '#161724', dotOpacity: 0.44 });
  });

  Object.entries(QS_TILES).forEach(([k, fn]) => {
    const [on, sub] = fn();
    document.querySelectorAll(`[data-qs="${k}"]`).forEach(t => { t.classList.toggle('on', !!on); t.setAttribute('aria-pressed', String(!!on)); });
    document.querySelectorAll(`[data-qs-sub="${k}"]`).forEach(el => { el.textContent = sub; });
  });
  document.querySelectorAll('[data-qs="net"] .qs-ico, .sb-net-ico').forEach(slot => { slot.innerHTML = buildPixelSvg(state.sb.netMode === 'lan' ? 'netTree' : 'wifi', 14); });
  document.querySelectorAll('[data-qs-sub="net"]').forEach(el => {
    el.textContent = { lan: 'enp2s0 · 1 GbE', wifi: 'Polaris_5G · 63%', off: 'Off' }[state.sb.netMode];
  });
  document.querySelectorAll('[data-qs="net"] .qs-label').forEach(el => { el.textContent = state.sb.netMode === 'lan' ? 'Ethernet' : 'Wi-Fi'; });

  // Bento Net Pill + BT Card
  const netOn = state.sb.netMode !== 'off';
  const netPct = state.sb.netMode === 'lan' ? 100 : (state.sb.netMode === 'wifi' ? 63 : 0);
  const netNumTxt = state.sb.netMode === 'lan' ? '1G' : (state.sb.netMode === 'wifi' ? '63%' : 'Off');
  const netSubTxt = { lan: 'enp2s0 · GbE', wifi: 'Polaris_5G', off: 'Offline' }[state.sb.netMode];
  document.querySelectorAll('.sb-net-fill').forEach(el => {
    el.style.height = `${netPct}%`;
    applyTile(el, ditherRamp({ edge: 'top', length: 14, extent: 64, from: 0.25, to: 0.92, matrix: state.matrix }), 2);
  });
  document.querySelectorAll('[data-bento-net]').forEach(el => renderHtmlDitherClock(el, netNumTxt, { scale: 0.85, heightPx: 20, palette: netOn ? state.palette : 'mono' }));
  document.querySelectorAll('[data-bento-net-lbl]').forEach(el => { el.textContent = netSubTxt; });

  const dev = BT_DEVICES[state.sb.btDeviceIdx % BT_DEVICES.length];
  document.querySelectorAll('[data-bento-bt-card]').forEach(c => c.classList.toggle('on', state.sb.btOn));
  document.querySelectorAll('[data-bento-bt]').forEach(el => renderHtmlDitherClock(el, state.sb.btOn ? dev.bat : '--', { scale: 1.0, heightPx: 26, palette: state.sb.btOn ? state.palette : 'mono' }));
  document.querySelectorAll('[data-bt-dev-name]').forEach(el => { el.textContent = state.sb.btOn ? dev.name : 'Disconnected'; });

  // Bento Vertical Faders
  document.querySelectorAll('.sb-vrail[data-vrail]').forEach(rail => {
    const kind = rail.dataset.vrail;
    const muted = kind === 'mic' ? state.micMuted : state.outMuted;
    const ratio = muted ? 0 : clamp01(kind === 'mic' ? state.micLevel : state.volLevel);
    rail.classList.toggle('is-muted', muted);
    const fill = rail.querySelector('.sb-vrail-fill');
    if (fill) {
      fill.style.height = `${Math.round(ratio * 100)}%`;
      applyTile(fill, ditherRamp({ edge: 'top', length: 16, extent: 180, from: 0.25, to: 0.95, matrix: state.matrix }), 2);
    }
  });

  // Bento Power Profile Card
  const pwrIdx = ['quiet', 'balanced', 'perf'].indexOf(state.sb.powerProfile);
  const pwrNames = { quiet: 'Power Saver', balanced: 'Balanced', perf: 'Performance' };
  document.querySelectorAll('[data-pwr-label]').forEach(el => { el.textContent = pwrNames[state.sb.powerProfile]; });
  document.querySelectorAll('[data-pwr-dots]').forEach(el => {
    el.querySelectorAll('i').forEach((dot, idx) => dot.classList.toggle('on', idx <= pwrIdx));
  });

  document.querySelectorAll('[data-mute="vol"]').forEach(b => b.classList.toggle('muted', state.outMuted));
  document.querySelectorAll('[data-mute="mic"]').forEach(b => b.classList.toggle('muted', state.micMuted));
  document.querySelectorAll('[data-ico="mic"]').forEach(s => { s.innerHTML = buildPixelSvg(state.micMuted ? 'micOff' : 'mic', 12); });

  document.querySelectorAll('.wp-pick').forEach(b => b.classList.toggle('active', b.dataset.wp === state.wp));
  document.querySelectorAll('.pp-seg').forEach(seg => {
    seg.querySelector('.pp-ind').style.transform = `translateX(${pwrIdx * 100}%)`;
    seg.querySelectorAll('.pp-opt').forEach(b => {
      const on = b.dataset.pwr === state.sb.powerProfile;
      b.classList.toggle('active', on); b.setAttribute('aria-checked', String(on));
    });
  });

  document.querySelectorAll('.sb-rec').forEach(b => b.classList.toggle('is-rec', state.recRunning));
  const rec = recString();
  document.querySelectorAll('.sb-rec-label').forEach(el => { el.textContent = state.recRunning ? rec : 'Record'; });
  document.querySelectorAll('.sb-rec-state').forEach(el => { el.textContent = state.recRunning ? 'Pause' : 'Resume'; });
  document.querySelectorAll('.sb-rec-ico').forEach(slot => { slot.innerHTML = buildPixelSvg(state.recRunning ? 'pause' : 'play', 10); });

  const season = SEASONS[state.seasonIdx];
  document.querySelectorAll('.sb-hero-temp').forEach(el => renderHtmlDitherClock(el, season.temp, { scale: 1.35, heightPx: 42 }));
  const timeStr = typeof getTimeString === 'function' ? getTimeString() : state.timeMode;
  document.querySelectorAll('[data-sb-clock]').forEach(el => renderHtmlDitherClock(el, timeStr, { scale: 0.9, heightPx: 22 }));

  // Sidebar Variant Pager & Header Switcher Sync
  document.querySelectorAll('.sb-page-tab').forEach(tab => {
    const active = tab.dataset.sbVar === state.sb.variant;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('#ctrl-sb-variant .ctrl-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.val === state.sb.variant);
  });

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
