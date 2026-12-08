/**
 * =========================================================================
 * 6b. FIXED LEFT-EDGE WORKSPACE BAR
 * Slim always-visible rail flush to the left bezel: workspaces on top,
 * pinned apps below. Shares state.workspace with the v2 topbar dots.
 * =========================================================================
 */
function renderWsBar(key) {
  const list = document.getElementById(`ws-bar-list-${key}`);
  const pins = document.getElementById(`ws-bar-pins-${key}`);
  if (!list || !pins) return;

  list.innerHTML = WORKSPACES.map(ws => {
    const active = ws.id === state.workspace;
    const wins = Math.min(3, ws.apps.length);
    return `
      <button class="ws-bar-ws fx${active ? ' active' : ''}${ws.apps.length ? '' : ' empty'}" role="tab" aria-selected="${active}"
        data-ws-go="${ws.id}" data-tip="${ws.id} · ${ws.name}${ws.apps.length ? ` · ${ws.apps.length} win` : ' · empty'}" aria-label="Workspace ${ws.id} ${ws.name}">
        <span class="ws-bar-fill"></span>
        <span class="dither-clock ws-bar-num" data-dnum="${ws.id}"></span>
        <span class="ws-bar-wins">${'<i></i>'.repeat(wins)}</span>
      </button>`;
  }).join('');

  const lst = state.launcher[key];
  const pinned = PIXORA_APPS.filter(a => state.launcher.pinned[a.id]).slice(0, 6);
  pins.innerHTML = pinned.map(app => `
    <button class="ws-bar-app fx${lst.running[app.id] ? ' is-running' : ''}${lst.activeId === app.id ? ' is-active' : ''}"
      data-ws-app="${app.id}" data-tip="${app.name}" aria-label="${app.name}">
      <span class="ws-bar-run"></span>
      <img src="${app.icon}" alt="" />
    </button>`).join('');

  const m = state.matrix;
  list.querySelectorAll('.ws-bar-fill').forEach(el => applyTile(el, ditherMask(0.5, m), Math.max(1, state.cell)));
  list.querySelectorAll('[data-dnum]').forEach(el => renderHtmlDitherClock(el, el.dataset.dnum, { heightPx: 11 }));
  mountFx(list, '.ws-bar-ws', { strength: 0.45 });
  mountFx(pins, '.ws-bar-app', { strength: 0.45 });
  placeWsBarEdge(key);
}

/** Slide the bezel indicator to the active workspace. */
function placeWsBarEdge(key) {
  const bar = document.getElementById(`ws-bar-${key}`);
  const active = bar?.querySelector('.ws-bar-ws.active');
  if (!bar || !active) return;
  let edge = bar.querySelector('.ws-bar-edge');
  if (!edge) {
    edge = document.createElement('span');
    edge.className = 'ws-bar-edge';
    bar.appendChild(edge);
  }
  const r = active.getBoundingClientRect(), b = bar.getBoundingClientRect();
  if (!b.height) return;
  edge.style.top = `${r.top - b.top + r.height / 2}px`;
}

function syncWsBar() {
  renderWsBar('v1');
  renderWsBar('v2');
  const dots = document.getElementById('ws-dots-v2');
  if (dots) {
    dots.querySelectorAll('.ws-dot').forEach(d => {
      d.classList.toggle('active', Number(d.dataset.ws) === state.workspace);
    });
  }
}

function wsSwitch(key, id) {
  const ws = WORKSPACES.find(w => w.id === id);
  if (!ws || id === state.workspace) return;
  state.workspace = id;
  syncUI();
  const app = ws.apps[0] ? PIXORA_MAP[ws.apps[0]] : null;
  showStageToast(key, `Workspace ${id} · ${ws.name}`, app?.icon || null);
}

function wireWsBar(key) {
  const bar = document.getElementById(`ws-bar-${key}`);
  if (!bar) return;

  const tip = document.createElement('span');
  tip.className = 'ws-bar-tip';
  bar.appendChild(tip);

  bar.addEventListener('click', e => {
    const ws = e.target.closest('[data-ws-go]');
    if (ws) { wsSwitch(key, Number(ws.dataset.wsGo)); return; }
    const app = e.target.closest('[data-ws-app]');
    if (app) launchApp(key, app.dataset.wsApp);
  });

  bar.addEventListener('pointerover', e => {
    const el = e.target.closest('[data-tip]');
    if (!el) return;
    tip.textContent = el.dataset.tip;
    const r = el.getBoundingClientRect(), b = bar.getBoundingClientRect();
    tip.style.top = `${r.top - b.top + r.height / 2}px`;
    tip.classList.add('show');
  });
  bar.addEventListener('pointerleave', () => tip.classList.remove('show'));
  new ResizeObserver(() => placeWsBarEdge(key)).observe(bar);

  // Scroll on the bar cycles workspaces, like most tiling WM bars
  bar.addEventListener('wheel', e => {
    if (!e.target.closest('.ws-bar-list')) return;
    e.preventDefault();
    const ids = WORKSPACES.map(w => w.id);
    const i = ids.indexOf(state.workspace);
    wsSwitch(key, ids[(i + (e.deltaY > 0 ? 1 : -1) + ids.length) % ids.length]);
  }, { passive: false });
}
