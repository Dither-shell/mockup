/**
 * =========================================================================
 * 7B. PIXORA APP LAUNCHER (EMBEDDED PIXORA-ICONS + SPRING + KEYBOARD NAV)
 * =========================================================================
 */

function getFilteredApps(key) {
  const lst = state.launcher[key];
  const q = lst.query.trim().toLowerCase();
  const cat = lst.cat;
  let list = PIXORA_APPS.filter(app => {
    if (cat === 'running') {
      if (!lst.running[app.id]) return false;
    } else if (cat !== 'all' && app.cat !== cat) {
      return false;
    }
    if (!q) return true;
    return (
      app.name.toLowerCase().includes(q) ||
      app.cmd.toLowerCase().includes(q) ||
      app.desc.toLowerCase().includes(q) ||
      app.cat.toLowerCase().includes(q) ||
      app.tags.toLowerCase().includes(q)
    );
  });
  if (cat === 'all' && !q) {
    list = [...list].sort((a, b) => Number(!!state.launcher.pinned[b.id]) - Number(!!state.launcher.pinned[a.id]));
  }
  return list;
}

const LAUNCHER_INSTANCES = [
  { instId: 'c-v1', stageKey: 'v1', mode: 'center' },
  { instId: 'b-v1', stageKey: 'v1', mode: 'bottom' },
  { instId: 'c-v2', stageKey: 'v2', mode: 'center' },
  { instId: 'b-v2', stageKey: 'v2', mode: 'bottom' }
];

function buildLauncherMarkup(instId, mode = 'center') {
  return `
    <div class="ln-mist gl-host" id="ln-mist-${instId}"></div>
    ${mode === 'center' ? '<div class="ln-bezel-line" aria-hidden="true"></div>' : ''}
    <div class="ln-body">
      <div class="ln-head">
        <span class="ln-search-ico px-slot" data-px="search" data-size="13"></span>
        <input type="text" class="ln-search" id="ln-search-${instId}" placeholder="Search Linux apps, binaries, or commands…" aria-label="Search applications" autocomplete="off" spellcheck="false" />
        <button class="ln-clear" id="ln-clear-${instId}" title="Clear search" aria-label="Clear search">
          <span class="px-slot" data-px="close" data-size="10"></span>
        </button>
        <span class="ln-count" id="ln-count-${instId}">24 apps</span>
        <span class="ln-kbd">ESC</span>
      </div>
      <div class="ln-cats" id="ln-cats-${instId}"></div>
      <div class="ln-grid" id="ln-grid-${instId}" role="listbox" aria-label="Applications"></div>
      <div class="ln-foot" id="ln-foot-${instId}"></div>
    </div>
  `;
}

function renderLauncherCats(instId, stageKey) {
  const lst = state.launcher[stageKey];
  const catsEl = document.getElementById(`ln-cats-${instId}`);
  if (!catsEl) return;
  const runCount = Object.values(lst.running).filter(Boolean).length;
  const items = [...LAUNCHER_CATS];
  if (runCount > 0) items.push({ id: 'running', label: 'Running', badge: runCount });
  catsEl.innerHTML = items.map(c => `
    <button class="ln-cat${lst.cat === c.id ? ' active' : ''}" data-cat="${c.id}">
      <span>${c.label}</span>
      ${c.badge ? `<span class="ln-cat-badge">${c.badge}</span>` : ''}
    </button>
  `).join('');
  mountFx(catsEl, '.ln-cat', { strength: 0.45 });
}

function renderLauncherFooter(instId, stageKey, apps) {
  const lst = state.launcher[stageKey];
  const foot = document.getElementById(`ln-foot-${instId}`);
  if (!foot) return;
  const app = apps[lst.selectedIdx] || apps[0];
  if (!app) {
    foot.innerHTML = `
      <div class="ln-insp">
        <div class="ln-insp-text">
          <span class="ln-insp-title">No matching application</span>
          <span class="ln-insp-desc">Try searching ghostty, zen, nvim, btop, or switch category</span>
        </div>
      </div>
      <div class="ln-actions">
        <span class="ln-kbd">↑↓←→ move · ↵ launch</span>
      </div>
    `;
    return;
  }
  const isRun = !!lst.running[app.id];
  const isPin = !!state.launcher.pinned[app.id];
  foot.innerHTML = `
    <div class="ln-insp">
      <img class="ln-insp-ico" src="${app.icon}" alt="" />
      <div class="ln-insp-text">
        <div class="ln-insp-title">
          <span>${app.name}</span>
          <span class="ln-insp-cmd" data-copy-cmd="${app.cmd}" title="Click to copy command">$ ${app.cmd}</span>
        </div>
        <span class="ln-insp-desc">${app.desc}</span>
      </div>
    </div>
    <div class="ln-actions">
      <button class="ln-btn fx${isPin ? ' is-on' : ''}" data-ln-act="pin" data-app="${app.id}" title="Pin to top & bottom dock">
        <span class="px-slot" data-px="pin" data-size="11"></span>
        <span>${isPin ? 'Pinned' : 'Pin'}</span>
      </button>
      ${isRun ? `<button class="ln-btn is-danger fx" data-ln-act="stop" data-app="${app.id}" title="Stop running process"><span>Stop</span></button>` : ''}
      <button class="ln-btn-primary fx" data-ln-act="launch" data-app="${app.id}">
        <span>Launch ↵</span>
      </button>
    </div>
  `;
  mountPixelIcons(foot);
  mountFx(foot, '.fx', { strength: 0.5 });
}

function renderLauncher(instId, stageKey) {
  const lst = state.launcher[stageKey];
  const apps = getFilteredApps(stageKey);
  if (lst.selectedIdx >= apps.length) lst.selectedIdx = Math.max(0, apps.length - 1);

  const searchEl = document.getElementById(`ln-search-${instId}`);
  const clearEl = document.getElementById(`ln-clear-${instId}`);
  const countEl = document.getElementById(`ln-count-${instId}`);
  const gridEl = document.getElementById(`ln-grid-${instId}`);
  if (!gridEl) return;

  if (searchEl && searchEl.value !== lst.query) searchEl.value = lst.query;
  if (clearEl) clearEl.classList.toggle('show', lst.query.length > 0);
  if (countEl) countEl.textContent = `${apps.length} ${apps.length === 1 ? 'app' : 'apps'}`;

  renderLauncherCats(instId, stageKey);

  if (apps.length === 0) {
    gridEl.innerHTML = `
      <div class="ln-empty">
        <span class="px-slot" data-px="search" data-size="18"></span>
        <span>No apps match “${lst.query.replace(/[<>&"]/g, '')}”</span>
        <button class="ln-btn fx" data-ln-act="clear">Reset filter</button>
      </div>
    `;
    mountPixelIcons(gridEl);
    mountFx(gridEl, '.fx', { strength: 0.45 });
  } else {
    const floorTile = ditherRamp({ edge: 'bottom', length: 6, from: 0.85, to: 0, matrix: state.matrix });
    gridEl.innerHTML = apps.map((app, i) => {
      const sel = i === lst.selectedIdx;
      const run = !!lst.running[app.id];
      const pin = !!state.launcher.pinned[app.id];
      return `
        <button class="ln-app${sel ? ' is-selected' : ''}${run ? ' is-running' : ''}${pin ? ' is-pinned' : ''}"
                data-idx="${i}" data-app-id="${app.id}" role="option" aria-selected="${sel}">
          <span class="ln-app-floor"></span>
          <span class="ln-pin-mark" title="Pinned"></span>
          <span class="ln-run-dot" title="Running"></span>
          <span class="ln-ico-wrap"><img class="ln-ico" src="${app.icon}" alt="${app.name}" /></span>
          <span class="ln-name">${app.name}</span>
          <span class="ln-exec">${app.cmd.split(' ')[0]}</span>
        </button>
      `;
    }).join('');
    gridEl.querySelectorAll('.ln-app-floor').forEach(el => applyTile(el, floorTile, Math.max(2, state.cell)));
    mountFx(gridEl, '.ln-app', { strength: 0.5 });
  }
  renderLauncherFooter(instId, stageKey, apps);
}

function renderBottomDock(stageKey) {
  const dockAppsEl = document.getElementById(`bot-dock-apps-${stageKey}`);
  if (!dockAppsEl) return;
  const lst = state.launcher[stageKey];
  const pinnedApps = PIXORA_APPS.filter(a => state.launcher.pinned[a.id]).slice(0, 6);
  const dockList = pinnedApps.length ? pinnedApps : PIXORA_APPS.slice(0, 6);
  dockAppsEl.innerHTML = dockList.map(app => `
    <button class="bot-dock-app fx${lst.running[app.id] ? ' is-running' : ''}" data-dock-app="${app.id}" title="${app.name} ($ ${app.cmd})">
      <img src="${app.icon}" alt="${app.name}" />
      <span class="bot-dock-run"></span>
    </button>
  `).join('');
  mountFx(dockAppsEl, '.bot-dock-app', { strength: 0.45 });
}

function syncStageLaunchers(stageKey) {
  renderLauncher(`c-${stageKey}`, stageKey);
  renderLauncher(`b-${stageKey}`, stageKey);
  renderBottomDock(stageKey);
  syncTopbarActiveApp(stageKey);
}

function syncLauncherSelection(instId, stageKey, scrollIntoView = false) {
  const lst = state.launcher[stageKey];
  const apps = getFilteredApps(stageKey);
  const gridEl = document.getElementById(`ln-grid-${instId}`);
  if (!gridEl) return;
  gridEl.querySelectorAll('.ln-app').forEach((btn, idx) => {
    const sel = idx === lst.selectedIdx;
    btn.classList.toggle('is-selected', sel);
    btn.setAttribute('aria-selected', String(sel));
    if (sel && scrollIntoView) btn.scrollIntoView({ block: 'nearest' });
  });
  renderLauncherFooter(instId, stageKey, apps);
}

function syncTopbarActiveApp(key) {
  const lst = state.launcher[key];
  const app = lst.activeId ? PIXORA_MAP[lst.activeId] : null;
  if (key === 'v1') {
    const idEl = document.getElementById('v1-active-id');
    const nameEl = document.getElementById('v1-active-name');
    const icoEl = document.getElementById('v1-active-ico');
    if (app) {
      if (idEl) idEl.textContent = `$ ${app.cmd}`;
      if (nameEl) nameEl.textContent = app.name;
      if (icoEl) { icoEl.src = app.icon; icoEl.classList.add('show'); }
    } else {
      if (idEl) idEl.textContent = 'io.github.mvkweb.Polaris';
      if (nameEl) nameEl.textContent = 'Polaris';
      if (icoEl) icoEl.classList.remove('show');
    }
  } else if (key === 'v2') {
    const wsLabel = document.getElementById('ws-label');
    if (wsLabel) wsLabel.textContent = app ? `Workspace ${state.workspace} · ${app.name}` : `Workspace ${state.workspace}`;
  }
}

function launchApp(stageKey, appId, keepOpen = false) {
  const app = PIXORA_MAP[appId];
  if (!app) return;
  const lst = state.launcher[stageKey];
  lst.running[app.id] = true;
  lst.activeId = app.id;
  syncStageLaunchers(stageKey);
  showStageToast(stageKey, `Launched ${app.name} · $ ${app.cmd}`, app.icon);
  if (!keepOpen) {
    const cCtrl = stageKey === 'v1' ? launcherV1 : launcherV2;
    const bCtrl = stageKey === 'v1' ? bottomV1 : bottomV2;
    setTimeout(() => {
      if (cCtrl?.isOpen()) cCtrl.setOpen(false);
      if (bCtrl?.isOpen()) bCtrl.setOpen(false);
    }, state.reducedMotion ? 0 : 120);
  }
}

function createLauncherSpring({ instId, stageKey, shellEl, scrimEl, buttonEl, logoBtnEl, onOpen }) {
  let open = false, target = 0, pos = 0, vel = 0, rafId = null, lastTs = 0;
  const bodyEl = shellEl.querySelector('.ln-body');

  function apply(p) {
    shellEl.style.visibility = p > 0.002 ? 'visible' : 'hidden';
    shellEl.style.opacity = clamp01(p * 2.2).toFixed(3);
    const scale = 0.92 + 0.08 * p;
    const dy = (1 - p) * 16;
    shellEl.style.transform = `translate3d(-50%, calc(-50% + ${dy.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`;
    if (bodyEl) {
      const k = Math.round(clamp01(p * 1.18) * 16);
      if (bodyEl._k !== k) {
        bodyEl._k = k;
        if (k >= 16) clearMask(bodyEl);
        else applyTile(bodyEl, ditherMask(k / 16, 'bayer4'), 2);
      }
    }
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
    apply(pos);
    if (Math.abs(pos - target) < 0.001 && Math.abs(vel) < 0.004) {
      pos = target; vel = 0; apply(pos); rafId = null;
      if (target === 0) shellEl.classList.remove('is-open');
    } else rafId = requestAnimationFrame(step);
  }

  function setOpen(next) {
    open = next; target = open ? 1 : 0;
    shellEl.style.zIndex = open ? '34' : '31';
    if (open) {
      activeLauncherInst = { instId, stageKey };
      onOpen?.();
      renderLauncher(instId, stageKey);
      shellEl.classList.add('is-open');
      requestAnimationFrame(() => {
        const inp = document.getElementById(`ln-search-${instId}`);
        if (inp) inp.focus({ preventScroll: true });
      });
    }
    scrimEl.classList.toggle('active', open);
    buttonEl?.classList.toggle('active', open);
    logoBtnEl?.classList.toggle('active', open);
    const span = buttonEl?.querySelector('span:last-child');
    if (span) span.textContent = open ? 'Close Center' : 'Center Launcher';
    if (state.reducedMotion) {
      pos = target; vel = 0; apply(pos);
      if (!open) shellEl.classList.remove('is-open');
      return;
    }
    if (!rafId) { lastTs = performance.now(); rafId = requestAnimationFrame(step); }
  }

  apply(0);
  return { toggle: () => setOpen(!open), setOpen, isOpen: () => open };
}

function createBottomLauncherSpring({ instId, stageKey, shellEl, drawerEl, scrimEl, buttonEl, triggerBtnEl, closedW, openW, closedH, openH, closedLabel, onOpen }) {
  let open = false, target = 0, pw = 0, vw = 0, ph = 0, vh = 0, rafId = null, lastTs = 0;

  function apply() {
    const stage = shellEl.closest('.desktop-stage');
    const maxStageW = (stage?.clientWidth || 900) - 24;
    const maxStageH = (stage?.clientHeight || 560) - 56;
    const effOpenW = Math.min(openW, maxStageW);
    const effOpenH = Math.min(openH, maxStageH);
    const curW = Math.max(closedW * 0.94, closedW + (effOpenW - closedW) * pw);
    const curH = Math.max(closedH * 0.94, closedH + (effOpenH - closedH) * ph);

    shellEl.style.width = `${curW.toFixed(1)}px`;
    shellEl.style.height = `${curH.toFixed(1)}px`;

    const alpha = Math.max(0, Math.min(1, (ph - 0.14) / 0.72));
    drawerEl.style.opacity = alpha.toFixed(3);
    const scale = 0.96 + 0.04 * Math.min(1.02, ph);
    drawerEl.style.transform = `scale(${scale.toFixed(4)})`;
  }

  function step(now) {
    let rem = Math.min(0.08, (now - lastTs) / 1000 || 0.016);
    lastTs = now;
    const preset = SPRING_PRESETS[state.springPreset];
    const cfgW = target === 1 ? preset.openW : preset.closeW;
    const cfgH = target === 1 ? preset.openH : preset.closeH;
    while (rem > 0) {
      const dt = Math.min(0.016, rem);
      rem -= dt;
      vw += ((-cfgW.k * (pw - target) - cfgW.d * vw) / cfgW.m) * dt;
      pw += vw * dt;
      vh += ((-cfgH.k * (ph - target) - cfgH.d * vh) / cfgH.m) * dt;
      ph += vh * dt;
      if (target === 0 && pw < 0) { pw = 0; vw *= -0.1; }
      if (target === 0 && ph < 0) { ph = 0; vh *= -0.1; }
    }
    apply();
    const doneW = Math.abs(pw - target) < 0.0015 && Math.abs(vw) < 0.004;
    const doneH = Math.abs(ph - target) < 0.0015 && Math.abs(vh) < 0.004;
    if (doneW && doneH) {
      pw = target; ph = target; vw = 0; vh = 0;
      apply();
      rafId = null;
      if (target === 0) shellEl.classList.remove('is-open');
    } else {
      rafId = requestAnimationFrame(step);
    }
  }

  function setOpen(next) {
    open = next;
    target = open ? 1 : 0;
    if (shellEl.parentElement) shellEl.parentElement.style.zIndex = open ? '34' : '31';
    if (open) {
      activeLauncherInst = { instId, stageKey };
      onOpen?.();
      renderLauncher(instId, stageKey);
      shellEl.classList.add('is-open');
      drawerEl.classList.add('interactive');
      requestAnimationFrame(() => {
        const inp = document.getElementById(`ln-search-${instId}`);
        if (inp) inp.focus({ preventScroll: true });
      });
    } else {
      drawerEl.classList.remove('interactive');
    }
    scrimEl.classList.toggle('active', open);
    buttonEl?.classList.toggle('active', open);
    triggerBtnEl?.classList.toggle('active', open);
    const span = buttonEl?.querySelector('span:last-child');
    if (span) span.textContent = open ? `Close ${closedLabel.split(' ')[1]}` : closedLabel;
    const trigLbl = triggerBtnEl?.querySelector('.bot-trig-label');
    if (trigLbl) trigLbl.textContent = open ? 'Close' : 'Apps';
    if (state.reducedMotion) {
      pw = target; ph = target; vw = 0; vh = 0;
      apply();
      if (!open) shellEl.classList.remove('is-open');
      return;
    }
    if (!rafId) { lastTs = performance.now(); rafId = requestAnimationFrame(step); }
  }

  apply();
  window.addEventListener('resize', apply);
  return { toggle: () => setOpen(!open), setOpen, isOpen: () => open };
}
