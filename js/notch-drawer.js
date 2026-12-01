/**
 * =========================================================================
 * 5. POLARIS EXPANDED DRAWER MARKUP & CALENDAR
 * =========================================================================
 */
function buildDrawerMarkup(key) {
  return `
    <!-- LEFT COLUMN: LIVE WEBGL WEATHER & SEASONS HERO -->
    <div class="weather-hero spring-item" data-stagger="0">
      <div class="gl-host" id="weather-gl-${key}"></div>
      <div class="weather-hero-vignette"></div>
      <div class="wh-fade"></div>

      <div class="flex items-start justify-between gap-2">
        <div class="flex flex-col">
          <span class="font-mono-tech text-[9.5px] tracking-[0.06em] text-white/60">BUCHAREST · RO</span>
          <span class="text-[13px] font-semibold text-[#f4f6fb] mt-0.5 exp-season-title">Winter Snow</span>
        </div>
        <span class="font-mono-tech text-[9px] px-1.5 py-0.5 rounded bg-black/55 text-white/75">
          GLSL · <span class="exp-matrix-tag">bayer4</span>
        </span>
      </div>

      <div class="flex flex-col gap-2.5 mt-auto">
        <div class="flex items-end justify-between gap-2">
          <div class="dither-clock size-hero exp-hero-temp"></div>
          <div class="flex flex-col items-end font-mono-tech text-[9.5px] text-white/75 leading-[1.35]">
            <span>Feels <strong class="text-white/95 exp-feels">-8°C</strong></span>
            <span class="inline-flex items-center gap-1"><span class="px-slot" data-px="wind" data-size="10"></span><span class="exp-wind">11 km/h</span></span>
            <span class="inline-flex items-center gap-1"><span class="px-slot" data-px="drop" data-size="10"></span><span class="exp-hum">82%</span></span>
          </div>
        </div>

        <div class="flex flex-wrap gap-1 pt-1">
          ${SEASONS.map(s => `
            <button class="season-chip" data-season="${s.id}">
              <span class="px-slot" data-px="${s.ico}" data-size="9"></span>
              <span>${s.short}</span>
            </button>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- RIGHT COLUMN: AUDIO WAVEFORM DECK + CALENDAR & POLARIS SWITCHES -->
    <div class="drawer-right">
      <div class="p-card media-card spring-item" data-stagger="1">
        <div class="flex items-center justify-between gap-2">
          <div class="flex flex-col min-w-0 leading-[1.2]">
            <span class="text-[12px] font-semibold text-[#f2f4fa] truncate exp-track-title">Iron Armor</span>
            <span class="font-mono-tech text-[9.5px] text-[#7a8094] truncate exp-track-artist">YooloBot XP</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button class="media-btn exp-prev" title="Previous"><span class="px-slot" data-px="prev" data-size="10"></span></button>
            <button class="media-btn play exp-play" title="Play / Pause"><span class="px-slot exp-play-ico" data-px="pause" data-size="10"></span></button>
            <button class="media-btn exp-next" title="Next"><span class="px-slot" data-px="next" data-size="10"></span></button>
          </div>
        </div>

        <div class="media-wave-box">
          <div class="gl-host" id="wave-gl-${key}"></div>
        </div>

        <div class="flex items-center gap-2">
          <div data-slider="scrub" aria-label="Scrub track"></div>
          <span class="font-mono-tech text-[9.5px] text-[#7a8094] exp-track-dur">2:48</span>
        </div>
      </div>

      <div class="drawer-bottom-split">
        <!-- Compact December 2026 Calendar -->
        <div class="p-card p-2.5 flex flex-col gap-1.5 spring-item" data-stagger="2">
          <div class="flex items-center justify-between mb-1">
            <span class="text-[11px] font-semibold text-[#eceff8] exp-cal-month">December 2026</span>
            <div class="flex items-center gap-1">
              <button class="media-btn exp-cal-prev" style="width:18px;height:18px;"><span class="px-slot" data-px="chevL" data-size="9"></span></button>
              <button class="media-btn exp-cal-next" style="width:18px;height:18px;"><span class="px-slot" data-px="chevR" data-size="9"></span></button>
            </div>
          </div>
          <div class="cal-grid exp-cal-grid"></div>
          <span class="font-mono-tech text-[9px] text-[#6d7388] mt-auto truncate exp-cal-foot">Tue, Dec 1 · Today</span>
        </div>

        <!-- Polaris Switches + Mini Sliders -->
        <div class="p-card p-2.5 flex flex-col justify-between gap-2 spring-item" data-stagger="3">
          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between">
              <span class="text-[10.5px] text-[#cfd5e6] inline-flex items-center gap-1.5">
                <span class="px-slot accent-color" data-px="wifi" data-size="10"></span>Wi-Fi
              </span>
              <button class="p-switch exp-sw" data-sw="wifi"><span class="p-switch-fill"></span><span class="p-switch-knob"></span></button>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-[10.5px] text-[#cfd5e6] inline-flex items-center gap-1.5">
                <span class="px-slot accent-color" data-px="cable" data-size="10"></span>Patch
              </span>
              <button class="p-switch exp-sw" data-sw="patch"><span class="p-switch-fill"></span><span class="p-switch-knob"></span></button>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-[10.5px] text-[#cfd5e6] inline-flex items-center gap-1.5">
                <span class="px-slot accent-color" data-px="bell" data-size="10"></span>Quiet
              </span>
              <button class="p-switch exp-sw" data-sw="quiet"><span class="p-switch-fill"></span><span class="p-switch-knob"></span></button>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-[10.5px] text-[#cfd5e6] inline-flex items-center gap-1.5">
                <span class="px-slot text-[#ef626a]" data-px="recDot" data-size="10"></span>REC
              </span>
              <button class="p-switch exp-sw-rec"><span class="p-switch-fill"></span><span class="p-switch-knob"></span></button>
            </div>
          </div>

          <div class="flex flex-col gap-1.5 pt-1">
            <div class="flex items-center gap-1.5">
              <span class="px-slot text-[#7f8699]" data-px="volume" data-size="10"></span>
              <div data-slider="vol" aria-label="Volume"></div>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="px-slot text-[#7f8699]" data-px="sun" data-size="10"></span>
              <div data-slider="sun" aria-label="Brightness"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCalendars() {
  const base = new Date(2026, 11 + state.calMonthOffset, 1); // Dec 2026
  const y = base.getFullYear(), m = base.getMonth();
  const monthName = base.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const firstDow = (new Date(y, m, 1).getDay() + 6) % 7; // Mon=0
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const prevDays = new Date(y, m, 0).getDate();
  const isCurrentMonth = (y === 2026 && m === 11);

  let html = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span class="cal-head">${d}</span>`).join('');
  for (let i = firstDow - 1; i >= 0; i--) {
    html += `<span class="cal-day muted">${prevDays - i}</span>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = isCurrentMonth && d === 1;
    const isSel = d === state.calSelectedDay;
    html += `<button class="cal-day${isToday ? ' today' : ''}${isSel ? ' selected' : ''}" data-day="${d}">${d}</button>`;
  }
  const totalCells = firstDow + daysInMonth;
  const rem = (7 - (totalCells % 7)) % 7;
  for (let n = 1; n <= rem; n++) {
    html += `<span class="cal-day muted">${n}</span>`;
  }

  document.querySelectorAll('.exp-cal-month').forEach(el => { el.textContent = monthName; });
  document.querySelectorAll('.exp-cal-grid').forEach(el => { el.innerHTML = html; });
  const note = isCurrentMonth && state.calSelectedDay === 1
    ? 'Tue, Dec 1 · Today'
    : `${base.toLocaleString('en-US', { month: 'short' })} ${state.calSelectedDay}, ${y}`;
  document.querySelectorAll('.exp-cal-foot').forEach(el => { el.textContent = note; });
}

/**
 * =========================================================================
 * 7. DUAL-AXIS SPRING MORPH & RIGHT-EDGE SIDEBAR PHYSICS
 * =========================================================================
 */
function createDualSpring({ shellEl, drawerEl, scrimEl, buttonEl, sideEls, closedW, openW, closedH, openH, isFloating, onOpen }) {
  let open = false, target = 0;
  let pw = 0, vw = 0, ph = 0, vh = 0;
  let rafId = null, lastTs = 0;
  const items = () => drawerEl.querySelectorAll('.spring-item');

  function apply() {
    const maxStageW = (shellEl.closest('.desktop-stage')?.clientWidth || 900) - 24;
    const effOpenW = Math.min(openW, maxStageW);
    const curW = Math.max(closedW * 0.94, closedW + (effOpenW - closedW) * pw);
    const curH = Math.max(closedH * 0.94, closedH + (openH - closedH) * ph);

    shellEl.style.width = `${curW.toFixed(1)}px`;
    shellEl.style.height = `${curH.toFixed(1)}px`;

    const drawerAlpha = Math.max(0, Math.min(1, (ph - 0.14) / 0.72));
    drawerEl.style.opacity = drawerAlpha.toFixed(3);
    const scale = 0.96 + 0.04 * Math.min(1.02, ph);
    drawerEl.style.transform = `scale(${scale.toFixed(4)})`;

    items().forEach(el => {
      const st = Number(el.dataset.stagger || 0);
      const local = Math.max(0, Math.min(1.02, (ph - 0.12 - st * 0.06) / (0.88 - st * 0.06)));
      el.style.opacity = Math.max(0, Math.min(1, local)).toFixed(3);
      el.style.transform = `translate3d(0, ${((1 - local) * 10).toFixed(2)}px, 0)`;
    });
  }

  function step(now) {
    const dt = Math.min(0.028, (now - lastTs) / 1000 || 0.016);
    lastTs = now;
    const preset = SPRING_PRESETS[state.springPreset];
    const cfgW = target === 1 ? preset.openW : preset.closeW;
    const cfgH = target === 1 ? preset.openH : preset.closeH;

    vw += ((-cfgW.k * (pw - target) - cfgW.d * vw) / cfgW.m) * dt;
    pw += vw * dt;
    vh += ((-cfgH.k * (ph - target) - cfgH.d * vh) / cfgH.m) * dt;
    ph += vh * dt;

    if (target === 0 && pw < 0) { pw = 0; vw *= -0.1; }
    if (target === 0 && ph < 0) { ph = 0; vh *= -0.1; }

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

    if (open) {
      if (onOpen) onOpen();
      shellEl.classList.add('is-open');
      drawerEl.classList.add('interactive');
    } else {
      drawerEl.classList.remove('interactive');
    }

    scrimEl.classList.toggle('active', open);
    sideEls.forEach(s => s && s.classList.toggle('faded', open));
    if (buttonEl) {
      const label = buttonEl.querySelector('span:last-child');
      if (label) label.textContent = open ? (isFloating ? 'Close Island' : 'Close Notch') : (isFloating ? 'Spring Island' : 'Spring Notch');
    }

    if (state.reducedMotion) {
      pw = target; ph = target; vw = 0; vh = 0;
      apply();
      if (target === 0) shellEl.classList.remove('is-open');
      return;
    }

    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  apply();
  window.addEventListener('resize', apply);
  return { toggle: () => setOpen(!open), setOpen, isOpen: () => open };
}
