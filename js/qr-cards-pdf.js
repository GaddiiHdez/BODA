/* ========================================================
   GENERADOR DE TARJETAS IMPRIMIBLES QR (HOJA TAMAÑO CARTA)
   4 tarjetas verticales por hoja · 9.5 × 12.5 cm (215.9 × 279.4 mm)
======================================================== */

// Genera un QR local en alta resolución (PNG data URL) sin depender de CORS externo
function createQrDataUrl(targetUrl) {
  return new Promise((resolve, reject) => {
    if (typeof QRCode === 'undefined') {
      reject(new Error('QRCode local no disponible'));
      return;
    }

    const tempHolder = document.createElement('div');
    tempHolder.style.cssText = 'position:fixed;left:-9999px;top:0;width:480px;height:480px;visibility:hidden;';
    document.body.appendChild(tempHolder);

    try {
      new QRCode(tempHolder, {
        text: targetUrl,
        width: 480,
        height: 480,
        colorDark: '#2d382b',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });

      const canvas = tempHolder.querySelector('canvas');
      if (canvas) {
        const dataUrl = canvas.toDataURL('image/png');
        document.body.removeChild(tempHolder);
        resolve(dataUrl);
        return;
      }

      const img = tempHolder.querySelector('img');
      if (img && img.src) {
        const dataUrl = img.src;
        document.body.removeChild(tempHolder);
        resolve(dataUrl);
        return;
      }

      document.body.removeChild(tempHolder);
      reject(new Error('No se pudo generar el lienzo del código QR'));
    } catch (err) {
      if (tempHolder.parentNode) document.body.removeChild(tempHolder);
      reject(err);
    }
  });
}

// Espera a que una imagen (data URL o externa) termine de decodificarse
function waitForImages(container) {
  const imgs = [...container.querySelectorAll('img')];
  return Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      });
    })
  );
}

// Plantilla SVG y HTML de una tarjeta vertical de mesa (9.5 × 12.5 cm)
function buildQrTableCardMarkup(qrDataUrl) {
  return `
    <div class="qr-card-slot">
      <span class="crop-mark crop-tl"></span>
      <span class="crop-mark crop-tr"></span>
      <span class="crop-mark crop-bl"></span>
      <span class="crop-mark crop-br"></span>

      <article class="qr-print-card">
        <span class="qrc-orb qrc-orb-gold"></span>
        <span class="qrc-orb qrc-orb-sage"></span>

        <!-- Encabezado superior verde olivo con sello A & E -->
        <header class="qrc-header-band">
          <div class="qrc-monogram-seal">
            <svg class="qrc-seal-svg" viewBox="0 0 120 50" fill="none" aria-hidden="true">
              <path d="M60 45 C32 44, 14 34, 14 22 C14 12, 26 5, 42 4" stroke="#f3dfb2" stroke-width="1.2" stroke-linecap="round"/>
              <path d="M60 45 C88 44, 106 34, 106 22 C106 12, 94 5, 78 4" stroke="#f3dfb2" stroke-width="1.2" stroke-linecap="round"/>
              <path d="M15 30 C9 29, 9 23, 14 23 C18 23, 18 28, 15 30 Z" fill="#f3dfb2" fill-opacity="0.4"/>
              <path d="M17 17 C12 14, 14 9, 19 10 C23 11, 21 16, 17 17 Z" fill="#f3dfb2" fill-opacity="0.4"/>
              <path d="M30 8 C28 3, 33 1, 36 3 C39 5, 35 9, 30 8 Z" fill="#f3dfb2" fill-opacity="0.4"/>
              <path d="M105 30 C111 29, 111 23, 106 23 C102 23, 102 28, 105 30 Z" fill="#f3dfb2" fill-opacity="0.4"/>
              <path d="M103 17 C108 14, 106 9, 101 10 C97 11, 99 16, 103 17 Z" fill="#f3dfb2" fill-opacity="0.4"/>
              <path d="M90 8 C92 3, 87 1, 84 3 C81 5, 85 9, 90 8 Z" fill="#f3dfb2" fill-opacity="0.4"/>
              <circle cx="60" cy="45" r="2.2" fill="#f3dfb2"/>
            </svg>
            <span class="qrc-brand">A &amp; E</span>
          </div>
          <span class="qrc-sub-brand">NUESTRA BODA</span>
        </header>

        <!-- Cuerpo editorial crema arena -->
        <div class="qrc-body">
          <div class="qrc-inner-frame"></div>

          <!-- Esquinas ornamentales finas (estilo pase de gala) -->
          <svg class="qrc-corner qrc-corner-tl" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M2 38 V10 L10 2 H38" stroke="#c49e55" stroke-width="1.4"/>
            <path d="M6 38 V13 L13 6 H38" stroke="#c49e55" stroke-width="0.7" opacity="0.7"/>
            <circle cx="10" cy="10" r="2" fill="#c49e55"/>
          </svg>
          <svg class="qrc-corner qrc-corner-tr" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M38 38 V10 L30 2 H2" stroke="#c49e55" stroke-width="1.4"/>
            <path d="M34 38 V13 L27 6 H2" stroke="#c49e55" stroke-width="0.7" opacity="0.7"/>
            <circle cx="30" cy="10" r="2" fill="#c49e55"/>
          </svg>
          <svg class="qrc-corner qrc-corner-bl" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M2 2 V30 L10 38 H38" stroke="#c49e55" stroke-width="1.4"/>
            <path d="M6 2 V27 L13 34 H38" stroke="#c49e55" stroke-width="0.7" opacity="0.7"/>
            <circle cx="10" cy="30" r="2" fill="#c49e55"/>
          </svg>
          <svg class="qrc-corner qrc-corner-br" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M38 2 V30 L30 38 H2" stroke="#c49e55" stroke-width="1.4"/>
            <path d="M34 2 V27 L27 34 H2" stroke="#c49e55" stroke-width="0.7" opacity="0.7"/>
            <circle cx="30" cy="30" r="2" fill="#c49e55"/>
          </svg>

          <!-- Marca de agua botánica sutil -->
          <svg class="qrc-watermark" viewBox="0 0 200 200" fill="none" aria-hidden="true">
            <circle cx="100" cy="100" r="78" stroke="#c49e55" stroke-width="0.8" stroke-dasharray="3 3" opacity="0.28"/>
            <circle cx="100" cy="100" r="68" stroke="#c49e55" stroke-width="0.6" opacity="0.2"/>
            <path d="M100 175 C55 170, 26 138, 26 98 C26 58, 55 28, 92 22" stroke="#c49e55" stroke-width="1.1" opacity="0.24"/>
            <path d="M100 175 C145 170, 174 138, 174 98 C174 58, 145 28, 108 22" stroke="#c49e55" stroke-width="1.1" opacity="0.24"/>
            <path d="M32 122 C18 118, 16 104, 28 102 C38 102, 40 114, 32 122 Z" fill="#c49e55" fill-opacity="0.1"/>
            <path d="M26 92 C12 86, 15 72, 27 72 C37 73, 36 85, 26 92 Z" fill="#c49e55" fill-opacity="0.1"/>
            <path d="M40 62 C28 54, 34 40, 46 42 C55 45, 51 57, 40 62 Z" fill="#c49e55" fill-opacity="0.1"/>
            <path d="M168 122 C182 118, 184 104, 172 102 C162 102, 160 114, 168 122 Z" fill="#c49e55" fill-opacity="0.1"/>
            <path d="M174 92 C188 86, 185 72, 173 72 C163 73, 164 85, 174 92 Z" fill="#c49e55" fill-opacity="0.1"/>
            <path d="M160 62 C172 54, 166 40, 154 42 C145 45, 149 57, 160 62 Z" fill="#c49e55" fill-opacity="0.1"/>
          </svg>

          <p class="qrc-date-eyebrow">26 · DICIEMBRE · 2026</p>

          <div class="qrc-couple-wrap">
            <h3 class="qrc-couple-names">Alexis <span class="qrc-amp">&amp;</span> Estefanía</h3>
          </div>

          <!-- Guirnaldas botánicas simétricas -->
          <div class="qrc-divider-row" aria-hidden="true">
            <svg class="qrc-crest-svg" viewBox="0 0 110 20" fill="none">
              <path d="M105 10 C80 11, 45 9, 5 5" stroke="#c49e55" stroke-width="1.3" stroke-linecap="round"/>
              <path d="M88 10 C81 5, 72 6, 75 2 C79 -1, 86 3, 88 9 Z" fill="#c49e55" fill-opacity="0.45" stroke="#c49e55" stroke-width="0.9"/>
              <path d="M65 9 C59 14, 50 14, 53 18 C57 20, 63 17, 65 11 Z" fill="#c49e55" fill-opacity="0.45" stroke="#c49e55" stroke-width="0.9"/>
              <path d="M42 8 C36 4, 28 5, 31 1 C35 -1, 41 2, 43 7 Z" fill="#c49e55" fill-opacity="0.45" stroke="#c49e55" stroke-width="0.9"/>
              <circle cx="98" cy="10" r="2.2" fill="#c49e55"/>
            </svg>
            <span class="qrc-divider-diamond">✦</span>
            <svg class="qrc-crest-svg" viewBox="0 0 110 20" fill="none">
              <path d="M5 10 C30 11, 65 9, 105 5" stroke="#c49e55" stroke-width="1.3" stroke-linecap="round"/>
              <path d="M22 10 C29 5, 38 6, 35 2 C31 -1, 24 3, 22 9 Z" fill="#c49e55" fill-opacity="0.45" stroke="#c49e55" stroke-width="0.9"/>
              <path d="M45 9 C51 14, 60 14, 57 18 C53 20, 47 17, 45 11 Z" fill="#c49e55" fill-opacity="0.45" stroke="#c49e55" stroke-width="0.9"/>
              <path d="M68 8 C74 4, 82 5, 79 1 C75 -1, 69 2, 67 7 Z" fill="#c49e55" fill-opacity="0.45" stroke="#c49e55" stroke-width="0.9"/>
              <circle cx="12" cy="10" r="2.2" fill="#c49e55"/>
            </svg>
          </div>

          <div class="qrc-photo-heading">
            <p class="qrc-photo-label">ÁLBUM DE FOTOGRAFÍAS</p>
            <p class="qrc-photo-desc">Escanea el código y comparte tus fotos y videos de este gran día</p>
          </div>

          <div class="qrc-qr-frame">
            <div class="qrc-qr-quiet">
              <img src="${qrDataUrl}" alt="Código QR para fotografías de la boda" class="qrc-qr-img">
            </div>
          </div>

          <div class="qrc-scan-pill">
            <span class="qrc-pill-star">❖</span>
            <span class="qrc-pill-text">ESCANEA CON TU CÁMARA</span>
            <span class="qrc-pill-star">❖</span>
          </div>

          <div class="qrc-footer">
            <p class="qrc-thanks">Gracias por capturar nuestra historia</p>
            <p class="qrc-location">TEPIC, PUGA, NAYARIT</p>
          </div>
        </div>
      </article>
    </div>
  `;
}

// Ajusta el tamaño de los nombres para que nunca rocen el marco interior (con o sin Google Fonts)
function fitCoupleNames(container, maxWidth = 286) {
  const headings = container.querySelectorAll('.qrc-couple-names');
  headings.forEach((el) => {
    for (let size = 44; size >= 24; size--) {
      el.style.fontSize = `${size}px`;
      if (el.scrollWidth <= maxWidth) break;
    }
  });
}

// Genera y descarga la hoja tamaño carta (4 tarjetas verticales)
async function generateQrCardsSheetPdf(btn) {
  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span>⏳ Preparando hoja tamaño carta...</span>';
  }

  let stage = null;

  try {
    await document.fonts.ready;
    if (!window.html2canvas || !window.jspdf) {
      throw new Error('Librerías PDF (html2canvas / jsPDF) no disponibles');
    }

    const driveLinkEl = document.getElementById('driveUploadBtn');
    const driveUrl = window.WEDDING_DRIVE_FOLDER_URL
      || (driveLinkEl ? driveLinkEl.href : 'https://drive.google.com/drive/folders/1BodaAlexisEstefaniaDriveFolder?usp=sharing');

    // Generar QR local de alta resolución (con respaldo si fuese necesario)
    let qrDataUrl;
    try {
      qrDataUrl = await createQrDataUrl(driveUrl);
    } catch (qrErr) {
      console.warn('Usando respaldo remoto para el QR de tarjetas:', qrErr);
      qrDataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=480x480&margin=6&color=2d382b&bgcolor=ffffff&data=${encodeURIComponent(driveUrl)}`;
    }

    // Construir hoja tamaño carta fuera de vista (816 × 1056 px = 8.5 × 11 in)
    stage = document.createElement('div');
    stage.className = 'qr-print-stage';
    const cardMarkup = buildQrTableCardMarkup(qrDataUrl);

    stage.innerHTML = `
      <div class="qr-print-sheet" id="qrPrintSheet">
        <div class="qr-sheet-header">TARJETAS DE MESA · ÁLBUM DE FOTOS · ALEXIS &amp; ESTEFANÍA · 4 POR HOJA (9.5 × 12.5 CM)</div>
        <div class="qr-cards-grid">
          ${cardMarkup}
          ${cardMarkup}
          ${cardMarkup}
          ${cardMarkup}
        </div>
        <div class="qr-sheet-footer">Imprimir en tamaño Carta al 100% (escala real) · Sugerencia: cartulina opalina o papel couché de 200–300 g · Recortar por las marcas de esquina</div>
      </div>
    `;

    document.body.appendChild(stage);
    const sheetEl = stage.querySelector('#qrPrintSheet');

    await waitForImages(sheetEl);
    fitCoupleNames(sheetEl);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    const canvas = await window.html2canvas(sheetEl, {
      scale: 3,
      useCORS: true,
      backgroundColor: '#ffffff',
      width: 816,
      height: 1056,
      windowWidth: 1100,
      scrollX: 0,
      scrollY: 0,
      onclone: async (doc) => {
        const clonedStage = doc.querySelector('.qr-print-stage');
        if (clonedStage) {
          clonedStage.style.cssText = 'position:absolute;left:0;top:0;width:816px;height:1056px;overflow:hidden;z-index:999999;';
          await doc.fonts.ready;
          fitCoupleNames(clonedStage);
        }
      }
    });

    const pdf = new window.jspdf.jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'letter'
    });

    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 0, 0, 215.9, 279.4, undefined, 'FAST');
    pdf.save('Tarjetas_QR_Fotos_Boda_Alexis_y_Estefania_Carta.pdf');

    if (btn) {
      btn.innerHTML = '<span>✓ ¡PDF Carta Descargado!</span>';
      setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.disabled = false;
      }, 3200);
    }
  } catch (err) {
    console.error('Error generando PDF de tarjetas QR:', err);
    alert('Hubo un detalle al generar el archivo PDF. Verifica tu conexión e inténtalo nuevamente.');
    if (btn) {
      btn.innerHTML = originalHtml;
      btn.disabled = false;
    }
  } finally {
    if (stage && stage.parentNode) {
      stage.parentNode.removeChild(stage);
    }
  }
}

function initQrCardsPdf() {
  const btn = document.getElementById('downloadQrCardsPdfBtn');
  if (!btn) return;
  btn.addEventListener('click', () => generateQrCardsSheetPdf(btn));
}
