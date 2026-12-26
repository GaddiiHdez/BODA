/* ========================================================
   CUENTA REGRESIVA FLOTANTE ACOPLABLE & ORQUESTADOR DE ETAPAS
   - Flota centrada abajo con brillo dorado mientras estás arriba
   - Se acopla automáticamente en su sección al hacer scroll
   - Hora oficial: Tepic, Puga, Nayarit (UTC-7)
   - Vista previa manual: ?preview=hoy | ceremonia | fiesta | casados
======================================================== */

function getWeddingTimestamps() {
  return {
    dayStart: new Date('2026-12-26T00:00:00-07:00').getTime(),
    ceremony: new Date('2026-12-26T17:00:00-07:00').getTime(),
    reception: new Date('2026-12-26T18:00:00-07:00').getTime(),
    newlyweds: new Date('2026-12-27T05:00:00-07:00').getTime()
  };
}

function resolvePreviewStage() {
  const params = new URLSearchParams(window.location.search);
  const raw = (params.get('preview') || '').toLowerCase();
  if (raw === 'boda') return 'ceremonia';
  if (['hoy', 'ceremonia', 'fiesta', 'casados'].includes(raw)) return raw;
  return null;
}

function detectCurrentStage(now, ts) {
  if (now >= ts.newlyweds) return 'casados';
  if (now >= ts.reception) return 'fiesta';
  if (now >= ts.ceremony) return 'ceremonia';
  if (now >= ts.dayStart) return 'hoy';
  return 'before';
}

function initCountdown() {
  const ts = getWeddingTimestamps();
  const previewStage = resolvePreviewStage();

  const stageWrap = document.getElementById('countdownGalaStage');
  const grid = document.querySelector('#countdown-sec .countdown-grid');
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const muteBtn = document.getElementById('countdownMuteBtn');

  let activeStage = 'before';
  let timerId = null;
  let lastSecStr = '';
  let tickFlip = false;
  let dockingRaf = null;
  let isTickMuted = false;

  try {
    isTickMuted = localStorage.getItem('countdown_tick_muted') === '1';
  } catch (err) {
    isTickMuted = false;
  }

  function syncMuteButton() {
    if (!muteBtn) return;
    muteBtn.classList.toggle('is-muted', isTickMuted);
    muteBtn.setAttribute('aria-pressed', String(isTickMuted));
    muteBtn.title = isTickMuted ? 'Activar sonido del segundero' : 'Silenciar segundero';
    muteBtn.setAttribute('aria-label', muteBtn.title);
  }

  if (muteBtn) {
    syncMuteButton();
    muteBtn.addEventListener('click', () => {
      isTickMuted = !isTickMuted;
      syncMuteButton();
      try {
        localStorage.setItem('countdown_tick_muted', isTickMuted ? '1' : '0');
      } catch (err) {}
    });
  }

  // Mantiene el contador flotante en toda la invitación; solo desaparece / vuelve a su sitio
  // mientras la sección original del contador (#countdownGalaStage) está visible en pantalla.
  function updateDockPosition() {
    dockingRaf = null;
    if (!stageWrap || !grid) return;

    if (activeStage !== 'before' && activeStage !== 'hoy') {
      grid.classList.remove('is-floating');
      document.body.classList.remove('countdown-floating');
      return;
    }

    const rect = stageWrap.getBoundingClientRect();
    const originalVisibleInViewport = rect.top < window.innerHeight - 30 && rect.bottom > 70;
    const shouldFloat = !originalVisibleInViewport;

    grid.classList.toggle('is-floating', shouldFloat);
    document.body.classList.toggle('countdown-floating', shouldFloat);
  }

  function scheduleDockCheck() {
    if (dockingRaf) return;
    dockingRaf = requestAnimationFrame(updateDockPosition);
  }

  window.addEventListener('scroll', scheduleDockCheck, { passive: true });
  window.addEventListener('resize', scheduleDockCheck, { passive: true });

  function pulseDigit(el) {
    if (!el) return;
    el.classList.remove('digit-tick');
    void el.offsetWidth;
    el.classList.add('digit-tick');
  }

  function renderDigits(distance) {
    if (distance <= 0) {
      if (daysEl) daysEl.textContent = '00';
      if (hoursEl) hoursEl.textContent = '00';
      if (minutesEl) minutesEl.textContent = '00';
      if (secondsEl) secondsEl.textContent = '00';
      return;
    }

    const d = Math.floor(distance / (1000 * 60 * 60 * 24));
    const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((distance % (1000 * 60)) / 1000);
    const secStr = String(s).padStart(2, '0');

    if (daysEl) daysEl.textContent = String(d).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(h).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(m).padStart(2, '0');
    if (secondsEl) {
      secondsEl.textContent = secStr;
      if (secStr !== lastSecStr) {
        lastSecStr = secStr;
        pulseDigit(secondsEl);
        tickFlip = !tickFlip;
        if (!isTickMuted && typeof window.playClockTick === 'function') {
          window.playClockTick(tickFlip);
        }
      }
    }
  }

  function applyStageIfChanged(stage, isPreview, fromLiveTick) {
    if (stage === activeStage || stage === 'before') return;
    activeStage = stage;
    updateDockPosition();
    if (typeof window.applyCelebrationStage === 'function') {
      window.applyCelebrationStage(stage, { isPreview, fromLiveTick });
    }
  }

  if (previewStage) {
    if (previewStage === 'hoy') {
      const simulatedEnd = Date.now() + (5 * 3600 + 24 * 60 + 18) * 1000;
      renderDigits(simulatedEnd - Date.now());
      timerId = setInterval(() => renderDigits(simulatedEnd - Date.now()), 1000);
    }
    applyStageIfChanged(previewStage, true, false);
    updateDockPosition();
    return;
  }

  let firstCheck = true;

  function updateCountdown() {
    const now = Date.now();
    const stage = detectCurrentStage(now, ts);

    if (stage === 'before' || stage === 'hoy') {
      renderDigits(ts.ceremony - now);
    }

    const crossedInLive = !firstCheck && (activeStage === 'before' || activeStage === 'hoy') && stage === 'ceremonia';
    firstCheck = false;
    applyStageIfChanged(stage, false, crossedInLive);

    if (stage === 'casados' && timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  timerId = setInterval(updateCountdown, 1000);
  updateCountdown();
  updateDockPosition();
}
