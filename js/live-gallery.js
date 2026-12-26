/* ========================================================
   GALERÍA EN VIVO DE RECUERDOS (GOOGLE DRIVE · DESDE LAS 6:00 PM)
   - Se activa en modo Recepción (6:00 PM) y Recién Casados (día siguiente)
   - Auto-actualización cada 30 segundos para mostrar movimiento en vivo
   - Incluye vista de demostración interactiva en modo ?preview=
======================================================== */

const LIVE_GALLERY_FOLDER_ID = '1xBIh-pr3RJmSO4rLG5DixFhVGACwjHxT';
const LIVE_GALLERY_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxdKd2XEzLB4MMrrR8sbjzlumoQJhDo53aPWI16nruOZ_bok91p6uIfQRah5-Gess46/exec';
const DEMO_SAMPLE_PHOTOS = [
  { id: 'demo-1', name: 'Alexis & Estefanía al atardecer', url: 'img/pareja_sonriente.jpg', fullUrl: 'img/pareja_sonriente.jpg', viewUrl: 'img/pareja_sonriente.jpg' },
  { id: 'demo-2', name: 'Frente al mar', url: 'img/pareja_frente_al_mar.png', fullUrl: 'img/pareja_frente_al_mar.png', viewUrl: 'img/pareja_frente_al_mar.png' },
  { id: 'demo-3', name: 'Abrazo en la playa', url: 'img/abrazo_playa.jpg', fullUrl: 'img/abrazo_playa.jpg', viewUrl: 'img/abrazo_playa.jpg' },
  { id: 'demo-4', name: 'Celebrando nuestro amor', url: 'img/abrazo_amoroso.png', fullUrl: 'img/abrazo_amoroso.png', viewUrl: 'img/abrazo_amoroso.png' },
  { id: 'demo-5', name: 'Parroquia Inmaculada Concepción', url: 'img/parroquia.png', fullUrl: 'img/parroquia.png', viewUrl: 'img/parroquia.png' },
  { id: 'demo-6', name: 'Salón Casino El Campesino', url: 'assets/salonboda.jpeg', fullUrl: 'assets/salonboda.jpeg', viewUrl: 'assets/salonboda.jpeg' }
];

let galleryInitialized = false;
let currentPhotos = [];
let knownPhotoIds = new Set();
let currentLightboxIndex = 0;
let pollIntervalId = null;
let demoModeActive = false;

function updateLiveCounterText(countText) {
  const countEl = document.getElementById('livePhotoCount');
  const timeEl = document.getElementById('liveLastSync');
  if (countEl && countText) countEl.textContent = countText;
  if (timeEl) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    timeEl.textContent = `Última rev: ${hh}:${mm}`;
  }
}

function openPhotoLightbox(index) {
  const lb = document.getElementById('photoLightbox');
  const img = document.getElementById('lightboxImg');
  const counter = document.getElementById('lightboxCounter');
  const openLink = document.getElementById('lightboxOpenLink');
  if (!lb || !img || !currentPhotos.length) return;

  currentLightboxIndex = (index + currentPhotos.length) % currentPhotos.length;
  const item = currentPhotos[currentLightboxIndex];

  img.src = item.fullUrl || item.url;
  img.alt = item.name || 'Recuerdo de la boda de Alexis y Estefanía';
  if (counter) counter.textContent = `${currentLightboxIndex + 1} / ${currentPhotos.length}`;
  if (openLink) openLink.href = item.viewUrl || item.fullUrl || item.url;

  lb.hidden = false;
}

function closePhotoLightbox() {
  const lb = document.getElementById('photoLightbox');
  if (lb) lb.hidden = true;
}

function bindLightboxControls() {
  const lb = document.getElementById('photoLightbox');
  if (!lb || lb.dataset.bound === '1') return;
  lb.dataset.bound = '1';

  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');

  if (closeBtn) closeBtn.addEventListener('click', closePhotoLightbox);
  if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); openPhotoLightbox(currentLightboxIndex - 1); });
  if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); openPhotoLightbox(currentLightboxIndex + 1); });

  lb.addEventListener('click', (e) => {
    if (e.target === lb) closePhotoLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closePhotoLightbox();
    if (e.key === 'ArrowLeft') openPhotoLightbox(currentLightboxIndex - 1);
    if (e.key === 'ArrowRight') openPhotoLightbox(currentLightboxIndex + 1);
  });
}

function renderCustomPhotoGrid(container, photos, highlightNew = false) {
  currentPhotos = photos;
  const grid = document.createElement('div');
  grid.className = 'live-gallery-grid';

  photos.forEach((photo, idx) => {
    const idKey = photo.id || photo.url;
    const isNew = highlightNew && !knownPhotoIds.has(idKey);
    knownPhotoIds.add(idKey);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `live-gallery-item${isNew ? ' photo-pop-in' : ''}`;
    btn.setAttribute('aria-label', `Ver foto ${idx + 1} de ${photos.length}`);

    const img = document.createElement('img');
    img.src = photo.url;
    img.alt = photo.name || `Foto de la boda ${idx + 1}`;
    img.loading = 'lazy';

    btn.appendChild(img);
    btn.addEventListener('click', () => openPhotoLightbox(idx));
    grid.appendChild(btn);
  });

  const note = document.createElement('p');
  note.className = 'live-gallery-note';
  note.textContent = demoModeActive
    ? 'Vista previa interactiva: toca cualquier fotografía para abrirla en pantalla completa. En la boda aparecerán aquí las tomas de tus invitados en tiempo real.'
    : '¿Acabas de tomar una foto? Súbela al álbum en Drive y aparecerá aquí automáticamente en segundos.';

  container.innerHTML = '';
  container.appendChild(grid);
  container.appendChild(note);
  updateLiveCounterText(`${photos.length} recuerdo${photos.length === 1 ? '' : 's'} en vivo`);
}

function renderEmbeddedDriveFallback(container) {
  const embedUrl = `https://drive.google.com/embeddedfolderview?id=${LIVE_GALLERY_FOLDER_ID}#grid`;
  container.innerHTML = `
    <div class="live-gallery-embed-wrap">
      <iframe
        src="${embedUrl}"
        class="live-gallery-iframe"
        title="Galería compartida de fotos en Google Drive"
        loading="lazy"
      ></iframe>
    </div>
    <p class="live-gallery-note">
      Conectado directo a Google Drive · Las fotos nuevas que suban los invitados se irán sumando aquí durante toda la recepción.
    </p>
  `;
  updateLiveCounterText('Conectado a Google Drive');
}

async function loadLiveGalleryPhotos({ silent = false } = {}) {
  const body = document.getElementById('liveGalleryBody');
  const refreshBtn = document.getElementById('refreshLiveGalleryBtn');
  if (!body) return;

  if (demoModeActive) {
    renderCustomPhotoGrid(body, DEMO_SAMPLE_PHOTOS, true);
    return;
  }

  if (refreshBtn && !silent) refreshBtn.disabled = true;
  if (!silent && !currentPhotos.length) {
    body.innerHTML = '<p class="live-gallery-status">✨ Buscando fotos nuevas en el álbum...</p>';
  }

  try {
    const endpoint = `${LIVE_GALLERY_SCRIPT_URL}?action=photos&folderId=${LIVE_GALLERY_FOLDER_ID}&_t=${Date.now()}`;
    const res = await fetch(endpoint, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('Respuesta no JSON (doGet aún no configurado)');
    }

    const data = await res.json();
    const photos = Array.isArray(data?.photos) ? data.photos : [];

    if (photos.length > 0) {
      const signatureChanged = photos.length !== currentPhotos.length || photos[0]?.id !== currentPhotos[0]?.id;
      if (!silent || signatureChanged || !currentPhotos.length) {
        renderCustomPhotoGrid(body, photos, silent && knownPhotoIds.size > 0);
      } else {
        updateLiveCounterText(`${photos.length} recuerdo${photos.length === 1 ? '' : 's'} en vivo`);
      }
    } else if (!silent) {
      renderEmbeddedDriveFallback(body);
    }
  } catch (err) {
    if (!silent) {
      console.info('Mostrando galería incrustada de Google Drive:', err.message);
      renderEmbeddedDriveFallback(body);
    }
  } finally {
    if (refreshBtn) refreshBtn.disabled = false;
  }
}

function activateLiveGallery({ isPreview = false } = {}) {
  const section = document.getElementById('liveGallerySection');
  if (!section) return;

  section.hidden = false;
  bindLightboxControls();

  const refreshBtn = document.getElementById('refreshLiveGalleryBtn');
  if (refreshBtn && refreshBtn.dataset.bound !== '1') {
    refreshBtn.dataset.bound = '1';
    refreshBtn.addEventListener('click', () => loadLiveGalleryPhotos({ silent: false }));
  }

  // Botón discreto solo en ?preview= para simular la galería con fotos de muestra
  const demoBtn = document.getElementById('demoGalleryToggleBtn');
  if (demoBtn) {
    demoBtn.hidden = !isPreview;
    if (demoBtn.dataset.bound !== '1') {
      demoBtn.dataset.bound = '1';
      demoBtn.addEventListener('click', () => {
        demoModeActive = !demoModeActive;
        knownPhotoIds.clear();
        demoBtn.textContent = demoModeActive ? 'Ver carpeta real de Drive' : '👁️ Simular galería con fotos';
        loadLiveGalleryPhotos({ silent: false });
      });
    }
  }

  if (!galleryInitialized) {
    galleryInitialized = true;
    loadLiveGalleryPhotos({ silent: false });

    // Auto-actualización silenciosa cada 30s mientras la pestaña esté activa
    pollIntervalId = setInterval(() => {
      if (!document.hidden && !section.hidden) {
        loadLiveGalleryPhotos({ silent: true });
      }
    }, 30000);
  }
}

window.activateLiveGallery = activateLiveGallery;
