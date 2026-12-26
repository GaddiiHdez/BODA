/* ========================================================
   FORMULARIO RSVP INTELIGENTE & SINCRONIZACIÓN
======================================================== */

// URL de Google Apps Script para almacenar confirmaciones en Google Sheets
const GOOGLE_SHEETS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxdKd2XEzLB4MMrrR8sbjzlumoQJhDo53aPWI16nruOZ_bok91p6uIfQRah5-Gess46/exec";

// Teléfono oficial de WhatsApp para recibir las confirmaciones (+52 1 311 255 6817)
const WHATSAPP_PHONE_NUMBER = "5213112556817";

// Clave de localStorage para recordar el último pase confirmado en este dispositivo
const SAVED_TICKET_STORAGE_KEY = "rsvp_last_ticket";

// Guardar en Google Sheets en segundo plano (si se reactiva el formulario)
async function saveToGoogleSheets(record) {
  if (!GOOGLE_SHEETS_SCRIPT_URL) return;
  try {
    await fetch(GOOGLE_SHEETS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    });
    console.log('Registro sincronizado con Google Sheets');
  } catch (err) {
    console.warn('Nota sobre Google Sheets (no bloquea el pase):', err);
  }
}

// Normalizar texto (minúsculas, sin acentos ni espacios extra)
function normalizeRsvpText(str) {
  if (!str) return "";
  return str.toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Normalizar valor de pases (si en Sheets aparece #NUM!, mostrar 5+)
function formatPassCount(value) {
  if (value === null || value === undefined) return "1";
  const str = String(value).trim();
  if (!str || str.toUpperCase().includes("#NUM")) return "5+";
  return str;
}

// Construir enlace de WhatsApp con los datos de confirmación
function buildRsvpWhatsAppUrl({ guestName, attendance, guestCount, ticketCode, guestMessage }) {
  let text = `¡Hola Alexis y Estefanía! 💍✨\n\n`;

  if (attendance === 'si') {
    text += `Confirmo con mucha alegría mi asistencia a su boda el *26 de Diciembre de 2026*.\n\n`;
    text += `👤 *Invitado / Familia:* ${guestName}\n`;
    text += `🎟️ *Pases Confirmados:* ${guestCount} persona(s)\n`;
    text += `🏷️ *Código de Boleto:* ${ticketCode}\n`;
  } else {
    text += `Muchísimas gracias por la invitación a su boda. Lamentablemente no podré asistir, pero les envío todo mi cariño y bendiciones en esta maravillosa etapa. ❤️\n\n`;
    text += `👤 *De parte de:* ${guestName}\n`;
  }

  if (guestMessage) {
    text += `💌 *Mensaje:* "${guestMessage}"\n`;
  }

  text += `\n¡Felicidades por su matrimonio! 🥂🌿`;

  return `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(text)}`;
}

// Guardar último pase confirmado en este navegador
function saveTicketLocally(record) {
  try {
    localStorage.setItem(SAVED_TICKET_STORAGE_KEY, JSON.stringify(record));
  } catch (err) {
    console.warn('No se pudo guardar el pase en localStorage:', err);
  }
}

// Leer último pase confirmado de este navegador
function loadSavedTicket() {
  try {
    const raw = localStorage.getItem(SAVED_TICKET_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !data.guestName || !data.ticketCode || data.ticketCode === 'N/A') return null;
    return data;
  } catch (err) {
    return null;
  }
}

// Mostrar banner de acceso rápido si existe un pase guardado en este dispositivo
function renderSavedTicketBanner() {
  const banner = document.getElementById('savedTicketBanner');
  const nameEl = document.getElementById('savedTicketName');
  const metaEl = document.getElementById('savedTicketMeta');
  const reopenBtn = document.getElementById('reopenSavedTicketBtn');
  if (!banner) return;

  const saved = loadSavedTicket();
  if (!saved) {
    banner.hidden = true;
    return;
  }

  const countText = formatPassCount(saved.guestCount);
  if (nameEl) nameEl.textContent = saved.guestName;
  if (metaEl) metaEl.textContent = `${countText} pase(s) · ${saved.ticketCode}`;
  banner.hidden = false;

  if (reopenBtn) {
    reopenBtn.onclick = () => {
      const whatsappUrl = buildRsvpWhatsAppUrl({
        guestName: saved.guestName,
        attendance: 'si',
        guestCount: countText,
        ticketCode: saved.ticketCode,
        guestMessage: saved.guestMessage || ''
      });
      if (typeof openTicketModal === 'function') {
        openTicketModal({
          guestName: saved.guestName,
          guestCount: countText,
          ticketCode: saved.ticketCode,
          whatsappUrl
        });
      }
    };
  }
}

// Consultar pase registrado en Google Sheets (requiere doGet en Apps Script)
async function lookupGuestTicket(query) {
  if (!GOOGLE_SHEETS_SCRIPT_URL) {
    throw new Error('URL de Google Sheets no configurada');
  }
  const url = `${GOOGLE_SHEETS_SCRIPT_URL}?action=lookup&query=${encodeURIComponent(query)}`;
  const response = await fetch(url, { method: 'GET', redirect: 'follow' });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    throw new Error('LOOKUP_NOT_DEPLOYED');
  }
  return data;
}

// Inicializar el formulario RSVP y vinculación con WhatsApp y Boleto
function initRsvpForm() {
  const pillSi = document.getElementById('pillSi');
  const pillNo = document.getElementById('pillNo');
  const guestCountGroup = document.getElementById('guestCountGroup');
  const sendRsvpBtn = document.getElementById('sendRsvpWhatsApp');

  // Mostrar pase guardado en este dispositivo (si existe)
  renderSavedTicketBanner();

  // Inicializar panel de recuperación de pase
  initRecoverTicketPanel();

  // Alternar selección entre Sí / No
  if (pillSi && pillNo) {
    const radioInputs = document.querySelectorAll('input[name="attendance"]');
    radioInputs.forEach((input) => {
      input.addEventListener('change', () => {
        if (input.value === 'si') {
          pillSi.classList.add('active');
          pillNo.classList.remove('active');
          if (guestCountGroup) guestCountGroup.style.display = 'block';
        } else {
          pillNo.classList.add('active');
          pillSi.classList.remove('active');
          if (guestCountGroup) guestCountGroup.style.display = 'none';
        }
      });
    });
  }

  // Manejo del envío
  if (sendRsvpBtn) {
    sendRsvpBtn.addEventListener('click', async () => {
      const guestNameInput = document.getElementById('guestName');
      const guestName = guestNameInput ? guestNameInput.value.trim() : '';

      if (!guestName) {
        alert('Por favor ingresa tu nombre completo antes de enviar tu confirmación.');
        if (guestNameInput) guestNameInput.focus();
        return;
      }

      const attendance = document.querySelector('input[name="attendance"]:checked')?.value || 'si';
      const guestCount = document.getElementById('guestCount')?.value || '1';
      const guestMessage = document.getElementById('guestMessage')?.value.trim() || '';

      // Evitar duplicados por dispositivo para un mismo invitado
      const normalizedNameKey = `rsvp_ticket_${normalizeRsvpText(guestName).replace(/\s+/g, '_')}`;
      const savedCode = localStorage.getItem(normalizedNameKey);
      const ticketCode = savedCode || generateTicketCode();
      if (!savedCode && attendance === 'si') {
        localStorage.setItem(normalizedNameKey, ticketCode);
      }

      // Registro en Google Sheets
      saveToGoogleSheets({
        timestamp: new Date().toLocaleString('es-MX'),
        guestName: guestName,
        attendance: attendance === 'si' ? 'Confirmado' : 'Declinado',
        guestCount: attendance === 'si' ? guestCount : '0',
        guestMessage: guestMessage,
        ticketCode: attendance === 'si' ? ticketCode : 'N/A'
      });

      const whatsappUrl = buildRsvpWhatsAppUrl({
        guestName,
        attendance,
        guestCount,
        ticketCode,
        guestMessage
      });

      // Si asiste, guardar localmente, actualizar banner y abrir el pase de gala
      if (attendance === 'si') {
        saveTicketLocally({
          guestName,
          guestCount,
          ticketCode,
          guestMessage,
          savedAt: new Date().toISOString()
        });
        renderSavedTicketBanner();

        if (typeof openTicketModal === 'function') {
          openTicketModal({
            guestName,
            guestCount,
            ticketCode,
            whatsappUrl
          });
        }
      } else {
        window.open(whatsappUrl, '_blank');
      }
    });
  }
}

// Inicializar buscador para recuperar pase (localStorage + Google Sheets)
function initRecoverTicketPanel() {
  const toggleBtn = document.getElementById('recoverTicketToggle');
  const panel = document.getElementById('recoverTicketPanel');
  const queryInput = document.getElementById('recoverQuery');
  const searchBtn = document.getElementById('recoverTicketBtn');
  const statusEl = document.getElementById('recoverTicketStatus');

  if (!toggleBtn || !panel || !queryInput || !searchBtn) return;

  const setStatus = (msg, type = '') => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = `recover-ticket-status${type ? ' ' + type : ''}`;
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = !panel.hidden;
    panel.hidden = isOpen;
    toggleBtn.setAttribute('aria-expanded', String(!isOpen));
    toggleBtn.classList.toggle('is-open', !isOpen);
    if (!isOpen) {
      queryInput.focus();
    }
  });

  const handleSearch = async () => {
    const rawQuery = queryInput.value.trim();
    if (!rawQuery) {
      setStatus('Escribe tu nombre completo o tu código de boleto.', 'is-error');
      queryInput.focus();
      return;
    }

    const normQuery = normalizeRsvpText(rawQuery);
    const saved = loadSavedTicket();

    // 1. Coincidencia inmediata en este mismo dispositivo
    if (
      saved &&
      (normalizeRsvpText(saved.guestName) === normQuery ||
        normalizeRsvpText(saved.ticketCode) === normQuery)
    ) {
      const countText = formatPassCount(saved.guestCount);
      setStatus('¡Pase encontrado en este dispositivo!', 'is-success');
      if (typeof openTicketModal === 'function') {
        openTicketModal({
          guestName: saved.guestName,
          guestCount: countText,
          ticketCode: saved.ticketCode,
          whatsappUrl: buildRsvpWhatsAppUrl({
            guestName: saved.guestName,
            attendance: 'si',
            guestCount: countText,
            ticketCode: saved.ticketCode,
            guestMessage: saved.guestMessage || ''
          })
        });
      }
      return;
    }

    // 2. Consulta en Google Sheets (funciona en cualquier dispositivo)
    const originalBtnText = searchBtn.textContent;
    searchBtn.disabled = true;
    searchBtn.textContent = 'Buscando...';
    setStatus('Consultando tu registro...', '');

    try {
      const result = await lookupGuestTicket(rawQuery);

      if (result && result.status === 'found' && result.record) {
        const rec = result.record;
        const isNo = (rec.attendance || '').toLowerCase().startsWith('no');

        if (isNo) {
          setStatus(
            `Encontramos el registro de ${rec.guestName} (marcado como "No podré asistir"). Si cambiaste de planes, puedes volver a confirmar arriba.`,
            'is-info'
          );
          return;
        }

        const countText = formatPassCount(rec.guestCount);
        const ticketCode = rec.ticketCode && rec.ticketCode !== 'N/A' ? rec.ticketCode : 'AE-26DEC-0000';

        // Guardar en caché local para que la próxima vez abra en un clic
        saveTicketLocally({
          guestName: rec.guestName,
          guestCount: countText,
          ticketCode,
          guestMessage: rec.guestMessage || '',
          savedAt: new Date().toISOString()
        });
        renderSavedTicketBanner();

        setStatus(`¡Listo! Mostrando el pase de ${rec.guestName}.`, 'is-success');

        if (typeof openTicketModal === 'function') {
          openTicketModal({
            guestName: rec.guestName,
            guestCount: countText,
            ticketCode,
            whatsappUrl: buildRsvpWhatsAppUrl({
              guestName: rec.guestName,
              attendance: 'si',
              guestCount: countText,
              ticketCode,
              guestMessage: rec.guestMessage || ''
            })
          });
        }
      } else {
        setStatus(
          'No encontramos un registro con ese nombre o código. Verifica que esté escrito igual que al confirmar o contáctanos por WhatsApp.',
          'is-error'
        );
      }
    } catch (err) {
      if (err && err.message === 'LOOKUP_NOT_DEPLOYED') {
        setStatus(
          'La búsqueda en línea aún no está activada en la hoja de Google. Intenta abrir tu pase desde el mismo celular donde confirmaste o escríbenos por WhatsApp.',
          'is-error'
        );
      } else {
        setStatus(
          'No fue posible consultar tu pase en este momento. Revisa tu conexión e intenta nuevamente.',
          'is-error'
        );
      }
    } finally {
      searchBtn.disabled = false;
      searchBtn.textContent = originalBtnText;
    }
  };

  searchBtn.addEventListener('click', handleSearch);
  queryInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  });
}
