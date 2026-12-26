/* ========================================================
   CUENTA REGRESIVA & ORQUESTADOR DE ETAPAS DEL GRAN DÍA
   Hora oficial: Tepic, Puga, Nayarit (UTC-7)
   Vista previa manual: ?preview=hoy | ceremonia | fiesta | casados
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

  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  let activeStage = 'before';
  let timerId = null;
  let lastSecStr = '';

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
      }
    }
  }

  function applyStageIfChanged(stage, isPreview) {
    if (stage === activeStage || stage === 'before') return;
    activeStage = stage;
    if (typeof window.applyCelebrationStage === 'function') {
      window.applyCelebrationStage(stage, { isPreview });
    }
  }

  if (previewStage) {
    if (previewStage === 'hoy') {
      const simulatedEnd = Date.now() + (5 * 3600 + 24 * 60 + 18) * 1000;
      renderDigits(simulatedEnd - Date.now());
      timerId = setInterval(() => renderDigits(simulatedEnd - Date.now()), 1000);
    }
    applyStageIfChanged(previewStage, true);
    return;
  }

  function updateCountdown() {
    const now = Date.now();
    const stage = detectCurrentStage(now, ts);

    if (stage === 'before' || stage === 'hoy') {
      renderDigits(ts.ceremony - now);
    }

    applyStageIfChanged(stage, false);

    if (stage === 'casados' && timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  timerId = setInterval(updateCountdown, 1000);
  updateCountdown();
}
