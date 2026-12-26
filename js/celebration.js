/* ========================================================
   EXPERIENCIA «MODO GRAN DÍA» · OPCIÓN C REFINADA
   - Cortinilla centrada con blur atmosférico (sin doble texto detrás)
   - Efectos de sonido cristalinos vía Web Audio API (sin archivos extra)
   - Lluvia de estrellas de luz 4 puntas y destellos champagne (60 FPS)
   - Animación clímax 3→2→1→00 del contador hacia Tarjeta de Gala
   - Galería en vivo activa desde las 6:00 PM (fiesta y casados)
======================================================== */

const STAGE_CONTENT = {
  hoy: {
    heroBadge: '¡Hoy es el Gran Día!',
    bodyClass: 'stage-hoy'
  },
  ceremonia: {
    heroBadge: 'Hoy nos casamos',
    curtainEyebrow: '26 · DICIEMBRE · 2026 · 5:00 PM',
    curtainTitle: '¡Llegó el Gran Día!',
    curtainSub: 'En este momento comienza nuestra ceremonia religiosa',
    cardPill: 'En este momento · 5:00 PM',
    cardTitle: '¡Llegó el Gran Día!',
    cardMessage: 'Nos estamos dando el «Sí» en la Parroquia Inmaculada Concepción. ¡Gracias por acompañarnos!',
    cardActions: [
      { label: 'Cómo llegar a la Iglesia', href: 'https://maps.google.com/?q=Parroquia+Inmaculada+Concepcion', cls: 'btn btn-gold', external: true },
      { label: 'Subir tus fotos', href: '#photos', cls: 'btn btn-outline-gold', external: false }
    ],
    floatingLabel: 'Subir fotos',
    floatingHref: '#photos'
  },
  fiesta: {
    heroBadge: '¡A celebrar juntos!',
    curtainEyebrow: '26 · DICIEMBRE · 2026 · 6:00 PM',
    curtainTitle: '¡Hora de Celebrar!',
    curtainSub: 'Los esperamos en Casino El Campesino para brindar juntos',
    cardPill: 'Recepción en vivo',
    cardTitle: '¡A Celebrar!',
    cardMessage: 'Cena, brindis, música y baile en Casino El Campesino. Captura cada instante y compártelo en nuestra galería en vivo.',
    cardActions: [
      { label: 'Cómo llegar al Salón', href: 'https://maps.google.com/?q=Casino+El+Campesino', cls: 'btn btn-gold', external: true },
      { label: 'Ver galería en vivo', href: '#liveGallerySection', cls: 'btn btn-olive-gold', external: false }
    ],
    floatingLabel: 'Galería en vivo',
    floatingHref: '#liveGallerySection'
  },
  casados: {
    heroBadge: '¡Recién Casados!',
    curtainEyebrow: 'ALEXIS & ESTEFANÍA',
    curtainTitle: '¡Recién Casados!',
    curtainSub: 'Gracias por llenar nuestro gran día de amor y alegría',
    cardPill: '¡Gracias por acompañarnos!',
    cardTitle: '¡Recién Casados!',
    cardMessage: 'Vivimos el día más feliz de nuestras vidas. Explora y sube tus recuerdos a nuestra galería compartida.',
    cardActions: [
      { label: 'Ver Galería de Fotos', href: '#liveGallerySection', cls: 'btn btn-gold', external: false },
      { label: 'Subir más fotos', href: '#photos', cls: 'btn btn-outline-gold', external: false }
    ],
    floatingLabel: 'Galería',
    floatingHref: '#liveGallerySection'
  }
};

let celebrationBurstRunning = false;
let galaAudioCtx = null;
let audioUnlockedByGesture = false;
let cachedWatchNoiseBuffer = null;

// Marca interacción del usuario para habilitar efectos Web Audio sin advertencias del navegador
function bindAudioGestureUnlock() {
  if (bindAudioGestureUnlock.done) return;
  bindAudioGestureUnlock.done = true;
  const unlock = () => {
    audioUnlockedByGesture = true;
    getGalaAudioContext();
  };
  document.addEventListener('pointerdown', unlock, { once: true, passive: true });
  document.addEventListener('keydown', unlock, { once: true, passive: true });
}
bindAudioGestureUnlock();

// --- EFECTOS DE SONIDO SINTETIZADOS (RELOJ MECÁNICO VINTAGE & ARPA CRISTALINA) ---
function getGalaAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!galaAudioCtx) {
    try {
      galaAudioCtx = new AudioCtx();
    } catch (_) {
      return null;
    }
  }
  if (galaAudioCtx.state === 'suspended' && audioUnlockedByGesture) {
    galaAudioCtx.resume().catch(() => {});
  }
  return galaAudioCtx;
}

function getWatchNoiseBuffer(ctx) {
  if (cachedWatchNoiseBuffer && cachedWatchNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedWatchNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.045);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Ruido con decaimiento natural rápido para simular escape mecánico metálico
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.0055));
  }
  cachedWatchNoiseBuffer = buffer;
  return buffer;
}

function isAudioMutedByUser() {
  const bg = document.getElementById('weddingAudio');
  return bg ? bg.volume === 0 : false;
}

// Tic-tac orgánico de reloj mecánico / vintage (escape de áncora + resonancia de caja)
function playClockTick(isTock = false) {
  if (!audioUnlockedByGesture || document.hidden || isAudioMutedByUser()) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = getGalaAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const noiseBuffer = getWatchNoiseBuffer(ctx);

  // 1. Impulso metálico agudo del escape (tic más brillante que tac)
  const snapSrc = ctx.createBufferSource();
  snapSrc.buffer = noiseBuffer;

  const snapFilter = ctx.createBiquadFilter();
  snapFilter.type = 'bandpass';
  snapFilter.frequency.setValueAtTime(isTock ? 2350 : 3250, now);
  snapFilter.Q.setValueAtTime(3.2, now);

  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(0.001, now);
  snapGain.gain.linearRampToValueAtTime(isTock ? 0.22 : 0.26, now + 0.0015);
  snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

  snapSrc.connect(snapFilter);
  snapFilter.connect(snapGain);
  snapGain.connect(ctx.destination);

  // 2. Cuerpo cálido resonante de latón/madera del reloj antiguo
  const bodySrc = ctx.createBufferSource();
  bodySrc.buffer = noiseBuffer;

  const bodyFilter = ctx.createBiquadFilter();
  bodyFilter.type = 'bandpass';
  bodyFilter.frequency.setValueAtTime(isTock ? 820 : 1080, now);
  bodyFilter.Q.setValueAtTime(4.5, now);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.001, now);
  bodyGain.gain.linearRampToValueAtTime(isTock ? 0.14 : 0.11, now + 0.002);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

  bodySrc.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(ctx.destination);

  // 3. Golpe grave amortiguado mínimo de caja mecánica
  const thumpOsc = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thumpOsc.type = 'triangle';
  thumpOsc.frequency.setValueAtTime(isTock ? 240 : 310, now);
  thumpOsc.frequency.exponentialRampToValueAtTime(95, now + 0.018);

  thumpGain.gain.setValueAtTime(0.001, now);
  thumpGain.gain.linearRampToValueAtTime(isTock ? 0.075 : 0.06, now + 0.0015);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

  thumpOsc.connect(thumpGain);
  thumpGain.connect(ctx.destination);

  snapSrc.start(now);
  bodySrc.start(now);
  thumpOsc.start(now);
  thumpOsc.stop(now + 0.028);
}

function playBellNote(ctx, freq, startOffset, duration, peakGain = 0.055) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  harmonic.type = 'triangle';
  harmonic.frequency.setValueAtTime(freq * 2, now);

  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.22, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  harmonic.connect(harmGain);
  harmGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  harmonic.start(now);
  osc.stop(now + duration + 0.04);
  harmonic.stop(now + duration + 0.04);
}

function playGalaChime(type = 'enter') {
  if (isAudioMutedByUser()) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = getGalaAudioContext();
  if (!ctx) return;

  if (type === 'tick') {
    // Pulso cristalino sutil durante 3..2..1
    playBellNote(ctx, 880, 0, 0.28, 0.032);
  } else if (type === 'zero') {
    // Acorde cálido ascendente al marcar 00:00:00:00
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((hz, i) => {
      playBellNote(ctx, hz, i * 0.085, 1.5, 0.05);
    });
  } else {
    // Arpegio de bienvenida / apertura (Do Mayor 9 cálido)
    [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((hz, i) => {
      playBellNote(ctx, hz, i * 0.075, 1.65, 0.048);
    });
  }
}

// Lluvia elegante de estrellas de luz 4 puntas, destellos bokeh y polvo dorado (60 FPS)
function launchChampagneBurst(durationMs = 6400) {
  if (celebrationBurstRunning) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  celebrationBurstRunning = true;
  const canvas = document.createElement('canvas');
  canvas.className = 'celebration-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const palette = ['#fff6dc', '#f6e6c2', '#e4c27a', '#d4b475', '#fffdf7'];
  const count = window.innerWidth < 650 ? 55 : 95;
  const particles = Array.from({ length: count }, (_, idx) => {
    const kind = idx % 5 === 0 ? 'star' : idx % 3 === 0 ? 'bokeh' : 'ember';
    return {
      kind,
      x: Math.random() * window.innerWidth,
      y: kind === 'ember'
        ? window.innerHeight * (0.35 + Math.random() * 0.7)
        : -20 - Math.random() * window.innerHeight * 0.55,
      r: kind === 'bokeh' ? 5 + Math.random() * 9 : kind === 'star' ? 4.5 + Math.random() * 4.5 : 1.5 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 0.85,
      vy: kind === 'ember' ? -(0.6 + Math.random() * 1.1) : 0.9 + Math.random() * 1.5,
      rot: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 0.03,
      color: palette[idx % palette.length],
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.035 + Math.random() * 0.045
    };
  });

  function drawFourPointStar(r) {
    ctx.beginPath();
    const inner = r * 0.24;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : inner;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    const progress = elapsed / durationMs;
    const fade = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : Math.min(1, elapsed / 450);

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (const p of particles) {
      p.phase += p.twinkleSpeed;
      p.x += p.vx + Math.sin(p.phase) * 0.45;
      p.y += p.vy;
      p.rot += p.vRot;

      if (progress < 0.65) {
        if (p.kind !== 'ember' && p.y > window.innerHeight + 25) {
          p.y = -20;
          p.x = Math.random() * window.innerWidth;
        } else if (p.kind === 'ember' && p.y < -25) {
          p.y = window.innerHeight + 15;
          p.x = Math.random() * window.innerWidth;
        }
      }

      const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase * 2));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.kind === 'bokeh') {
        ctx.globalAlpha = fade * 0.26 * twinkle;
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
        glow.addColorStop(0, p.color);
        glow.addColorStop(1, 'rgba(246, 230, 194, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'star') {
        ctx.globalAlpha = fade * 0.9 * twinkle;
        ctx.shadowColor = '#f6e6c2';
        ctx.shadowBlur = 10;
        ctx.fillStyle = p.color;
        drawFourPointStar(p.r);
      } else {
        ctx.globalAlpha = fade * 0.78 * twinkle;
        ctx.shadowColor = '#d4b475';
        ctx.shadowBlur = 6;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    if (elapsed < durationMs) {
      requestAnimationFrame(tick);
    } else {
      window.removeEventListener('resize', resize);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      celebrationBurstRunning = false;
    }
  }

  requestAnimationFrame(tick);
}

// Muestra la Tarjeta de Gala centrada sobre el aura difuminada del contador en 00:00:00:00
function revealGalaDayCard(cfg) {
  const stageEl = document.getElementById('countdownGalaStage');
  const grid = document.querySelector('#countdown-sec .countdown-grid');
  const calAction = document.querySelector('#countdown-sec .calendar-action');
  const heading = document.querySelector('#countdown-sec .botanical-header');
  const galaCard = document.getElementById('galaDayCard');

  ['days', 'hours', 'minutes', 'seconds'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = '00';
  });

  if (grid) {
    grid.classList.remove('climax-pulse', 'climax-zero', 'morph-out');
    grid.classList.add('active');
    grid.hidden = false;
  }
  if (stageEl) stageEl.classList.add('is-zero-aura');
  if (calAction) calAction.hidden = true;
  if (heading) heading.hidden = true;

  if (galaCard) {
    const actionsHtml = cfg.cardActions
      .map((a) => `<a href="${a.href}" class="${a.cls}"${a.external ? ' target="_blank" rel="noopener"' : ''}>${a.label}</a>`)
      .join('');

    galaCard.innerHTML = `
      <img src="assets/gala_floral_corner_tr.png" alt="" class="gala-floral-corner-tr" aria-hidden="true">
      <img src="assets/gala_floral_corner_bl.png" alt="" class="gala-floral-corner-bl" aria-hidden="true">
      <span class="gala-stage-pill" style="position:relative;z-index:2;">✦ ${cfg.cardPill} ✦</span>
      <h2 class="gala-script-title" style="position:relative;z-index:2;">${cfg.cardTitle}</h2>
      <p class="gala-stage-message" style="position:relative;z-index:2;">${cfg.cardMessage}</p>
      <div class="gala-stage-actions" style="position:relative;z-index:2;">${actionsHtml}</div>
    `;
    galaCard.hidden = false;
    galaCard.classList.add('gala-reveal-in');
  }
}

// Clímax 3→2→1→00 SOLO al cruzar las 5:00 PM en vivo o en ?preview=ceremonia;
// en recepción (6 PM) o día siguiente (casados) aparece directo el 00 difuminado con su Tarjeta de Gala.
function handleCountdownDisplayForStage(stageKey, cfg, { isPreview = false, fromLiveTick = false } = {}) {
  const shouldPlayClimax = stageKey === 'ceremonia' && (isPreview || fromLiveTick);

  if (!shouldPlayClimax || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealGalaDayCard(cfg);
    return;
  }

  const section = document.getElementById('countdown-sec');
  const grid = document.querySelector('#countdown-sec .countdown-grid');
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  if (!section || !grid) {
    revealGalaDayCard(cfg);
    return;
  }

  // En transición real a las 5:00 PM el reloj ya marcó 00; en ?preview=ceremonia simulamos 3→2→1→00
  let count = isPreview ? 3 : 0;
  if (daysEl) daysEl.textContent = '00';
  if (hoursEl) hoursEl.textContent = '00';
  if (minutesEl) minutesEl.textContent = '00';
  if (secondsEl) secondsEl.textContent = String(count).padStart(2, '0');

  let started = false;

  function runClimaxSequence() {
    if (started) return;
    started = true;

    if (count === 0) {
      grid.classList.add('climax-zero');
      playGalaChime('zero');
      launchChampagneBurst(5400);
      setTimeout(() => revealGalaDayCard(cfg), 700);
      return;
    }

    grid.classList.add('climax-pulse');
    playGalaChime('tick');

    const stepTimer = setInterval(() => {
      count -= 1;
      if (secondsEl) {
        secondsEl.textContent = String(Math.max(0, count)).padStart(2, '0');
        secondsEl.classList.remove('digit-tick');
        void secondsEl.offsetWidth;
        secondsEl.classList.add('digit-tick');
      }

      if (count > 0) {
        playGalaChime('tick');
        return;
      }

      clearInterval(stepTimer);
      grid.classList.remove('climax-pulse');
      grid.classList.add('climax-zero');
      playGalaChime('zero');
      launchChampagneBurst(5400);

      setTimeout(() => {
        revealGalaDayCard(cfg);
      }, 750);
    }, 850);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !document.body.classList.contains('curtain-open')) {
        io.disconnect();
        setTimeout(runClimaxSequence, 250);
      }
    }, { threshold: 0.35 });
    io.observe(section);

    window.addEventListener('curtainClosed', () => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85 && rect.bottom > 80) {
        io.disconnect();
        setTimeout(runClimaxSequence, 250);
      }
    }, { once: true });
  } else {
    setTimeout(runClimaxSequence, 600);
  }
}

// Cortinilla elegante centrada con blur atmosférico sobre la foto de fondo
function showWelcomeCurtain(stageKey, cfg, forceShow) {
  const storageKey = `wedding_curtain_seen_${stageKey}`;
  if (!forceShow && sessionStorage.getItem(storageKey)) return;
  if (!forceShow) sessionStorage.setItem(storageKey, '1');

  document.body.classList.add('curtain-open');

  const overlay = document.createElement('div');
  overlay.className = 'celebration-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', cfg.curtainTitle);

  overlay.innerHTML = `
    <div class="celebration-curtain-inner">
      <span class="curtain-sheen" aria-hidden="true"></span>
      <img src="assets/gala_floral_arch.png" alt="" class="curtain-floral-arch" aria-hidden="true">
      <p class="curtain-eyebrow">${cfg.curtainEyebrow}</p>
      <div class="curtain-monogram">A<span class="curtain-monogram-amp">&amp;</span>E</div>
      <p class="curtain-names">Alexis &amp; Estefanía</p>
      <div class="curtain-divider"><span></span><span>✦</span><span></span></div>
      <h2 class="curtain-headline">${cfg.curtainTitle}</h2>
      <p class="curtain-sub">${cfg.curtainSub}</p>
      <button type="button" class="curtain-enter-btn">Entrar a la invitación</button>
    </div>
  `;

  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('visible'));

  let closed = false;
  function closeCurtain() {
    if (closed) return;
    closed = true;
    playGalaChime('enter');
    overlay.classList.remove('visible');
    overlay.classList.add('closing');
    document.body.classList.remove('curtain-open');
    document.removeEventListener('keydown', onKey);
    window.dispatchEvent(new CustomEvent('curtainClosed'));
    setTimeout(() => {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }, 850);
  }

  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') closeCurtain();
  }

  overlay.addEventListener('click', closeCurtain);
  document.addEventListener('keydown', onKey);
  setTimeout(closeCurtain, 5200);
}

// Aplica la transformación completa del modo Gran Día sobre Hero, Contador, Botón flotante y Galería
function applyCelebrationStage(stageKey, { isPreview = false, fromLiveTick = false } = {}) {
  const cfg = STAGE_CONTENT[stageKey];
  if (!cfg) return;

  // Insignia luminosa en el Hero
  const heroBadge = document.getElementById('heroLiveBadge');
  if (heroBadge) {
    heroBadge.innerHTML = `<span class="live-pulse-dot" aria-hidden="true"></span><span>${cfg.heroBadge}</span>`;
    heroBadge.hidden = false;
  }

  if (stageKey === 'hoy') {
    document.body.classList.add('stage-hoy');
    return;
  }

  document.body.classList.remove('stage-hoy');
  document.body.classList.add('stage-celebration', `stage-${stageKey}`);

  // Transformar botón flotante hacia fotos / galería en vivo
  const floatBtn = document.getElementById('rsvpFloatingBtn');
  if (floatBtn) {
    floatBtn.href = cfg.floatingHref;
    floatBtn.setAttribute('aria-label', cfg.floatingLabel);
    floatBtn.title = cfg.floatingLabel;
    floatBtn.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
        <circle cx="12" cy="13" r="4"></circle>
      </svg>
      <span>${cfg.floatingLabel}</span>
    `;
    floatBtn.hidden = false;
  }

  // Activar galería en vivo a partir de las 6:00 PM (fiesta) y al día siguiente (casados)
  if ((stageKey === 'fiesta' || stageKey === 'casados') && typeof window.activateLiveGallery === 'function') {
    window.activateLiveGallery({ isPreview });
  }

  // Quitar estado flotante al pasar a modo celebración (el contador pasa a aura 00 en su sección)
  const grid = document.querySelector('#countdown-sec .countdown-grid');
  if (grid) grid.classList.remove('is-floating');
  document.body.classList.remove('countdown-floating');

  // Ráfaga inicial de destellos + cortinilla + estado del contador en 00 difuminado detrás de Gala Card
  launchChampagneBurst(6500);
  showWelcomeCurtain(stageKey, cfg, isPreview);
  handleCountdownDisplayForStage(stageKey, cfg, { isPreview, fromLiveTick });
}

window.applyCelebrationStage = applyCelebrationStage;
window.playClockTick = playClockTick;
