// Desk Notify — Popup Script (v1.18.0)

document.addEventListener('DOMContentLoaded', async () => {
  // Elements - Navigation & Status
  const tabButtons = document.querySelectorAll('.nav-tab');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const badgeFeedCount = document.getElementById('badge-feed-count');
  const notifList = document.getElementById('notification-list');
  const emptyState = document.getElementById('empty-state');
  const statusDot = document.getElementById('status-dot');
  const statusLabel = document.getElementById('status-label');

  // Header Actions
  const btnTheme = document.getElementById('btn-theme');
  const iconThemeLight = document.getElementById('icon-theme-light');
  const iconThemeDark = document.getElementById('icon-theme-dark');
  const btnDnd = document.getElementById('btn-dnd');
  const iconBell = document.getElementById('icon-bell');
  const iconBellOff = document.getElementById('icon-bell-off');
  const btnOpenDesk = document.getElementById('btn-open-desk');

  // Feed Actions
  const btnMarkAllRead = document.getElementById('btn-mark-all-read');
  const btnClearHistory = document.getElementById('btn-clear-history');

  // API Credentials
  const setApiPublic = document.getElementById('set-api-public');
  const setApiOperator = document.getElementById('set-api-operator');
  const btnSaveApi = document.getElementById('btn-save-api');
  const credStatus = document.getElementById('cred-status');

  // Filas Monitoradas
  const setQueueMeus = document.getElementById('set-queue-meus');
  const setQueueFila = document.getElementById('set-queue-fila');

  // Modo Cobertura
  const setCoverageActive = document.getElementById('set-coverage-active');
  const btnRefreshOperators = document.getElementById('btn-refresh-operators');
  const inputSearchOperator = document.getElementById('input-search-operator');
  const operatorsContainer = document.getElementById('operators-container');

  // Notificações & Sinalização
  const setReplies = document.getElementById('set-replies');
  const setStatus = document.getElementById('set-status');
  const setHudGlobal = document.getElementById('set-hud-global');
  const setSound = document.getElementById('set-sound');
  const setSoundStyle = document.getElementById('set-sound-style');
  const setVolume = document.getElementById('set-volume');

  // Tema & Cores
  const colorSwatches = document.querySelectorAll('.color-swatch');
  const inputCustomColor = document.getElementById('input-custom-color');
  const customColorIndicator = document.getElementById('custom-color-indicator');

  // Ações de Teste
  const btnTestNotification = document.getElementById('btn-test-notification');
  const btnTestCoverage = document.getElementById('btn-test-coverage');

  let currentOperators = [];
  let currentCoveredOps = [];

  // Tab switching
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.dataset.tab;
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // ---------------------------------------------------------------------------
  // Tema Claro / Escuro
  // ---------------------------------------------------------------------------
  function applyTheme(theme) {
    const isLight = theme === 'light';
    document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
    if (iconThemeLight && iconThemeDark) {
      iconThemeLight.style.display = isLight ? 'none' : 'block';
      iconThemeDark.style.display = isLight ? 'block' : 'none';
    }
    if (btnTheme) {
      btnTheme.title = isLight ? 'Alternar para Modo Escuro' : 'Alternar para Modo Claro';
    }
  }

  if (btnTheme) {
    btnTheme.addEventListener('click', async () => {
      const data = await chrome.storage.local.get(['theme']);
      const currentTheme = data.theme || 'dark';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      await chrome.storage.local.set({ theme: nextTheme });
      applyTheme(nextTheme);
    });
  }

  // ---------------------------------------------------------------------------
  // Cor Principal / Accent Color
  // ---------------------------------------------------------------------------
  function applyAccentColor(color) {
    if (!color) return;
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    let effectiveColor = color;
    if (color === '#0237FF' || color === '#0086FF') {
      effectiveColor = (currentTheme === 'light') ? '#0237FF' : '#0086FF';
    }

    document.documentElement.style.setProperty('--accent-color', effectiveColor);
    document.documentElement.style.setProperty('--accent-text', effectiveColor);

    let matchedSwatch = false;
    colorSwatches.forEach(swatch => {
      const swatchColor = swatch.dataset.color.toLowerCase();
      if (swatchColor === color.toLowerCase() || 
         ((color === '#0237FF' || color === '#0086FF') && (swatchColor === '#0237ff' || swatchColor === '#0086ff'))) {
        swatch.classList.add('active');
        matchedSwatch = true;
      } else {
        swatch.classList.remove('active');
      }
    });

    if (inputCustomColor) {
      inputCustomColor.value = effectiveColor;
    }
    if (customColorIndicator) {
      customColorIndicator.textContent = matchedSwatch ? 'Personalizar' : effectiveColor.toUpperCase();
    }
  }

  colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', async (e) => {
      e.preventDefault();
      const selectedColor = swatch.dataset.color;
      applyAccentColor(selectedColor);
      await chrome.storage.local.set({ accentColor: selectedColor });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
    });
  });

  if (inputCustomColor) {
    inputCustomColor.addEventListener('input', async () => {
      const selectedColor = inputCustomColor.value;
      applyAccentColor(selectedColor);
      await chrome.storage.local.set({ accentColor: selectedColor });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
    });
  }

  // ---------------------------------------------------------------------------
  // Load and apply state
  // ---------------------------------------------------------------------------
  async function loadState() {
    const data = await chrome.storage.local.get(null);

    // Apply Theme & Accent Color
    applyTheme(data.theme || 'dark');
    applyAccentColor(data.accentColor || '#0086FF');

    // Connection Status
    if (statusDot && statusLabel) {
      if (data.connected !== false) {
        statusDot.className = 'status-dot';
        statusLabel.innerText = 'CONECTADO AO DESK';
      } else {
        statusDot.className = 'status-dot disconnected';
        statusLabel.innerText = 'DESK DESCONECTADO';
      }
    }

    // DND
    if (btnDnd) {
      if (data.dndMode) {
        btnDnd.classList.add('active');
        btnDnd.title = 'Modo Não Perturbe (Ativo)';
        if (iconBell && iconBellOff) {
          iconBell.style.display = 'none';
          iconBellOff.style.display = 'block';
        }
      } else {
        btnDnd.classList.remove('active');
        btnDnd.title = 'Modo Não Perturbe (Silenciar)';
        if (iconBell && iconBellOff) {
          iconBell.style.display = 'block';
          iconBellOff.style.display = 'none';
        }
      }
    }

    // Coverage State
    if (setCoverageActive) {
      setCoverageActive.checked = data.coverageEnabled !== false;
    }
    currentCoveredOps = Array.isArray(data.coveredOperators) ? data.coveredOperators : [];
    currentOperators = Array.isArray(data.operatorsList) ? data.operatorsList : [];

    if (currentOperators.length === 0) {
      refreshOperatorsList();
    } else {
      renderOperatorsList(currentOperators, currentCoveredOps, inputSearchOperator ? inputSearchOperator.value : '');
    }

    // Queues
    if (setQueueMeus) setQueueMeus.checked = data.queueMeusChamados !== false;
    if (setQueueFila) setQueueFila.checked = data.queueNaFila !== false;

    // Notificações & Sinalização
    if (setReplies) setReplies.checked = data.notifyReplies !== false;
    if (setStatus) setStatus.checked = data.notifyStatus !== false;
    if (setHudGlobal) setHudGlobal.checked = (data.hudScope !== 'desk');
    if (setSound) setSound.checked = data.soundEnabled !== false;
    if (setSoundStyle && data.soundStyle) setSoundStyle.value = data.soundStyle;
    if (setVolume && typeof data.volume === 'number') setVolume.value = data.volume;

    // API credentials
    if (setApiPublic && data.apiPublicKey) setApiPublic.value = data.apiPublicKey;
    if (setApiOperator && data.apiOperatorKey) setApiOperator.value = data.apiOperatorKey;
    renderCredStatus(data);

    // Notifications Feed
    renderHistory(data.notificationHistory || []);
  }

  // ---------------------------------------------------------------------------
  // Operadores e Cobertura
  // ---------------------------------------------------------------------------
  async function refreshOperatorsList() {
    if (operatorsContainer) {
      operatorsContainer.innerHTML = '<div class="operators-loading">Consultando operadores da equipe...</div>';
    }
    chrome.runtime.sendMessage({ type: 'FETCH_OPERATORS' }, (resp) => {
      if (resp && Array.isArray(resp.operators)) {
        currentOperators = resp.operators;
        renderOperatorsList(currentOperators, currentCoveredOps, inputSearchOperator ? inputSearchOperator.value : '');
      } else {
        if (operatorsContainer) {
          operatorsContainer.innerHTML = '<div class="operators-empty">Nenhum operador encontrado ou sessão desconectada.</div>';
        }
      }
    });
  }

  if (btnRefreshOperators) {
    btnRefreshOperators.addEventListener('click', (e) => {
      e.preventDefault();
      refreshOperatorsList();
    });
  }

  if (inputSearchOperator) {
    inputSearchOperator.addEventListener('input', () => {
      renderOperatorsList(currentOperators, currentCoveredOps, inputSearchOperator.value);
    });
  }

  function renderOperatorsList(operators, coveredOps, filterText = '') {
    if (!operatorsContainer) return;
    operatorsContainer.innerHTML = '';

    const term = filterText.trim().toLowerCase();
    const filtered = operators.filter(op => {
      if (!term) return true;
      return (op.name && op.name.toLowerCase().includes(term)) ||
             (op.email && op.email.toLowerCase().includes(term)) ||
             (op.group && op.group.toLowerCase().includes(term));
    });

    if (filtered.length === 0) {
      operatorsContainer.innerHTML = `<div class="operators-empty">${term ? 'Nenhum colega corresponde à busca.' : 'Nenhum operador cadastrado.'}</div>`;
      return;
    }

    filtered.forEach(op => {
      const isChecked = coveredOps.some(cov => {
        if (!cov) return false;
        if (typeof cov === 'string') return cov === op.id || cov.toLowerCase() === op.name.toLowerCase();
        return (cov.id && cov.id === op.id) || (cov.name && cov.name.toLowerCase() === op.name.toLowerCase());
      });

      const row = document.createElement('div');
      row.className = `operator-row ${isChecked ? 'active' : ''}`;

      const initials = op.name.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || 'OP';
      const subInfo = op.group || op.email || `ID: #${op.id}`;

      row.innerHTML = `
        <div class="operator-meta">
          <div class="operator-avatar">${initials}</div>
          <div class="operator-name-block">
            <span class="operator-name">${escapeHtml(op.name)}</span>
            <span class="operator-sub">${escapeHtml(subInfo)}</span>
          </div>
        </div>
        <input type="checkbox" class="operator-checkbox" ${isChecked ? 'checked' : ''}>
      `;

      const cb = row.querySelector('.operator-checkbox');
      const toggleCheck = async (e) => {
        if (e.target !== cb) cb.checked = !cb.checked;
        const checked = cb.checked;
        row.classList.toggle('active', checked);

        const data = await chrome.storage.local.get(['coveredOperators']);
        let list = Array.isArray(data.coveredOperators) ? data.coveredOperators : [];

        if (checked) {
          if (!list.some(c => (c.id && c.id === op.id) || (typeof c === 'string' && c === op.id))) {
            list.push({ id: op.id, name: op.name });
          }
        } else {
          list = list.filter(c => {
            if (typeof c === 'string') return c !== op.id && c.toLowerCase() !== op.name.toLowerCase();
            return c.id !== op.id && c.name.toLowerCase() !== op.name.toLowerCase();
          });
        }

        currentCoveredOps = list;
        await chrome.storage.local.set({ coveredOperators: list });
        chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
      };

      row.addEventListener('click', toggleCheck);
      operatorsContainer.appendChild(row);
    });
  }

  function renderCredStatus(data) {
    if (!credStatus) return;
    if (data.rateLimited === true && data.rateLimitUntil > Date.now()) {
      const sec = Math.ceil((data.rateLimitUntil - Date.now()) / 1000);
      credStatus.className = 'cred-status fail';
      credStatus.innerText = `⏳ Limite de requisições da API atingido (HTTP 429). Recuando polling automaticamente (${sec}s)...`;
      return;
    }

    if (!data.apiPublicKey || !data.apiOperatorKey) {
      credStatus.className = 'cred-status idle';
      credStatus.innerText = 'Sem chaves de API — operando via sessão da aba ativa no Desk.';
    } else if (data.apiAuthOk === true) {
      credStatus.className = 'cred-status ok';
      const n = typeof data.apiValidatedCount === 'number'
        ? ` — ${data.apiValidatedCount} chamado(s) visíveis`
        : '';
      credStatus.innerText = '✓ Chaves de API oficiais ativas' + n + '. Autenticação conforme.';
    } else if (data.apiAuthOk === false) {
      credStatus.className = 'cred-status fail';
      credStatus.innerText = '✕ Chaves inválidas ou sem acesso. Confira a ordem e salve novamente.';
    } else {
      credStatus.className = 'cred-status idle';
      credStatus.innerText = 'Credenciais salvas — clique em "Salvar & Validar Credenciais".';
    }
  }

  // ---------------------------------------------------------------------------
  // Render History / Feed com Tags Semânticas
  // ---------------------------------------------------------------------------
  function renderHistory(list) {
    if (!notifList || !emptyState) return;

    const unreadCount = list.filter(n => n.unread).length;
    if (badgeFeedCount) {
      if (unreadCount > 0) {
        badgeFeedCount.innerText = unreadCount;
        badgeFeedCount.style.display = 'inline-block';
      } else {
        badgeFeedCount.style.display = 'none';
      }
    }

    const cards = notifList.querySelectorAll('.notif-card');
    cards.forEach(c => c.remove());

    if (!list || list.length === 0) {
      emptyState.style.display = 'flex';
      return;
    }

    emptyState.style.display = 'none';

    list.forEach(item => {
      const card = document.createElement('div');

      const itemType = item.type || 'reply';
      let tagText = 'RESPOSTA DO CLIENTE';

      if (itemType === 'coverage') {
        const opName = (item.operatorName || 'Colega').toUpperCase();
        tagText = `COBERTURA • ${opName}`;
      } else if (itemType === 'new') {
        tagText = 'NOVO NA FILA';
      } else if (itemType === 'status') {
        tagText = 'MUDANÇA DE STATUS';
      } else if (itemType === 'mine') {
        tagText = 'MEU CHAMADO';
      }

      card.className = `notif-card ${item.unread ? 'unread' : ''}`;

      const companyName = item.company || '—';
      const replyTime = item.replyTime || formatTimeAgo(item.timestamp || Date.now());
      const software = softwareFromSubject(item.subject);
      const operatorInfo = (itemType === 'coverage' && item.operatorName)
        ? `<div class="notif-operator-info">Responsável: ${escapeHtml(item.operatorName)}</div>`
        : '';

      card.innerHTML = `
        <div class="notif-card-top-row">
          <span class="notif-company">${escapeHtml(companyName)}</span>
          <span class="notif-time">${escapeHtml(replyTime)}</span>
        </div>
        <div class="notif-card-header">
          <span class="notif-code">${escapeHtml(item.code || '#CHAMADO')}</span>
          <span class="notif-tag">${escapeHtml(tagText)}</span>
        </div>
        <div class="notif-client"><span class="notif-client-label">Solicitante:</span> ${escapeHtml(item.client || 'Cliente')}</div>
        ${software ? `<div class="notif-software"><span class="notif-client-label">Software:</span> ${escapeHtml(software)}</div>` : ''}
        ${operatorInfo}
      `;

      card.addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: 'NAVIGATE_TO_TICKET', code: item.code });
      });

      notifList.appendChild(card);
    });
  }

  function softwareFromSubject(subject) {
    if (!subject) return '';
    const parts = String(subject).trim().split(/\s[-–—]\s/);
    return parts.length > 1 ? parts[0].trim() : '';
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function formatTimeAgo(timestamp) {
    const diff = Math.floor((Date.now() - timestamp) / 1000);
    if (diff < 60) return 'agora';
    if (diff < 3600) return `há ${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `há ${Math.floor(diff / 3600)}h`;
    return `há ${Math.floor(diff / 86400)}d`;
  }

  // ---------------------------------------------------------------------------
  // Event Listeners for Settings
  // ---------------------------------------------------------------------------
  if (setQueueMeus) {
    setQueueMeus.addEventListener('change', async () => {
      await chrome.storage.local.set({ queueMeusChamados: setQueueMeus.checked });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
    });
  }

  if (setQueueFila) {
    setQueueFila.addEventListener('change', async () => {
      await chrome.storage.local.set({ queueNaFila: setQueueFila.checked });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
    });
  }

  if (setCoverageActive) {
    setCoverageActive.addEventListener('change', async () => {
      await chrome.storage.local.set({ coverageEnabled: setCoverageActive.checked });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
    });
  }

  if (setReplies) {
    setReplies.addEventListener('change', async () => {
      await chrome.storage.local.set({ notifyReplies: setReplies.checked });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
    });
  }

  if (setStatus) {
    setStatus.addEventListener('change', async () => {
      await chrome.storage.local.set({ notifyStatus: setStatus.checked });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
    });
  }

  if (setHudGlobal) {
    setHudGlobal.addEventListener('change', async () => {
      const scope = setHudGlobal.checked ? 'all' : 'desk';
      await chrome.storage.local.set({ hudScope: scope, hudGlobal: setHudGlobal.checked });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
    });
  }

  if (setSound) {
    setSound.addEventListener('change', async () => {
      await chrome.storage.local.set({ soundEnabled: setSound.checked });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
    });
  }

  function triggerSoundPreview() {
    const style = setSoundStyle ? setSoundStyle.value : 'chime';
    const vol = setVolume ? parseInt(setVolume.value, 10) : 80;
    chrome.runtime.sendMessage({ type: 'PREVIEW_SOUND', style, volume: vol });
  }

  if (setSoundStyle) {
    setSoundStyle.addEventListener('change', async () => {
      await chrome.storage.local.set({ soundStyle: setSoundStyle.value, soundProfile: setSoundStyle.value });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
      triggerSoundPreview();
    });
  }

  if (setVolume) {
    setVolume.addEventListener('input', async () => {
      await chrome.storage.local.set({ volume: parseInt(setVolume.value, 10) });
    });

    // Dispara o som no momento exato em que o usuário solta o controle deslizante
    setVolume.addEventListener('change', async () => {
      const vol = parseInt(setVolume.value, 10);
      await chrome.storage.local.set({ volume: vol });
      chrome.runtime.sendMessage({ type: 'REFRESH_SETTINGS' });
      triggerSoundPreview();
    });
  }

  // Header & Global Actions
  if (btnDnd) {
    btnDnd.addEventListener('click', async () => {
      const data = await chrome.storage.local.get(['dndMode']);
      const newDnd = !data.dndMode;
      await chrome.storage.local.set({ dndMode: newDnd });
      loadState();
    });
  }

  if (btnOpenDesk) {
    btnOpenDesk.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'NAVIGATE_TO_TICKET' });
    });
  }

  if (btnMarkAllRead) {
    btnMarkAllRead.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'MARK_ALL_READ' }, () => {
        loadState();
      });
    });
  }

  if (btnClearHistory) {
    btnClearHistory.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'CLEAR_HISTORY' }, () => {
        loadState();
      });
    });
  }

  if (btnSaveApi) {
    btnSaveApi.addEventListener('click', () => {
      const pub = setApiPublic ? setApiPublic.value.trim() : '';
      const op = setApiOperator ? setApiOperator.value.trim() : '';
      if (credStatus) {
        credStatus.className = 'cred-status idle';
        credStatus.innerText = 'Testando login…';
      }
      chrome.runtime.sendMessage(
        { type: 'SAVE_API_KEYS', apiPublicKey: pub, apiOperatorKey: op },
        () => {
          chrome.storage.local.get(null).then(renderCredStatus);
        }
      );
    });
  }

  if (btnTestNotification) {
    btnTestNotification.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'TEST_NOTIFICATION', variant: 'mine' }, () => {
        setTimeout(loadState, 300);
      });
    });
  }

  if (btnTestCoverage) {
    btnTestCoverage.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'TEST_NOTIFICATION', variant: 'coverage' }, () => {
        setTimeout(loadState, 300);
      });
    });
  }

  // Reactive live updates when storage changes
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local') {
      loadState();
    }
  });

  // Initial load
  loadState();
});
