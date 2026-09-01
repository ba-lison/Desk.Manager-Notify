// Desk Notify — Content Script (HUD Toast v1.9.0)
(() => {
  if (window !== window.top) return;

  function isExtensionValid() {
    return typeof chrome !== 'undefined' && chrome.runtime && !!chrome.runtime.id;
  }
  if (!isExtensionValid()) return;

  if (window.__DESKNOTIFY_HUD__) return;
  window.__DESKNOTIFY_HUD__ = true;

  const isDeskDomain = location.hostname.includes('desk.ms');

  if (isDeskDomain) {
    try { chrome.storage.local.set({ deskOrigin: location.origin }).catch(() => {}); } catch (e) {}

    // 1) Injetar interceptor de rede no contexto da página do Desk
    try {
      const script = document.createElement('script');
      script.src = chrome.runtime.getURL('content/interceptor-main.js');
      script.onload = () => script.remove();
      (document.head || document.documentElement).appendChild(script);
    } catch (e) {}

    // 2) Keepalive por porta com proteção contra BFCache
    let keepalivePort = null;
    function connectKeepalive() {
      if (!isExtensionValid()) return;
      try {
        if (keepalivePort) {
          try { keepalivePort.disconnect(); } catch (e) {}
          keepalivePort = null;
        }
        keepalivePort = chrome.runtime.connect({ name: 'desk-keepalive' });
        keepalivePort.onDisconnect.addListener(() => {
          if (chrome.runtime && chrome.runtime.lastError) {
            const _ = chrome.runtime.lastError.message;
          }
          keepalivePort = null;
        });
      } catch (e) {
        if (chrome.runtime && chrome.runtime.lastError) {
          const _ = chrome.runtime.lastError.message;
        }
        keepalivePort = null;
      }
    }

    connectKeepalive();
    setInterval(() => {
      if (!keepalivePort) connectKeepalive();
      else {
        try { keepalivePort.disconnect(); } catch (e) {}
        keepalivePort = null;
        connectKeepalive();
      }
    }, 240000);

    window.addEventListener('pagehide', () => {
      if (keepalivePort) {
        try { keepalivePort.disconnect(); } catch (e) {}
        keepalivePort = null;
      }
    });

    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        connectKeepalive();
      }
    });

    // 3) Mensagens vindas do interceptor
    let activityPingTimer = null;
    window.addEventListener('message', (event) => {
      if (event.source !== window || event.origin !== location.origin || !event.data) return;
      if (!isExtensionValid()) return;

      if (event.data.source === 'DESKNOTIFY_AUTH' && event.data.authHeader) {
        chrome.storage.local.set({ authHeader: event.data.authHeader }).catch(() => {});
        return;
      }
      if (event.data.source === 'DESKNOTIFY_ACTIVITY') {
        if (activityPingTimer) clearTimeout(activityPingTimer);
        activityPingTimer = setTimeout(() => {
          try {
            chrome.runtime.sendMessage({ type: 'DESK_ACTIVITY' }, () => {
              if (chrome.runtime && chrome.runtime.lastError) {
                const _ = chrome.runtime.lastError.message;
              }
            });
          } catch (e) {}
        }, 500);
      }
    });
  }

  // 4) HUD Toast
  let hudContainer = null;
  function ensureHudContainer() {
    if (!hudContainer || !document.body.contains(hudContainer)) {
      hudContainer = document.createElement('div');
      hudContainer.id = 'desknotify-hud-container';
      document.body.appendChild(hudContainer);
    }
    return hudContainer;
  }

  function showHudToast(payload) {
    if (!payload) return;
    const container = ensureHudContainer();
    const toast = document.createElement('div');

    const itemType = payload.type || 'reply';
    let tagText = 'RESPOSTA DO CLIENTE';

    if (itemType === 'coverage') {
      const opName = (payload.operatorName || 'Colega').toUpperCase();
      tagText = `COBERTURA • ${opName}`;
    } else if (itemType === 'new') {
      tagText = 'NOVO NA FILA';
    } else if (itemType === 'status') {
      tagText = 'MUDANÇA DE STATUS';
    } else if (itemType === 'mine') {
      tagText = 'MEU CHAMADO';
    }

    const isLight = payload.theme === 'light';
    toast.className = `desknotify-hud-toast ${isLight ? 'light-theme' : ''}`;
    const accent = payload.accentColor || (isLight ? '#0237FF' : '#0086FF');
    toast.style.setProperty('--accent-color', accent);
    toast.style.setProperty('--accent-text', accent);

    const ticketCode = payload.code || '#CHAMADO';
    const companyName = payload.company || '—';
    const clientName = payload.client || 'Solicitante';
    const replyTime = payload.replyTime || formatCurrentTime();
    const software = softwareFromSubject(payload.subject);
    const operatorName = payload.operatorName || '';

    toast.innerHTML = `
      <div class="desknotify-hud-company-row">
        <span class="desknotify-hud-company">${escapeHtml(companyName)}</span>
        <div class="desknotify-hud-top-meta">
          <span class="desknotify-hud-time">${escapeHtml(replyTime)}</span>
          <button class="desknotify-hud-close-btn" title="Fechar">&times;</button>
        </div>
      </div>
      <div class="desknotify-hud-main-row">
        <span class="desknotify-hud-code">${escapeHtml(ticketCode)}</span>
        <span class="desknotify-hud-tag">${escapeHtml(tagText)}</span>
      </div>
      <div class="desknotify-hud-user-row">
        <span class="desknotify-hud-user-label">Solicitante:</span>
        <span class="desknotify-hud-user-name">${escapeHtml(clientName)}</span>
      </div>
      ${(itemType === 'coverage' && operatorName) ? `
      <div class="desknotify-hud-user-row">
        <span class="desknotify-hud-user-label">Responsável:</span>
        <span class="desknotify-hud-op-name">${escapeHtml(operatorName)}</span>
      </div>` : ''}
      ${software ? `
      <div class="desknotify-hud-user-row">
        <span class="desknotify-hud-user-label">Software:</span>
        <span class="desknotify-hud-sw-name">${escapeHtml(software)}</span>
      </div>` : ''}
      <div class="desknotify-hud-progress"></div>
    `;

    toast.addEventListener('click', (e) => {
      if (e.target.closest('.desknotify-hud-close-btn')) return;
      if (isDeskDomain) {
        focusTicketInDOM(ticketCode);
      } else {
        chrome.runtime.sendMessage({ type: 'NAVIGATE_TO_TICKET', code: ticketCode });
      }
    });

    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('active'));

    const closeToast = () => {
      toast.classList.remove('active');
      toast.classList.add('closing');
      setTimeout(() => { if (toast.parentElement) toast.remove(); }, 350);
    };

    const closeBtn = toast.querySelector('.desknotify-hud-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeToast(); });

    setTimeout(closeToast, 7000);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function formatCurrentTime() {
    return new Date().toTimeString().split(' ')[0];
  }

  function softwareFromSubject(subject) {
    if (!subject) return '';
    const parts = String(subject).trim().split(/\s[-–—]\s/);
    return parts.length > 1 ? parts[0].trim() : '';
  }

  function focusTicketInDOM(ticketCode) {
    const cleanCode = String(ticketCode || '').replace('#', '').trim();
    if (!cleanCode) return false;
    const rows = document.querySelectorAll('tr, .ui-grid-row, .chamado-row');
    for (const row of rows) {
      if (row.innerText && row.innerText.includes(cleanCode)) {
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
        row.style.outline = '2px solid var(--accent-color, #0237FF)';
        row.click();
        setTimeout(() => { row.style.outline = ''; }, 3000);
        return true;
      }
    }
    return false;
  }

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'RENDER_HUD_TOAST') {
      showHudToast(request.payload);
      sendResponse({ status: 'ok' });
    } else if (request.type === 'FOCUS_TICKET') {
      const found = focusTicketInDOM(request.code);
      sendResponse({ found });
    }
    return true;
  });
})();
