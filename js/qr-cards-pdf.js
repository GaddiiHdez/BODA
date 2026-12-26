/* ========================================================
   GENERADOR DE TARJETAS IMPRIMIBLES QR (HOJA TAMAÑO CARTA)
   Motor Canvas nativo 300 DPI (2550 × 3300 px · 4 × vertical 9.5 × 12.5 cm)
   Cero dependencia de html2canvas: descarga instantánea y sin DOMException
======================================================== */

const QR_CARD_DRIVE_FALLBACK = 'https://drive.google.com/drive/folders/1xBIh-pr3RJmSO4rLG5DixFhVGACwjHxT';

// Carga una imagen local del mismo origen (sin crossOrigin innecesario que bloquea en algunos servidores/file://)
function loadPrintImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Genera el canvas del QR localmente con qrcode.min.js (alta precisión y sin CORS)
function createQrCanvas(targetUrl, size = 600) {
  return new Promise((resolve, reject) => {
    if (typeof QRCode === 'undefined') {
      reject(new Error('QRCode local no disponible'));
      return;
    }

    const holder = document.createElement('div');
    holder.style.cssText = `position:fixed;left:-9999px;top:0;width:${size}px;height:${size}px;visibility:hidden;`;
    document.body.appendChild(holder);

    try {
      new QRCode(holder, {
        text: targetUrl,
        width: size,
        height: size,
        colorDark: '#2d382b',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });

      const canvas = holder.querySelector('canvas');
      if (canvas) {
        // Clonar a un canvas independiente antes de remover el nodo temporal
        const copy = document.createElement('canvas');
        copy.width = canvas.width;
        copy.height = canvas.height;
        copy.getContext('2d').drawImage(canvas, 0, 0);
        document.body.removeChild(holder);
        resolve(copy);
        return;
      }

      const img = holder.querySelector('img');
      if (img && img.src) {
        const outImg = new Image();
        outImg.onload = () => {
          document.body.removeChild(holder);
          resolve(outImg);
        };
        outImg.onerror = () => {
          document.body.removeChild(holder);
          reject(new Error('No se pudo leer la imagen del código QR'));
        };
        outImg.src = img.src;
        return;
      }

      document.body.removeChild(holder);
      reject(new Error('No se pudo generar el código QR'));
    } catch (err) {
      if (holder.parentNode) document.body.removeChild(holder);
      reject(err);
    }
  });
}

// Traza un rectángulo con esquinas redondeadas compatible con cualquier navegador
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// Dibuja texto centrado con letter-spacing real en Canvas
function drawTrackedText(ctx, text, centerX, y, tracking = 0) {
  if (!tracking) {
    ctx.textAlign = 'center';
    ctx.fillText(text, centerX, y);
    return;
  }

  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth = widths.reduce((sum, w) => sum + w, 0) + tracking * Math.max(0, chars.length - 1);
  let cursorX = centerX - totalWidth / 2;

  ctx.textAlign = 'left';
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cursorX, y);
    cursorX += widths[i] + tracking;
  });
}

// Dibuja el monograma protagonista A & E con & dorado
function drawHeroMonogram(ctx, centerX, baselineY) {
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const sideFont = '600 36px "Cinzel", Georgia, serif';
  const ampFont = 'italic 500 38px "Cormorant Garamond", Georgia, serif';
  const gap = 8;

  ctx.font = sideFont;
  const wA = ctx.measureText('A').width;
  const wE = ctx.measureText('E').width;

  ctx.font = ampFont;
  const wAmp = ctx.measureText('&').width;

  const totalW = wA + gap + wAmp + gap + wE;
  let x = centerX - totalW / 2;

  ctx.font = sideFont;
  ctx.fillStyle = '#364533';
  ctx.fillText('A', x, baselineY);
  x += wA + gap;

  ctx.font = ampFont;
  ctx.fillStyle = '#c49e55';
  ctx.fillText('&', x, baselineY + 1);
  x += wAmp + gap;

  ctx.font = sideFont;
  ctx.fillStyle = '#364533';
  ctx.fillText('E', x, baselineY);
}

// Dibuja los nombres Alexis & Estefanía con auto-ajuste limpio y & dorado
function drawCoupleScript(ctx, centerX, baselineY, maxWidth = 286) {
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const scriptFamily = '"Allura", "Alex Brush", "Gabriola", "French Script MT", cursive';
  let size = 48;
  let w1 = 0;
  let wAmp = 0;
  let w2 = 0;
  let space = 0;

  while (size >= 28) {
    ctx.font = `400 ${size}px ${scriptFamily}`;
    w1 = ctx.measureText('Alexis').width;
    w2 = ctx.measureText('Estefanía').width;
    space = size * 0.22;

    ctx.font = `400 ${Math.round(size * 0.85)}px ${scriptFamily}`;
    wAmp = ctx.measureText('&').width;

    if (w1 + space + wAmp + space + w2 <= maxWidth) break;
    size -= 1;
  }

  const totalW = w1 + space + wAmp + space + w2;
  let x = centerX - totalW / 2;

  ctx.font = `400 ${size}px ${scriptFamily}`;
  ctx.fillStyle = '#3d4e3a';
  ctx.fillText('Alexis', x, baselineY);
  x += w1 + space;

  ctx.font = `400 ${Math.round(size * 0.85)}px ${scriptFamily}`;
  ctx.fillStyle = '#c49e55';
  ctx.fillText('&', x, baselineY - 1);
  x += wAmp + space;

  ctx.font = `400 ${size}px ${scriptFamily}`;
  ctx.fillStyle = '#3d4e3a';
  ctx.fillText('Estefanía', x, baselineY);
}

// Dibuja las 4 marcas de corte de imprenta fuera de cada tarjeta
function drawCropMarks(ctx, x, y, w, h) {
  const offset = 6;
  const len = 9;
  ctx.save();
  ctx.strokeStyle = '#b5a992';
  ctx.lineWidth = 0.8;

  // Superior izquierda
  ctx.beginPath();
  ctx.moveTo(x - offset, y - offset + len);
  ctx.lineTo(x - offset, y - offset);
  ctx.lineTo(x - offset + len, y - offset);
  ctx.stroke();

  // Superior derecha
  ctx.beginPath();
  ctx.moveTo(x + w + offset - len, y - offset);
  ctx.lineTo(x + w + offset, y - offset);
  ctx.lineTo(x + w + offset, y - offset + len);
  ctx.stroke();

  // Inferior izquierda
  ctx.beginPath();
  ctx.moveTo(x - offset, y + h + offset - len);
  ctx.lineTo(x - offset, y + h + offset);
  ctx.lineTo(x - offset + len, y + h + offset);
  ctx.stroke();

  // Inferior derecha
  ctx.beginPath();
  ctx.moveTo(x + w + offset - len, y + h + offset);
  ctx.lineTo(x + w + offset, y + h + offset);
  ctx.lineTo(x + w + offset, y + h + offset - len);
  ctx.stroke();

  ctx.restore();
}

// Dibuja una tarjeta de mesa completa (359 × 472 unidades = 9.5 × 12.5 cm)
function drawSingleWeddingCard(ctx, cx, cy, assets, qrSource) {
  const w = 359;
  const h = 472;
  const midX = cx + w / 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(cx, cy, w, h);
  ctx.clip();

  // 1. Fondo papel algodón marfil → crema arena
  const bg = ctx.createLinearGradient(cx, cy, cx + w * 0.65, cy + h);
  bg.addColorStop(0, '#fffefb');
  bg.addColorStop(0.55, '#f8f2e6');
  bg.addColorStop(1, '#efe5d1');
  ctx.fillStyle = bg;
  ctx.fillRect(cx, cy, w, h);

  // Resplandores suaves orgánicos
  const gLight = ctx.createRadialGradient(cx + w * 0.18, cy + h * 0.22, 0, cx + w * 0.18, cy + h * 0.22, 180);
  gLight.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  gLight.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gLight;
  ctx.fillRect(cx, cy, w, h);

  const gGold = ctx.createRadialGradient(cx + w * 0.86, cy + h * 0.78, 0, cx + w * 0.86, cy + h * 0.78, 175);
  gGold.addColorStop(0, 'rgba(212, 179, 111, 0.17)');
  gGold.addColorStop(1, 'rgba(212, 179, 111, 0)');
  ctx.fillStyle = gGold;
  ctx.fillRect(cx, cy, w, h);

  const gSage = ctx.createRadialGradient(cx + w * 0.12, cy + h * 0.84, 0, cx + w * 0.12, cy + h * 0.84, 170);
  gSage.addColorStop(0, 'rgba(92, 111, 86, 0.10)');
  gSage.addColorStop(1, 'rgba(92, 111, 86, 0)');
  ctx.fillStyle = gSage;
  ctx.fillRect(cx, cy, w, h);

  // 2. Doble marco fino dorado
  ctx.strokeStyle = 'rgba(196, 158, 85, 0.74)';
  ctx.lineWidth = 1;
  ctx.strokeRect(cx + 9.5, cy + 9.5, w - 19, h - 19);

  ctx.strokeStyle = 'rgba(196, 158, 85, 0.36)';
  ctx.lineWidth = 0.6;
  ctx.strokeRect(cx + 13.5, cy + 13.5, w - 27, h - 27);

  // 3. Ilustraciones botánicas en acuarela real (boda)
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (assets.floralTop) {
    const fw = 274;
    const fh = fw * (assets.floralTop.naturalHeight / assets.floralTop.naturalWidth);
    ctx.drawImage(assets.floralTop, midX - fw / 2, cy - 12, fw, fh);
  }

  if (assets.floralBL) {
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.drawImage(assets.floralBL, cx - 26, cy + h - 138 + 26, 138, 138);
    ctx.restore();
  }

  if (assets.floralBR) {
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.drawImage(assets.floralBR, cx + w - 138 + 26, cy + h - 138 + 26, 138, 138);
    ctx.restore();
  }

  // 4. Monograma protagonista A & E (limpio, grande, sin ornamentos)
  drawHeroMonogram(ctx, midX, cy + 148);

  // Subtítulo fecha
  ctx.font = '700 6.9px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#8c6d32';
  ctx.textBaseline = 'alphabetic';
  drawTrackedText(ctx, 'NUESTRA BODA · 26 · DIC · 2026', midX, cy + 163, 2.5);

  // 5. Nombres de los novios en cursiva manuscrita elegante (Allura)
  drawCoupleScript(ctx, midX, cy + 205, 290);

  // 6. Divisor minimalista dorado
  const divY = cy + 221;
  const leftLineGrad = ctx.createLinearGradient(midX - 72, divY, midX - 10, divY);
  leftLineGrad.addColorStop(0, 'rgba(196, 158, 85, 0)');
  leftLineGrad.addColorStop(1, 'rgba(196, 158, 85, 0.92)');
  ctx.strokeStyle = leftLineGrad;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(midX - 72, divY);
  ctx.lineTo(midX - 10, divY);
  ctx.stroke();

  const rightLineGrad = ctx.createLinearGradient(midX + 10, divY, midX + 72, divY);
  rightLineGrad.addColorStop(0, 'rgba(196, 158, 85, 0.92)');
  rightLineGrad.addColorStop(1, 'rgba(196, 158, 85, 0)');
  ctx.strokeStyle = rightLineGrad;
  ctx.beginPath();
  ctx.moveTo(midX + 10, divY);
  ctx.lineTo(midX + 72, divY);
  ctx.stroke();

  ctx.font = '400 8px "Montserrat", sans-serif';
  ctx.fillStyle = '#b89143';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', midX, divY + 0.5);

  // 7. Llamado editorial a compartir fotografías
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 8.5px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#465742';
  drawTrackedText(ctx, 'ÁLBUM DE FOTOGRAFÍAS', midX, cy + 243, 2.2);

  ctx.font = 'italic 400 12px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#555c52';
  ctx.textAlign = 'center';
  ctx.fillText('Ayúdanos a guardar cada sonrisa, abrazo y', midX, cy + 259);
  ctx.fillText('momento especial de nuestra boda', midX, cy + 273);

  // 8. Marco protagonista del Código QR (alto contraste garantizado)
  const matSize = 142;
  const matX = midX - matSize / 2;
  const matY = cy + 286;

  ctx.save();
  ctx.shadowColor = 'rgba(54, 69, 51, 0.14)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  roundRectPath(ctx, matX, matY, matSize, matSize, 10);
  const matGrad = ctx.createLinearGradient(matX, matY, matX + matSize, matY + matSize);
  matGrad.addColorStop(0, '#ffffff');
  matGrad.addColorStop(1, '#faf5ec');
  ctx.fillStyle = matGrad;
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, matX, matY, matSize, matSize, 10);
  ctx.strokeStyle = '#c9a763';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const quietSize = 132;
  const quietX = midX - quietSize / 2;
  const quietY = matY + (matSize - quietSize) / 2;
  roundRectPath(ctx, quietX, quietY, quietSize, quietSize, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = 'rgba(196, 158, 85, 0.28)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // QR con bordes perfectamente nítidos (sin suavizado borroso)
  if (qrSource) {
    const qrDraw = 116;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrSource, midX - qrDraw / 2, matY + (matSize - qrDraw) / 2, qrDraw, qrDraw);
    ctx.restore();
  }

  // 9. Insignia verde olivo sobre la base del marco QR
  const pillW = 162;
  const pillH = 19;
  const pillX = midX - pillW / 2;
  const pillY = matY + matSize - 10;

  ctx.save();
  ctx.shadowColor = 'rgba(45, 56, 43, 0.22)';
  ctx.shadowBlur = 9;
  ctx.shadowOffsetY = 3;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  const pillGrad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
  pillGrad.addColorStop(0, '#4b5d47');
  pillGrad.addColorStop(0.5, '#5c7056');
  pillGrad.addColorStop(1, '#4b5d47');
  ctx.fillStyle = pillGrad;
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.strokeStyle = '#d4b475';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = '600 6.3px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#fffaf0';
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, '✦  ESCANEA CON TU CÁMARA  ✦', midX, pillY + pillH / 2 + 0.5, 1.1);

  // 10. Cierre editorial limpio
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.font = 'italic 400 10.6px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#4f574d';
  ctx.fillText('¡Gracias por ser parte de nuestra historia!', midX, cy + 448);

  ctx.font = '700 5.9px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#8c6d32';
  drawTrackedText(ctx, 'TEPIC, PUGA, NAYARIT', midX, cy + 460, 1.9);

  // Borde exterior de corte
  ctx.strokeStyle = '#c9a763';
  ctx.lineWidth = 1;
  ctx.strokeRect(cx + 0.5, cy + 0.5, w - 1, h - 1);

  ctx.restore();
}

// Construye la hoja tamaño Carta completa (816 × 1056 unidades @ 300 DPI reales)
async function buildLetterSheetCanvas(driveUrl) {
  // Asegurar carga de fuentes editoriales antes de dibujar en canvas
  if (document.fonts && document.fonts.load) {
    try {
      await Promise.allSettled([
        document.fonts.load('400 48px "Allura"'),
        document.fonts.load('400 48px "Alex Brush"'),
        document.fonts.load('600 36px "Cinzel"'),
        document.fonts.load('700 12px "Cinzel"'),
        document.fonts.load('italic 400 14px "Cormorant Garamond"'),
        document.fonts.load('400 10px "Montserrat"')
      ]);
      await document.fonts.ready;
    } catch (_) {
      // Continuar con fuentes disponibles si el navegador no soporta FontFaceSet.load
    }
  }

  // Cargar ilustraciones botánicas locales y generar QR local en paralelo
  const [floralTop, floralBL, floralBR, qrSource] = await Promise.all([
    loadPrintImage('assets/qr_floral_top.png'),
    loadPrintImage('assets/qr_floral_bl.png'),
    loadPrintImage('assets/qr_floral_br.png'),
    createQrCanvas(driveUrl, 600)
  ]);

  const LOGICAL_W = 816;   // 8.5 in @ 96 dpi
  const LOGICAL_H = 1056;  // 11 in @ 96 dpi
  const DPI_SCALE = 3.125; // 2550 × 3300 px = 300 DPI exactos

  const sheetCanvas = document.createElement('canvas');
  sheetCanvas.width = Math.round(LOGICAL_W * DPI_SCALE);
  sheetCanvas.height = Math.round(LOGICAL_H * DPI_SCALE);

  const ctx = sheetCanvas.getContext('2d');
  ctx.scale(DPI_SCALE, DPI_SCALE);

  // Fondo blanco limpio de la hoja Carta
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Encabezado y pie de guía de impresión
  ctx.fillStyle = '#9b9282';
  ctx.font = '400 6.8px "Montserrat", sans-serif';
  ctx.textBaseline = 'alphabetic';
  drawTrackedText(ctx, 'TARJETAS DE MESA · ÁLBUM DE FOTOS · ALEXIS & ESTEFANÍA · 4 POR HOJA (9.5 × 12.5 CM)', LOGICAL_W / 2, 23, 1.25);

  ctx.fillStyle = '#8f8778';
  ctx.font = '400 6.7px "Montserrat", sans-serif';
  drawTrackedText(
    ctx,
    'Imprimir en tamaño Carta al 100% (escala real) · Sugerencia: cartulina opalina o papel couché de 200–300 g · Recortar por las marcas de esquina',
    LOGICAL_W / 2,
    LOGICAL_H - 16,
    0.45
  );

  // Cuadrícula 2 × 2 vertical (359 × 472 cada tarjeta, 24 de separación)
  const cardW = 359;
  const cardH = 472;
  const gap = 24;
  const startX = (LOGICAL_W - (cardW * 2 + gap)) / 2;
  const startY = (LOGICAL_H - (cardH * 2 + gap)) / 2;
  const assets = { floralTop, floralBL, floralBR };

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const cx = startX + col * (cardW + gap);
      const cy = startY + row * (cardH + gap);
      drawCropMarks(ctx, cx, cy, cardW, cardH);
      drawSingleWeddingCard(ctx, cx, cy, assets, qrSource);
    }
  }

  return sheetCanvas;
}

// Genera y descarga la hoja tamaño carta (4 tarjetas verticales en PDF 300 DPI)
async function generateQrCardsSheetPdf(btn) {
  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span>⏳ Preparando hoja tamaño carta...</span>';
  }

  try {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error('La librería jsPDF aún no cargó. Recarga la página e inténtalo de nuevo.');
    }

    const driveLinkEl = document.getElementById('driveUploadBtn');
    const driveUrl = window.WEDDING_DRIVE_FOLDER_URL
      || (driveLinkEl ? driveLinkEl.href : QR_CARD_DRIVE_FALLBACK);

    const sheetCanvas = await buildLetterSheetCanvas(driveUrl);
    const imgData = sheetCanvas.toDataURL('image/png');

    const pdf = new window.jspdf.jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'letter'
    });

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
    console.error('Error generando PDF de tarjetas QR:', err?.name || '', err?.message || err);
    const detail = err && err.message ? `\n\n(${err.message})` : '';
    alert(`Hubo un detalle al generar el archivo PDF. Inténtalo nuevamente.${detail}`);
    if (btn) {
      btn.innerHTML = originalHtml;
      btn.disabled = false;
    }
  }
}

function initQrCardsPdf() {
  const btn = document.getElementById('downloadQrCardsPdfBtn');
  if (!btn) return;
  btn.addEventListener('click', () => generateQrCardsSheetPdf(btn));
}
