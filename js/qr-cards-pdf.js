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

// Espera a que todas las imágenes (flores + QR) terminen de decodificarse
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

// Plantilla editorial de alto impacto para cada tarjeta de mesa (9.5 × 12.5 cm)
function buildQrTableCardMarkup(qrDataUrl) {
  return `
    <div class="qr-card-slot">
      <span class="crop-mark crop-tl"></span>
      <span class="crop-mark crop-tr"></span>
      <span class="crop-mark crop-bl"></span>
      <span class="crop-mark crop-br"></span>

      <article class="qr-print-card">
        <!-- Marco fino doble dorado -->
        <div class="qrc-outer-frame"></div>
        <div class="qrc-inner-hairline"></div>

        <!-- Ilustraciones botánicas en acuarela real (boda) -->
        <img src="assets/qr_floral_top.png" alt="" class="qrc-floral-top" aria-hidden="true">
        <img src="assets/qr_floral_bl.png" alt="" class="qrc-floral-bottom-left" aria-hidden="true">
        <img src="assets/qr_floral_br.png" alt="" class="qrc-floral-bottom-right" aria-hidden="true">

        <!-- Contenido principal -->
        <div class="qrc-content">
          <!-- Monograma protagonista A & E, grande y sin decoración extra -->
          <div class="qrc-monogram-block">
            <h2 class="qrc-monogram">A<span class="qrc-monogram-amp">&amp;</span>E</h2>
            <p class="qrc-sub-brand">NUESTRA BODA · 26 · DIC · 2026</p>
          </div>

          <!-- Nombres en tipografía manuscrita elegante -->
          <div class="qrc-couple-wrap">
            <h3 class="qrc-couple-names">Alexis <span class="qrc-amp">&amp;</span> Estefanía</h3>
          </div>

          <div class="qrc-line-divider" aria-hidden="true">
            <span class="qrc-line"></span>
            <span class="qrc-diamond">✦</span>
            <span class="qrc-line"></span>
          </div>

          <div class="qrc-photo-heading">
            <p class="qrc-photo-label">ÁLBUM DE FOTOGRAFÍAS</p>
            <p class="qrc-photo-desc">Ayúdanos a guardar cada sonrisa, abrazo y momento especial de nuestra boda</p>
          </div>

          <div class="qrc-qr-stage">
            <div class="qrc-qr-frame">
              <div class="qrc-qr-quiet">
                <img src="${qrDataUrl}" alt="Código QR para fotografías de la boda" class="qrc-qr-img">
              </div>
            </div>
            <div class="qrc-scan-pill">
              <span class="qrc-pill-star">✦</span>
              <span class="qrc-pill-text">ESCANEA CON TU CÁMARA</span>
              <span class="qrc-pill-star">✦</span>
            </div>
          </div>

          <div class="qrc-footer">
            <p class="qrc-thanks">¡Gracias por ser parte de nuestra historia!</p>
            <p class="qrc-location">TEPIC, PUGA, NAYARIT</p>
          </div>
        </div>
      </article>
    </div>
  `;
}

// Ajusta el tamaño de los nombres para que siempre luzcan amplios y jamás rocen el marco
function fitCoupleNames(container, maxWidth = 288) {
  const headings = container.querySelectorAll('.qrc-couple-names');
  headings.forEach((el) => {
    for (let size = 48; size >= 28; size--) {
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
      || (driveLinkEl ? driveLinkEl.href : 'https://drive.google.com/drive/folders/1xBIh-pr3RJmSO4rLG5DixFhVGACwjHxT');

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
      onclone: (doc) => {
        const clonedStage = doc.querySelector('.qr-print-stage');
        if (clonedStage) {
          clonedStage.style.cssText = 'position:absolute;left:0;top:0;width:816px;height:1056px;overflow:hidden;z-index:999999;';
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
