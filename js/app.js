/**
 * =========================================================================
 * 8. UI SYNC, LIVE VU METER, WEBGL LOOP & INTERACTION WIRING
 * =========================================================================
 */
let springV1 = null, springV2 = null;
let sidebarV1 = null, sidebarV2 = null;
let launcherV1 = null, launcherV2 = null;
let bottomV1 = null, bottomV2 = null;
let activeLauncherInst = { instId: 'c-v1', stageKey: 'v1' };
const shaders = { weather: [], hero: [], wave: [], mist: [], lnMist: [], sbPwr: [], sbWave: [] };

function getTimeString() {
  if (state.timeMode !== 'live') return state.timeMode;
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function toggleRecording() {
  state.recRunning = !state.recRunning;
  syncUI();
}

function buildExportTsx() {
  const s = SEASONS[state.seasonIdx];
  return `// Generated for dithercn (@/lib/dither)
// Install: npx shadcn@latest add https://dithercn.dev/r/dither-core.json
"use client";

import { DitherShader } from "@/lib/dither";

const POLARIS_WEATHER_FIELD = \`
${WEATHER_SEASONS_FIELD.trim()}
\`;

export function PolarisWeatherHero({ scene = ${s.id} }: { scene?: number }) {
  return (
<div className="relative h-[340px] w-[274px] overflow-hidden rounded-[10px] bg-[#08080b]">
  <DitherShader
    field={POLARIS_WEATHER_FIELD}
    matrix="${state.matrix}"
    cell={${state.cell}}
    stillTime={4.2}
    uniforms={{ scene }}
    className="absolute inset-0 h-full w-full"
  />
  <div className="relative z-10 flex h-full flex-col justify-between p-3.5">
    <span className="font-mono text-[10px] text-white/60">BUCHAREST · RO</span>
    <div className="text-4xl font-black text-white">${s.temp}</div>
  </div>
</div>
  );
}`;
}

function syncUI() {
  const pal = PALETTES[state.palette];
  const season = SEASONS[state.seasonIdx];
  const track = TRACKS[state.trackIdx];

  document.documentElement.style.setProperty('--dither-accent', pal.hex);
  document.documentElement.style.setProperty('--dither-accent-rgb', pal.rgb.join(', '));
  document.documentElement.style.setProperty('--dither-cell', `${state.cell}px`);

  applyStaticDitherMasks();

  // Orbs & Avatars
  renderAskOrb('header-orb');
  renderAskOrb('sb-avatar-v1');
  renderAskOrb('sb-avatar-v2');

  // Scallop Dials
  renderScallopDial('scallop-vol', state.outMuted ? 0.04 : state.volLevel);
  renderScallopDial('scallop-sun', state.sunLevel);

  // Bar & Hero Weather Sync
  document.querySelectorAll('.bar-temp-text').forEach(el => { el.textContent = `${season.temp}C`; });
  document.querySelectorAll('.bar-weather-ico').forEach(slot => {
    slot.innerHTML = buildPixelSvg(season.ico, Number(slot.dataset.size || 12));
  });
  document.querySelectorAll('.exp-season-title').forEach(el => { el.textContent = season.label; });
  document.querySelectorAll('.exp-matrix-tag').forEach(el => { el.textContent = state.matrix; });
  document.querySelectorAll('.exp-feels').forEach(el => { el.textContent = season.feels; });
  document.querySelectorAll('.exp-wind').forEach(el => { el.textContent = season.wind; });
  document.querySelectorAll('.exp-hum').forEach(el => { el.textContent = season.hum; });
  document.querySelectorAll('.season-chip').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.season) === state.seasonIdx);
  });
  document.querySelectorAll('.exp-hero-temp').forEach(el => {
    renderHtmlDitherClock(el, season.temp, { scale: 1.35, heightPx: 42 });
  });

  // Media Deck Sync
  document.querySelectorAll('.bar-track-title').forEach(el => { el.textContent = `${track.title} · ${track.artist}`; });
  document.querySelectorAll('.exp-track-title').forEach(el => { el.textContent = track.title; });
  document.querySelectorAll('.exp-track-artist').forEach(el => { el.textContent = track.artist; });
  document.querySelectorAll('.exp-track-dur').forEach(el => { el.textContent = track.dur; });
  document.querySelectorAll('.exp-play-ico').forEach(slot => {
    slot.innerHTML = buildPixelSvg(state.mediaPlaying ? 'pause' : 'play', 10);
  });

  // Drawer Switches & Mini Sliders
  document.querySelectorAll('.exp-sw').forEach(btn => {
    btn.classList.toggle('on', Boolean(state.toggles[btn.dataset.sw]));
  });
  document.querySelectorAll('.exp-sw-rec').forEach(btn => btn.classList.toggle('on', state.recRunning));
  // Topbar V2 Workspace & REC Pill
  document.querySelectorAll('.ws-dot').forEach(dot => {
    dot.classList.toggle('active', Number(dot.dataset.ws) === state.workspace);
  });
  syncTopbarActiveApp('v1');
  syncTopbarActiveApp('v2');
  const recPill = document.getElementById('rec-pill-v2');
  if (recPill) recPill.classList.toggle('paused', !state.recRunning);

  document.body.classList.toggle('night-light-on', state.sb.nightLight);
  document.querySelectorAll('#ctrl-ln-variant .ctrl-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.val === state.launcher.variant);
  });
  syncSidebar();
  syncWsBar();
  syncWidgets();
  syncShaders();

  // Render Real HTML DitherNumber Clocks + 2x Loupes
  const timeStr = getTimeString();
  renderHtmlDitherClock(document.getElementById('clock-v1'), timeStr, { scale: 1, heightPx: 26 });
  renderHtmlDitherClock(document.getElementById('clock-v2'), timeStr, { scale: 1, heightPx: 26 });
  renderHtmlDitherClock(document.getElementById('loupe-twotone'), timeStr, { scale: 2, heightPx: 52, palette: 'twotone' });
  renderHtmlDitherClock(document.getElementById('loupe-mono'), timeStr, { scale: 2, heightPx: 52, palette: 'mono' });
}

function mountVuMeter() {
  const el = document.getElementById('vu-v2');
  if (!el) return;
  el.innerHTML = '';
  for (let c = 0; c < 5; c++) {
    const col = document.createElement('span');
    col.className = 'vu-col';
    for (let r = 0; r < 4; r++) {
      const cell = document.createElement('span');
      cell.className = 'vu-cell';
      col.appendChild(cell);
    }
    el.appendChild(col);
  }
}

function tickVuMeter(t) {
  const el = document.getElementById('vu-v2');
  if (!el) return;
  const cols = el.querySelectorAll('.vu-col');
  cols.forEach((col, ci) => {
    const cells = col.querySelectorAll('.vu-cell');
    const level = (!state.recRunning || state.reducedMotion)
      ? (state.recRunning ? [2, 3, 2, 4, 2][ci] : 0)
      : Math.round(1 + (0.5 + 0.5 * Math.sin(t * (5.2 + ci * 1.4) + ci * 1.7)) * 3);
    cells.forEach((cell, ri) => {
      cell.classList.toggle('lit', ri < level);
      cell.classList.toggle('peak', ri === 3 && level === 4);
    });
  });
}

function bindCtrlGroup(id, key, onChange) {
  const group = document.getElementById(id);
  if (!group) return;
  group.addEventListener('click', e => {
    const btn = e.target.closest('.ctrl-btn');
    if (!btn) return;
    group.querySelectorAll('.ctrl-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const v = btn.dataset.val;
    if (key === 'cell') state.cell = Number(v);
    else if (key === 'reducedMotion') state.reducedMotion = (v === 'still');
    else if (key === 'sbVariant') state.sb.variant = v;
    else if (key === 'lnVariant') state.launcher.variant = v;
    else if (key === 'widgetsMode') state.widgets.mode = v;
    else state[key] = v;
    if (onChange) onChange(v);
    syncUI();
  });
}

function mountApp() {
  const d1 = document.getElementById('drawer-v1');
  const d2 = document.getElementById('drawer-v2');
  const sb1 = document.getElementById('sidebar-body-v1');
  const sb2 = document.getElementById('sidebar-body-v2');
  const l1 = document.getElementById('launcher-v1');
  const l2 = document.getElementById('launcher-v2');
  const b1 = document.getElementById('bot-drawer-v1');
  const b2 = document.getElementById('bot-drawer-v2');

  // DitherSliders (drawer + sidebar share state)
  const SLIDER_BINDINGS = {
    vol:   { get: () => state.volLevel, set: v => { state.volLevel = v; state.outMuted = false; }, muted: () => state.outMuted },
    mic:   { get: () => state.micLevel, set: v => { state.micLevel = v; state.micMuted = false; }, muted: () => state.micMuted },
    sun:   { get: () => state.sunLevel, set: v => { state.sunLevel = Math.max(0.05, v); } },
    scrub: { get: () => TRACKS[state.trackIdx].prog, set: v => { TRACKS[state.trackIdx].prog = v; } }
  };

  function mountSidebarDynamic(sbEl, k) {
    mountPixelIcons(sbEl);
    const heroHost = document.getElementById(`sb-gl-${k}`);
    if (heroHost) shaders.hero.push(new DitherShader(heroHost, { field: WEATHER_SEASONS_FIELD, uniforms: { scene: state.seasonIdx }, stillTime: 6.4, cell: 2 }));
    const pwrHost = document.getElementById(`sb-pwr-gl-${k}`);
    if (pwrHost) shaders.sbPwr.push(new DitherShader(pwrHost, { field: AUDIO_WAVE_FIELD, uniforms: { playing: 0.7 }, stillTime: 1.8, cell: 2 }));
    const waveHost = document.getElementById(`sb-wave-gl-${k}`);
    if (waveHost) shaders.sbWave.push(new DitherShader(waveHost, { field: AUDIO_WAVE_FIELD, uniforms: { playing: 1 }, stillTime: 2.1, cell: 2 }));
    sbEl.querySelectorAll('[data-slider]').forEach(el => mountDitherSlider(el, SLIDER_BINDINGS[el.dataset.slider]));
    mountVerticalRails(sbEl);
    mountFx(sbEl, '.qs-tile', { strength: 0.42 });
    mountFx(sbEl, '.fx, .sb-slider-ico, .pp-opt', { strength: 0.5 });
  }

  function rebuildSidebars() {
    [shaders.hero, shaders.sbPwr, shaders.sbWave].forEach(arr => {
      arr.forEach(s => s.destroy());
      arr.length = 0;
    });
    sb1.innerHTML = buildSidebarMarkup('v1');
    sb2.innerHTML = buildSidebarMarkup('v2');
    mountSidebarDynamic(sb1, 'v1');
    mountSidebarDynamic(sb2, 'v2');
    renderAskOrb('sb-avatar-v1');
    renderAskOrb('sb-avatar-v2');
    syncShaders();
    requestAnimationFrame(paintSliders);
  }

  const LAUNCHER_EL_MAP = { 'c-v1': l1, 'b-v1': b1, 'c-v2': l2, 'b-v2': b2 };

  function mountLauncherMist() {
    ['v1', 'v2'].forEach(k => {
      const mc = document.getElementById(`ln-mist-c-${k}`);
      const mb = document.getElementById(`ln-mist-b-${k}`);
      if (mc) shaders.lnMist.push(new DitherShader(mc, { field: SHELL_MIST_FIELD, stillTime: 3.0, cell: 2 }));
      if (mb) shaders.lnMist.push(new DitherShader(mb, { field: SHELL_MIST_FIELD, stillTime: 3.0, cell: 2 }));
    });
  }

  function rebuildLaunchers(focusInstId = null) {
    shaders.lnMist.forEach(s => s.destroy());
    shaders.lnMist.length = 0;
    LAUNCHER_INSTANCES.forEach(({ instId, stageKey, mode }) => {
      const el = LAUNCHER_EL_MAP[instId];
      if (!el) return;
      el.innerHTML = buildLauncherMarkup(instId, mode);
      mountPixelIcons(el);
      renderLauncher(instId, stageKey);
    });
    mountLauncherMist();
    launcherV1?.refresh?.();
    launcherV2?.refresh?.();
    bottomV1?.refresh?.();
    bottomV2?.refresh?.();
    document.querySelectorAll('#ctrl-ln-variant .ctrl-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.val === state.launcher.variant);
    });
    syncShaders();
    if (focusInstId) {
      requestAnimationFrame(() => {
        const inp = document.getElementById(`ln-search-${focusInstId}`);
        if (inp) {
          inp.focus({ preventScroll: true });
          const len = inp.value.length;
          inp.setSelectionRange?.(len, len);
        }
      });
    }
  }

  d1.innerHTML = buildDrawerMarkup('v1');
  d2.innerHTML = buildDrawerMarkup('v2');
  sb1.innerHTML = buildSidebarMarkup('v1');
  sb2.innerHTML = buildSidebarMarkup('v2');
  l1.innerHTML = buildLauncherMarkup('c-v1', 'center');
  l2.innerHTML = buildLauncherMarkup('c-v2', 'center');
  b1.innerHTML = buildLauncherMarkup('b-v1', 'bottom');
  b2.innerHTML = buildLauncherMarkup('b-v2', 'bottom');
  const w1 = document.getElementById('widgets-v1');
  const w2 = document.getElementById('widgets-v2');
  if (w1) w1.innerHTML = buildWidgetsMarkup('v1');
  if (w2) w2.innerHTML = buildWidgetsMarkup('v2');

  mountPixelIcons();
  mountVuMeter();
  renderCalendars();

  // Mount dither-sdk DitherShader instances
  ['v1', 'v2'].forEach(k => {
    shaders.weather.push(new DitherShader(document.getElementById(`weather-gl-${k}`), { field: WEATHER_SEASONS_FIELD, uniforms: { scene: state.seasonIdx }, stillTime: 6.4, cell: state.cell }));
    shaders.wave.push(new DitherShader(document.getElementById(`wave-gl-${k}`), { field: AUDIO_WAVE_FIELD, uniforms: { playing: 1 }, stillTime: 2.1, cell: 2 }));
    shaders.mist.push(new DitherShader(document.getElementById(`mist-${k}`), { field: SHELL_MIST_FIELD, stillTime: 3.0, cell: 2 }));
    const wdNowGl = document.getElementById(`wd-now-gl-${k}`);
    if (wdNowGl) shaders.wave.push(new DitherShader(wdNowGl, { field: AUDIO_WAVE_FIELD, uniforms: { playing: 1 }, stillTime: 2.1, cell: 2 }));
  });
  mountLauncherMist();
  mountSidebarDynamic(sb1, 'v1');
  mountSidebarDynamic(sb2, 'v2');

  document.querySelectorAll('[data-slider]').forEach(el => mountDitherSlider(el, SLIDER_BINDINGS[el.dataset.slider]));
  new ResizeObserver(() => paintSliders()).observe(document.body);

  // DitherFx hover sweep + press ripple
  mountFx(document, '.qs-tile', { strength: 0.42 });
  mountFx(document, '.fx, .sb-slider-ico, .pp-opt', { strength: 0.5 });
  mountFx(document, '.season-chip, .media-btn, .cal-day[data-day]', { strength: 0.55 });
  mountFx(document, '.island.sidebar-trigger, .v1-tray-btn, .spring-action-btn, .brand-launcher-btn, .bot-dock-trigger', { strength: 0.42 });

  // Mount dual-axis decoupled center springs
  springV1 = createDualSpring({
    shellEl: document.getElementById('shell-v1'),
    drawerEl: d1,
    scrimEl: document.getElementById('scrim-v1'),
    buttonEl: document.getElementById('btn-toggle-v1'),
    sideEls: [document.getElementById('v1-left-side'), document.getElementById('v1-right-side')],
    closedW: 238, openW: 700, closedH: 38, openH: 430, isFloating: false,
    onOpen: () => {
      if (sidebarV1?.isOpen()) sidebarV1.setOpen(false);
      if (launcherV1?.isOpen()) launcherV1.setOpen(false);
      if (bottomV1?.isOpen()) bottomV1.setOpen(false);
    }
  });

  springV2 = createDualSpring({
    shellEl: document.getElementById('shell-v2'),
    drawerEl: d2,
    scrimEl: document.getElementById('scrim-v2'),
    buttonEl: document.getElementById('btn-toggle-v2'),
    sideEls: [document.getElementById('v2-left-side'), document.getElementById('v2-right-side')],
    closedW: 256, openW: 700, closedH: 38, openH: 430, isFloating: true,
    onOpen: () => {
      if (sidebarV2?.isOpen()) sidebarV2.setOpen(false);
      if (launcherV2?.isOpen()) launcherV2.setOpen(false);
      if (bottomV2?.isOpen()) bottomV2.setOpen(false);
    }
  });

  // Mount right-edge monitor sidebars
  sidebarV1 = createEdgeSidebarSpring({
    shellEl: document.getElementById('sidebar-shell-v1'),
    bodyEl: sb1,
    scrimEl: document.getElementById('scrim-v1'),
    buttonEl: document.getElementById('btn-sidebar-v1'),
    trayBtnEl: document.getElementById('btn-wifi-v1'),
    onOpen: () => {
      if (springV1?.isOpen()) springV1.setOpen(false);
      if (launcherV1?.isOpen()) launcherV1.setOpen(false);
      if (bottomV1?.isOpen()) bottomV1.setOpen(false);
    }
  });

  sidebarV2 = createEdgeSidebarSpring({
    shellEl: document.getElementById('sidebar-shell-v2'),
    bodyEl: sb2,
    scrimEl: document.getElementById('scrim-v2'),
    buttonEl: document.getElementById('btn-sidebar-v2'),
    trayBtnEl: document.getElementById('btn-wifi-v2'),
    onOpen: () => {
      if (springV2?.isOpen()) springV2.setOpen(false);
      if (launcherV2?.isOpen()) launcherV2.setOpen(false);
      if (bottomV2?.isOpen()) bottomV2.setOpen(false);
    }
  });

  // Mount Centered Pixora App Launchers
  launcherV1 = createLauncherSpring({
    instId: 'c-v1',
    stageKey: 'v1',
    shellEl: l1,
    scrimEl: document.getElementById('scrim-v1'),
    buttonEl: document.getElementById('btn-launcher-v1'),
    logoBtnEl: document.getElementById('btn-launcher-logo-v1'),
    onOpen: () => {
      if (springV1?.isOpen()) springV1.setOpen(false);
      if (sidebarV1?.isOpen()) sidebarV1.setOpen(false);
      if (bottomV1?.isOpen()) bottomV1.setOpen(false);
    }
  });

  launcherV2 = createLauncherSpring({
    instId: 'c-v2',
    stageKey: 'v2',
    shellEl: l2,
    scrimEl: document.getElementById('scrim-v2'),
    buttonEl: document.getElementById('btn-launcher-v2'),
    logoBtnEl: document.getElementById('btn-launcher-logo-v2'),
    onOpen: () => {
      if (springV2?.isOpen()) springV2.setOpen(false);
      if (sidebarV2?.isOpen()) sidebarV2.setOpen(false);
      if (bottomV2?.isOpen()) bottomV2.setOpen(false);
    }
  });

  // Mount Bottom Monitor-Edge Launchers (Notch v1 & Floating Dock v2)
  bottomV1 = createBottomLauncherSpring({
    instId: 'b-v1',
    stageKey: 'v1',
    shellEl: document.getElementById('bot-shell-v1'),
    drawerEl: b1,
    scrimEl: document.getElementById('scrim-v1'),
    buttonEl: document.getElementById('btn-bottom-v1'),
    triggerBtnEl: document.getElementById('bot-trigger-v1'),
    closedW: 296, openW: 700, closedH: 42, openH: 520,
    closedLabel: 'Bottom Notch',
    onOpen: () => {
      if (springV1?.isOpen()) springV1.setOpen(false);
      if (sidebarV1?.isOpen()) sidebarV1.setOpen(false);
      if (launcherV1?.isOpen()) launcherV1.setOpen(false);
    }
  });

  bottomV2 = createBottomLauncherSpring({
    instId: 'b-v2',
    stageKey: 'v2',
    shellEl: document.getElementById('bot-shell-v2'),
    drawerEl: b2,
    scrimEl: document.getElementById('scrim-v2'),
    buttonEl: document.getElementById('btn-bottom-v2'),
    triggerBtnEl: document.getElementById('bot-trigger-v2'),
    closedW: 296, openW: 700, closedH: 42, openH: 520,
    closedLabel: 'Bottom Dock',
    onOpen: () => {
      if (springV2?.isOpen()) springV2.setOpen(false);
      if (sidebarV2?.isOpen()) sidebarV2.setOpen(false);
      if (launcherV2?.isOpen()) launcherV2.setOpen(false);
    }
  });

  // Shared Interactive Wiring for all 4 Launcher Surfaces (Center + Bottom across v1 & v2)
  LAUNCHER_INSTANCES.forEach(({ instId, stageKey }) => {
    const el = LAUNCHER_EL_MAP[instId];
    renderLauncher(instId, stageKey);

    el.addEventListener('input', e => {
      if (!e.target.classList.contains('ln-search')) return;
      state.launcher[stageKey].query = e.target.value;
      state.launcher[stageKey].selectedIdx = 0;
      syncStageLaunchers(stageKey);
    });

    el.addEventListener('pointermove', e => {
      const tile = e.target.closest('.ln-item');
      if (!tile) return;
      const idx = Number(tile.dataset.idx);
      if (idx !== state.launcher[stageKey].selectedIdx) {
        state.launcher[stageKey].selectedIdx = idx;
        syncLauncherSelection(instId, stageKey, false);
      }
    });

    el.addEventListener('click', e => {
      if (e.target.closest('.ln-clear')) {
        state.launcher[stageKey].query = '';
        state.launcher[stageKey].selectedIdx = 0;
        syncStageLaunchers(stageKey);
        document.getElementById(`ln-search-${instId}`)?.focus({ preventScroll: true });
        return;
      }
      const varBtn = e.target.closest('[data-ln-var]');
      if (varBtn) {
        const nextVar = varBtn.dataset.lnVar;
        if (nextVar && nextVar !== state.launcher.variant) {
          state.launcher.variant = nextVar;
          rebuildLaunchers(instId);
          showStageToast(stageKey, `Launcher view: ${nextVar}`);
        }
        return;
      }
      const catBtn = e.target.closest('.ln-cat');
      if (catBtn) {
        state.launcher[stageKey].cat = catBtn.dataset.cat;
        state.launcher[stageKey].selectedIdx = 0;
        syncStageLaunchers(stageKey);
        return;
      }
      const tile = e.target.closest('.ln-item');
      if (tile) {
        launchApp(stageKey, tile.dataset.appId, e.shiftKey);
        return;
      }
      const actBtn = e.target.closest('[data-ln-act]');
      if (actBtn) {
        const act = actBtn.dataset.lnAct;
        const appId = actBtn.dataset.app;
        if (act === 'launch') launchApp(stageKey, appId, e.shiftKey);
        else if (act === 'pin') {
          state.launcher.pinned[appId] = !state.launcher.pinned[appId];
          syncStageLaunchers('v1');
          syncStageLaunchers('v2');
          const app = PIXORA_MAP[appId];
          showStageToast(stageKey, `${state.launcher.pinned[appId] ? 'Pinned' : 'Unpinned'} ${app.name}`, app.icon);
        } else if (act === 'stop') {
          delete state.launcher[stageKey].running[appId];
          if (state.launcher[stageKey].activeId === appId) state.launcher[stageKey].activeId = null;
          syncStageLaunchers(stageKey);
          const app = PIXORA_MAP[appId];
          showStageToast(stageKey, `Stopped ${app.name}`, app.icon);
        } else if (act === 'clear') {
          state.launcher[stageKey].query = '';
          state.launcher[stageKey].cat = 'all';
          state.launcher[stageKey].selectedIdx = 0;
          syncStageLaunchers(stageKey);
        }
        return;
      }
      const copyCmd = e.target.closest('[data-copy-cmd]');
      if (copyCmd) {
        const cmd = copyCmd.dataset.copyCmd;
        navigator.clipboard?.writeText(cmd).catch(() => {});
        showStageToast(stageKey, `Copied command: ${cmd}`);
      }
    });

    el.addEventListener('keydown', e => {
      const lst = state.launcher[stageKey];
      const apps = getFilteredApps(stageKey);
      const isGrid = state.launcher.variant === 'grid';
      const gridEl = document.getElementById(`ln-grid-${instId}`);
      const cols = isGrid && gridEl ? Math.max(1, getComputedStyle(gridEl).gridTemplateColumns.split(' ').length) : 1;
      if (e.key === 'ArrowRight' && isGrid) {
        e.preventDefault();
        if (apps.length) { lst.selectedIdx = (lst.selectedIdx + 1) % apps.length; syncLauncherSelection(instId, stageKey, true); }
      } else if (e.key === 'ArrowLeft' && isGrid) {
        e.preventDefault();
        if (apps.length) { lst.selectedIdx = (lst.selectedIdx - 1 + apps.length) % apps.length; syncLauncherSelection(instId, stageKey, true); }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (apps.length) { lst.selectedIdx = Math.min(apps.length - 1, lst.selectedIdx + cols); syncLauncherSelection(instId, stageKey, true); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (apps.length) { lst.selectedIdx = Math.max(0, lst.selectedIdx - cols); syncLauncherSelection(instId, stageKey, true); }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const curIdx = LN_VARIANTS.indexOf(state.launcher.variant);
        const nextVar = LN_VARIANTS[(curIdx + (e.shiftKey ? -1 : 1) + LN_VARIANTS.length) % LN_VARIANTS.length];
        state.launcher.variant = nextVar;
        rebuildLaunchers(instId);
        showStageToast(stageKey, `Launcher view: ${nextVar}`);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const app = apps[lst.selectedIdx];
        if (app) launchApp(stageKey, app.id, e.shiftKey);
      }
    });
  });

  // Bottom Resting Docks (click pinned icon to launch immediately, or Apps/pill to spring open)
  ['v1', 'v2'].forEach(stageKey => {
    renderBottomDock(stageKey);
    const dockEl = document.getElementById(`bot-dock-${stageKey}`);
    const ctrl = stageKey === 'v1' ? bottomV1 : bottomV2;
    dockEl.addEventListener('click', e => {
      const appBtn = e.target.closest('[data-dock-app]');
      if (appBtn) {
        launchApp(stageKey, appBtn.dataset.dockApp, true);
        return;
      }
      if (e.target.closest('.bot-dock-trigger') || e.target.closest('.bot-pill-hint')) {
        ctrl.toggle();
      }
    });
  });

  // Primary Triggers
  document.getElementById('trigger-v1').addEventListener('click', () => springV1.toggle());
  document.getElementById('trigger-v2').addEventListener('click', () => springV2.toggle());
  document.getElementById('btn-toggle-v1').addEventListener('click', () => springV1.toggle());
  document.getElementById('btn-toggle-v2').addEventListener('click', () => springV2.toggle());
  document.getElementById('btn-sidebar-v1').addEventListener('click', () => sidebarV1.toggle());
  document.getElementById('btn-sidebar-v2').addEventListener('click', () => sidebarV2.toggle());
  document.getElementById('btn-wifi-v1').addEventListener('click', () => sidebarV1.toggle());
  document.getElementById('btn-wifi-v2').addEventListener('click', () => sidebarV2.toggle());
  document.getElementById('btn-launcher-v1').addEventListener('click', () => launcherV1.toggle());
  document.getElementById('btn-launcher-v2').addEventListener('click', () => launcherV2.toggle());
  document.getElementById('btn-launcher-logo-v1').addEventListener('click', () => launcherV1.toggle());
  document.getElementById('btn-launcher-logo-v2').addEventListener('click', () => launcherV2.toggle());
  document.getElementById('btn-bottom-v1').addEventListener('click', () => bottomV1.toggle());
  document.getElementById('btn-bottom-v2').addEventListener('click', () => bottomV2.toggle());

  document.getElementById('scrim-v1').addEventListener('click', () => {
    if (springV1.isOpen()) springV1.setOpen(false);
    if (sidebarV1.isOpen()) sidebarV1.setOpen(false);
    if (launcherV1.isOpen()) launcherV1.setOpen(false);
    if (bottomV1.isOpen()) bottomV1.setOpen(false);
  });
  document.getElementById('scrim-v2').addEventListener('click', () => {
    if (springV2.isOpen()) springV2.setOpen(false);
    if (sidebarV2.isOpen()) sidebarV2.setOpen(false);
    if (launcherV2.isOpen()) launcherV2.setOpen(false);
    if (bottomV2.isOpen()) bottomV2.setOpen(false);
  });

  // Variant 02 Topbar Island Interactions
  document.getElementById('ws-dots-v2')?.addEventListener('click', e => {
    const dot = e.target.closest('.ws-dot');
    if (dot) wsSwitch('v2', Number(dot.dataset.ws));
  });
  wireWsBar('v1');
  wireWsBar('v2');
  document.getElementById('scallop-vol').addEventListener('click', () => {
    const steps = [0.25, 0.50, 0.72, 0.95];
    const idx = (steps.findIndex(v => Math.abs(v - state.volLevel) < 0.08) + 1) % steps.length;
    state.volLevel = steps[idx];
    state.outMuted = false;
    syncUI();
  });
  document.getElementById('scallop-sun').addEventListener('click', () => {
    const steps = [0.28, 0.56, 0.84, 1.0];
    const idx = (steps.findIndex(v => Math.abs(v - state.sunLevel) < 0.08) + 1) % steps.length;
    state.sunLevel = steps[idx];
    syncUI();
  });
  document.getElementById('rec-pill-v2').addEventListener('click', toggleRecording);

  // Delegated Center Drawer Interactions
  [d1, d2].forEach(drawer => {
    drawer.addEventListener('click', e => {
      const chip = e.target.closest('.season-chip');
      if (chip) { state.seasonIdx = Number(chip.dataset.season); syncUI(); return; }
      if (e.target.closest('.exp-play')) { state.mediaPlaying = !state.mediaPlaying; syncUI(); return; }
      if (e.target.closest('.exp-prev')) { state.trackIdx = (state.trackIdx - 1 + TRACKS.length) % TRACKS.length; syncUI(); return; }
      if (e.target.closest('.exp-next')) { state.trackIdx = (state.trackIdx + 1) % TRACKS.length; syncUI(); return; }
      if (e.target.closest('.exp-cal-prev')) { state.calMonthOffset -= 1; renderCalendars(); return; }
      if (e.target.closest('.exp-cal-next')) { state.calMonthOffset += 1; renderCalendars(); return; }
      const dayBtn = e.target.closest('.cal-day[data-day]');
      if (dayBtn) { state.calSelectedDay = Number(dayBtn.dataset.day); renderCalendars(); return; }
      const sw = e.target.closest('.exp-sw');
      if (sw) {
        const k = sw.dataset.sw;
        state.toggles[k] = !state.toggles[k];
        if (k === 'wifi') state.sb.netMode = state.toggles.wifi ? 'lan' : 'off';
        syncUI(); return;
      }
      if (e.target.closest('.exp-sw-rec')) { toggleRecording(); return; }
      const scrub = e.target.closest('.exp-scrub-track');
      if (scrub) {
        const rect = scrub.getBoundingClientRect();
        TRACKS[state.trackIdx].prog = Math.max(0.05, Math.min(1, (e.clientX - rect.left) / rect.width));
        syncUI(); return;
      }
      const volTr = e.target.closest('.exp-vol-track');
      if (volTr) {
        const rect = volTr.getBoundingClientRect();
        state.volLevel = Math.max(0.05, Math.min(1, (e.clientX - rect.left) / rect.width));
        state.outMuted = false;
        syncUI(); return;
      }
      const sunTr = e.target.closest('.exp-sun-track');
      if (sunTr) {
        const rect = sunTr.getBoundingClientRect();
        state.sunLevel = Math.max(0.05, Math.min(1, (e.clientX - rect.left) / rect.width));
        syncUI(); return;
      }
    });
  });

  // Sidebar interactions
  const netOrder = ['wifi', 'lan', 'off'];
  const pwrOrder = ['quiet', 'balanced', 'perf'];
  const palOrder = ['twotone', 'mono', 'warm'];
  [{ el: sb1, key: 'v1' }, { el: sb2, key: 'v2' }].forEach(({ el, key }) => {
    el.addEventListener('click', e => {
      const sbVar = e.target.closest('[data-sb-var]');
      if (sbVar) {
        const nextVar = sbVar.dataset.sbVar;
        if (nextVar !== state.sb.variant) {
          state.sb.variant = nextVar;
          rebuildSidebars();
          syncUI();
          showStageToast(key, `Sidebar layout: ${nextVar}`);
        }
        return;
      }
      if (e.target.closest('[data-cycle-bt]')) {
        state.sb.btDeviceIdx = (state.sb.btDeviceIdx + 1) % BT_DEVICES.length;
        state.sb.btOn = true;
        syncUI();
        showStageToast(key, `Audio device: ${BT_DEVICES[state.sb.btDeviceIdx].name}`);
        return;
      }
      if (e.target.closest('[data-cycle-pwr]')) {
        state.sb.powerProfile = pwrOrder[(pwrOrder.indexOf(state.sb.powerProfile) + 1) % pwrOrder.length];
        syncUI();
        return;
      }
      const actFn = e.target.closest('[data-act-fn]');
      if (actFn) {
        if (actFn.dataset.actFn === 'cycle-palette') {
          state.palette = palOrder[(palOrder.indexOf(state.palette) + 1) % palOrder.length];
          document.querySelectorAll('#ctrl-palette .ctrl-btn').forEach(b => b.classList.toggle('active', b.dataset.val === state.palette));
          syncUI();
          showStageToast(key, `Accent: ${state.palette}`);
        } else if (actFn.dataset.actFn === 'cycle-season') {
          state.seasonIdx = (state.seasonIdx + 1) % SEASONS.length;
          syncUI();
          showStageToast(key, `Scene: ${SEASONS[state.seasonIdx].label}`);
        }
        return;
      }
      const recAct = e.target.closest('[data-rec-act]');
      if (recAct) {
        if (recAct.dataset.recAct === 'toggle') toggleRecording();
        else { state.recRunning = false; state.recSeconds = 0; syncUI(); showStageToast(key, 'Recording reset'); }
        return;
      }
      const deckMedia = e.target.closest('[data-deck-media]');
      if (deckMedia) {
        const m = deckMedia.dataset.deckMedia;
        if (m === 'play') state.mediaPlaying = !state.mediaPlaying;
        else if (m === 'prev') state.trackIdx = (state.trackIdx - 1 + TRACKS.length) % TRACKS.length;
        else if (m === 'next') state.trackIdx = (state.trackIdx + 1) % TRACKS.length;
        syncUI();
        return;
      }
      const t = e.target.closest('[data-qs]');
      if (t) {
        const k = t.dataset.qs;
        if (k === 'net') { state.sb.netMode = netOrder[(netOrder.indexOf(state.sb.netMode) + 1) % 3]; state.toggles.wifi = state.sb.netMode !== 'off'; }
        else if (k === 'bt') state.sb.btOn = !state.sb.btOn;
        else if (k === 'quiet') state.toggles.quiet = !state.toggles.quiet;
        else state.sb[k] = !state.sb[k];
        syncUI(); return;
      }
      const mute = e.target.closest('[data-mute]');
      if (mute) {
        if (mute.dataset.mute === 'vol') state.outMuted = !state.outMuted;
        else if (mute.dataset.mute === 'mic') state.micMuted = !state.micMuted;
        else state.sunLevel = state.sunLevel > 0.6 ? 0.3 : 0.9;
        syncUI(); return;
      }
      const wp = e.target.closest('.wp-pick');
      if (wp) {
        state.wp = wp.dataset.wp;
        document.body.setAttribute('data-wp', state.wp);
        document.querySelectorAll('#ctrl-wp .ctrl-btn').forEach(b => b.classList.toggle('active', b.dataset.val === state.wp));
        syncUI(); return;
      }
      const pp = e.target.closest('.pp-opt');
      if (pp) { state.sb.powerProfile = pp.dataset.pwr; syncUI(); return; }
      if (e.target.closest('.sb-rec')) { toggleRecording(); return; }
      const act = e.target.closest('[data-act]');
      if (act) showStageToast(key, act.dataset.act);
    });
  });

  // Header Controls Wiring
  bindCtrlGroup('ctrl-matrix', 'matrix');
  bindCtrlGroup('ctrl-cell', 'cell');
  bindCtrlGroup('ctrl-palette', 'palette');
  bindCtrlGroup('ctrl-spring', 'springPreset');
  bindCtrlGroup('ctrl-wp', 'wp', v => document.body.setAttribute('data-wp', v));
  bindCtrlGroup('ctrl-time', 'timeMode');
  bindCtrlGroup('ctrl-motion', 'reducedMotion');
  bindCtrlGroup('ctrl-sb-variant', 'sbVariant', () => rebuildSidebars());
  bindCtrlGroup('ctrl-ln-variant', 'lnVariant', () => rebuildLaunchers());
  bindCtrlGroup('ctrl-widgets', 'widgetsMode');

  // Interactive Desktop Widgets
  const timeModes = ['11:36', '22:19', 'live'];
  [{ el: w1, key: 'v1' }, { el: w2, key: 'v2' }].forEach(({ el, key }) => {
    if (!el) return;
    el.addEventListener('click', e => {
      const calDay = e.target.closest('[data-wd-cal-day]');
      if (calDay) {
        state.calSelectedDay = Number(calDay.dataset.wdCalDay);
        syncUI();
        return;
      }
      if (e.target.closest('[data-wd-dial]')) {
        const idx = WD_DIAL_MODES.indexOf(state.widgets.dialMode);
        state.widgets.dialMode = WD_DIAL_MODES[(idx + 1) % WD_DIAL_MODES.length];
        syncWidgets();
        return;
      }
      if (e.target.closest('[data-wd-weather]')) {
        state.seasonIdx = (state.seasonIdx + 1) % SEASONS.length;
        syncUI();
        return;
      }
      if (e.target.closest('[data-wd-clock]')) {
        state.timeMode = timeModes[(timeModes.indexOf(state.timeMode) + 1) % timeModes.length];
        document.querySelectorAll('#ctrl-time .ctrl-btn').forEach(b => b.classList.toggle('active', b.dataset.val === state.timeMode));
        syncUI();
        return;
      }
      const deckMedia = e.target.closest('[data-deck-media]');
      if (deckMedia) {
        const m = deckMedia.dataset.deckMedia;
        if (m === 'play') state.mediaPlaying = !state.mediaPlaying;
        else if (m === 'prev') state.trackIdx = (state.trackIdx - 1 + TRACKS.length) % TRACKS.length;
        else if (m === 'next') state.trackIdx = (state.trackIdx + 1) % TRACKS.length;
        syncUI();
      }
    });
  });

  // Export Modal Wiring (iframe-safe copy via execCommand)
  const modal = document.getElementById('export-modal');
  const codePre = document.getElementById('export-code-pre');
  const copyBtn = document.getElementById('btn-copy-tsx');

  document.getElementById('btn-export-tsx').addEventListener('click', () => {
    codePre.textContent = buildExportTsx();
    modal.classList.add('open');
  });
  document.getElementById('btn-close-modal').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
  copyBtn.addEventListener('click', () => {
    const ta = document.createElement('textarea');
    ta.value = codePre.textContent;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy TSX'; }, 1400);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      modal.classList.remove('open');
      if (springV1?.isOpen()) springV1.setOpen(false);
      if (springV2?.isOpen()) springV2.setOpen(false);
      if (sidebarV1?.isOpen()) sidebarV1.setOpen(false);
      if (sidebarV2?.isOpen()) sidebarV2.setOpen(false);
      if (launcherV1?.isOpen()) launcherV1.setOpen(false);
      if (launcherV2?.isOpen()) launcherV2.setOpen(false);
      if (bottomV1?.isOpen()) bottomV1.setOpen(false);
      if (bottomV2?.isOpen()) bottomV2.setOpen(false);
      return;
    }
    if ((e.key === '/' || (e.altKey && e.code === 'Space')) && !e.target.closest('input, textarea')) {
      e.preventDefault();
      const map = { 'c-v1': launcherV1, 'b-v1': bottomV1, 'c-v2': launcherV2, 'b-v2': bottomV2 };
      (map[activeLauncherInst.instId] || launcherV1)?.toggle();
    }
  });

  syncUI();

  // One rAF drives every shader (each throttles itself to 30fps and pauses offscreen)
  let lastNow = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, (now - lastNow) / 1000);
    lastNow = now;
    SHADERS.forEach(s => s.tick(now, dt, state.reducedMotion));
    tickVuMeter(now * 0.001);
    tickWidgetSpines(now * 0.001);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

function syncShaders() {
  const season = SEASONS[state.seasonIdx];
  const pal = PALETTES[state.palette];
  const inkC = state.palette === 'mono' ? pal.glInk : season.inkBoost;
  const paper = [0.043, 0.043, 0.063, 1];
  const mid = inkC.map((v, i) => paper[i] + (v - paper[i]) * 0.36);
  shaders.weather.forEach(s => s.set({ matrix: state.matrix, cell: state.cell, palette: [paper, [...mid, 1], [...inkC, 1]], uniforms: { scene: state.seasonIdx } }));
  shaders.hero.forEach(s => s.set({ matrix: state.matrix, cell: Math.max(2, state.cell), palette: ['transparent', [...inkC, 0.42], [...inkC, 1]], uniforms: { scene: state.seasonIdx } }));
  shaders.wave.forEach(s => s.set({ matrix: state.matrix, cell: Math.max(2, state.cell), palette: ['transparent', [...pal.glInk, 1]], uniforms: { playing: state.mediaPlaying ? 1 : 0 } }));
  const pwrMap = { quiet: [0.22, 0.45], balanced: [0.65, 1.0], perf: [1.0, 1.75] };
  const [pwrPlay, pwrSpeed] = pwrMap[state.sb.powerProfile] || [0.65, 1.0];
  shaders.sbPwr.forEach(s => s.set({ matrix: state.matrix, cell: Math.max(2, state.cell), palette: ['transparent', [...pal.glInk, 0.95]], uniforms: { playing: pwrPlay }, speed: pwrSpeed }));
  shaders.sbWave.forEach(s => s.set({ matrix: state.matrix, cell: Math.max(2, state.cell), palette: ['transparent', [...pal.glInk, 1]], uniforms: { playing: state.mediaPlaying ? 1 : 0 } }));
  shaders.mist.forEach(s => s.set({ matrix: 'blue-noise', cell: Math.max(2, state.cell), palette: ['transparent', [...pal.glInk, 1]] }));
  shaders.lnMist.forEach(s => s.set({ matrix: 'blue-noise', cell: Math.max(2, state.cell), palette: ['transparent', [...pal.glInk, 1]] }));
}

// Live Recording Timer & Clock Refresh
setInterval(() => {
  if (state.recRunning) {
    state.recSeconds = (state.recSeconds + 1) % 3600;
    const txt = `${String(Math.floor(state.recSeconds / 60)).padStart(2, '0')}:${String(state.recSeconds % 60).padStart(2, '0')}`;
    document.querySelectorAll('.rec-time-label').forEach(el => { el.textContent = txt; });
    document.querySelectorAll('.sb-rec-label').forEach(el => { el.textContent = txt; });
  }
  if (state.timeMode === 'live') {
    const timeStr = getTimeString();
    renderHtmlDitherClock(document.getElementById('clock-v1'), timeStr, { scale: 1, heightPx: 26 });
    renderHtmlDitherClock(document.getElementById('clock-v2'), timeStr, { scale: 1, heightPx: 26 });
    syncWidgets();
  }
}, 1000);

async function loadPartials() {
  if (location.protocol === 'file:') {
    document.body.innerHTML = `
      <div style="max-width:560px;margin:80px auto;padding:24px;background:#0b0c11;border-radius:12px;color:#eef1f7;font-family:Inter,sans-serif;line-height:1.55">
        <h2 style="margin:0 0 8px;font-size:16px;font-weight:600">Serve Arctic over HTTP</h2>
        <p style="margin:0 0 12px;font-size:13px;color:#989fb3">
          Because Arctic is organized into modular HTML partials under <code>partials/</code>, browsers block <code>fetch()</code> on <code>file://</code> URLs.
        </p>
        <pre style="margin:0;padding:12px;border-radius:8px;background:#060609;color:#b8c8ff;font-family:'JetBrains Mono',monospace;font-size:12px;overflow:auto">cd /home/mvk/Projects && python3 -m http.server 8000
# then open http://localhost:8000/arctic.html</pre>
      </div>`;
    return false;
  }
  const slots = [
    ['slot-header', 'partials/header-controls.html'],
    ['slot-stage-v1', 'partials/stage-v1.html'],
    ['slot-stage-v2', 'partials/stage-v2.html'],
    ['slot-loupe', 'partials/typography-loupe.html'],
    ['slot-modal', 'partials/export-modal.html']
  ];
  await Promise.all(slots.map(async ([id, url]) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
    const el = document.getElementById(id);
    if (el) el.outerHTML = await res.text();
  }));
  return true;
}

window.addEventListener('load', async () => {
  if (!(await loadPartials())) return;
  mountApp();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncUI);
  }
  // Showcase the new Bento Edge Sidebar (01) and Bottom-Edge Dock Launcher (02) on load
  setTimeout(() => {
    if (sidebarV1 && !sidebarV1.isOpen()) sidebarV1.setOpen(true);
    if (bottomV2 && !bottomV2.isOpen()) bottomV2.setOpen(true);
  }, 420);
});
