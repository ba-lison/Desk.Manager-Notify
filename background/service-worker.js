// Desk Notify — Background Service Worker (Manifest V3)
//
// Arquitetura:
//  - DETECTOR ÚNICO: apenas este service worker cria notificações e mantém o estado.
//  - Enquanto houver uma aba do Desk aberta, uma PORTA (chrome.runtime.connect)
//    segura o service worker ativo, rodando o loop rápido configurável (5–30s).
//  - Sem abas abertas, o alarme periódico (chrome.alarms) atua como fallback (~1 min).

const DEFAULT_SETTINGS = {
  // Tema visual e Cor de Destaque
  theme: 'dark', // 'dark' | 'light' | 'auto'
  accentColor: '#0086FF', // Cor principal personalizável

  // Filas monitoradas (valores válidos do campo "Ativo" — ver api/docs/82.md)
  queueMeusChamados: true,  // MeusChamados
  queueEmAberto: false,     // EmAberto (desativado por padrão para modo foco)
  queueNaFila: true,        // NaFila (novos chamados para triagem)
  queueAguardando: true,    // Conversas (interações pendentes)

  // Modo Cobertura (Monitoramento de Colegas Ausentes)
  coverageEnabled: true,
  coveredOperators: [],     // Array de objetos { id, name } ou strings
  operatorsList: [],        // Cache de operadores da equipe

  // Gatilhos
  notifyReplies: true,      // resposta do cliente (ação nova sem ser sua)
  notifyStatus: true,       // mudança de status
  hudEnabled: true,
  hudScope: 'all',             // 'all' (qualquer aba ativa) | 'desk' (apenas Desk)         // card flutuante na aba

  // Som
  soundEnabled: true,
  soundProfile: 'desk-chime', // 'desk-chime' | 'warm-bell' | 'subtle-pop'
  volume: 0.8,

  // Performance
  pollInterval: 15,         // segundos (mínimo 10s)         // segundos (efetivo com aba do Desk aberta)
  dndMode: false,
  notificationHistory: []
};

// Status em que a bola está COM O CLIENTE (o operador já respondeu)
function statusIsAwaitingClient(nomeStatus) {
  if (!nomeStatus) return false;
  return /aguardando\s+(cliente|.*\bdo\s+cliente|terceir)/i.test(nomeStatus);
}

chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.local.get(null);
  const updated = { ...DEFAULT_SETTINGS, ...current };
  // Re-semear na instalação para evitar falsos positivos
  updated.bootstrapped = false;
  await chrome.storage.local.set(updated);

  chrome.action.setBadgeBackgroundColor({ color: updated.accentColor || '#0237FF' });
  await refreshBadge();
  ensurePollAlarm();
  injectIntoDeskTabs();
  checkDeskUpdates();
});

chrome.runtime.onStartup.addListener(async () => {
  await chrome.storage.local.set({ bootstrapped: false });
  ensurePollAlarm();
  checkDeskUpdates();
});

function ensurePollAlarm() {
  chrome.alarms.create('desk_poll', { periodInMinutes: 1 });
}

// Reinjeta o content script + CSS nas abas do Desk já abertas
async function injectIntoDeskTabs() {
  try {
    const tabs = await chrome.tabs.query({ url: ['https://*.desk.ms/*'] });
    for (const tab of tabs) {
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => { try { window.__DESKNOTIFY_HUD__ = false; } catch (e) {} }
        });
        await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ['content/hud-toast.css'] }).catch(() => {});
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content/hud-toast.js'] });
        dlog('content script reinjetado na aba', tab.id);
      } catch (e) {
        dlog('não deu pra injetar na aba', tab.id, '-', e && e.message);
      }
    }
  } catch (e) {}
}

const DEBUG = false;
function dlog(...a) { if (DEBUG) { try { console.log('[DeskNotify]', ...a); } catch (e) {} } }

chrome.alarms.get('desk_poll', (a) => {
  if (!a) { dlog('alarme ausente — recriando'); ensurePollAlarm(); }
});

// ---------------------------------------------------------------------------
// Offscreen (WebAudio)
// ---------------------------------------------------------------------------
let creatingOffscreenPromise = null;
async function ensureOffscreenDocument() {
  const offscreenUrl = chrome.runtime.getURL('offscreen/audio.html');
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [offscreenUrl]
  });
  if (existingContexts.length > 0) return;
  if (creatingOffscreenPromise) { await creatingOffscreenPromise; return; }
  creatingOffscreenPromise = chrome.offscreen.createDocument({
    url: 'offscreen/audio.html',
    reasons: ['AUDIO_PLAYBACK'],
    justification: 'Reproduzir notificações sonoras ao receber atualizações de chamados'
  });
  await creatingOffscreenPromise;
  creatingOffscreenPromise = null;
}

async function playNotificationSound() {
  const settings = await chrome.storage.local.get(['soundEnabled', 'soundProfile', 'volume', 'dndMode']);
  if (settings.dndMode || settings.soundEnabled === false) return;
  try {
    await ensureOffscreenDocument();
    chrome.runtime.sendMessage({
      target: 'offscreen',
      type: 'PLAY_SOUND',
      profile: settings.soundProfile || 'desk-chime',
      volume: typeof settings.volume === 'number' ? settings.volume : 0.8
    }).catch(() => {});
  } catch (err) {}
}

// ---------------------------------------------------------------------------
// Notificação nativa
// ---------------------------------------------------------------------------
async function dispatchNativeNotification(item) {
  const settings = await chrome.storage.local.get(['dndMode']);
  if (settings.dndMode) return;

  const notifId = `ticket_${item.code || Date.now()}_${Date.now()}`;
  const code = item.code || '#CHAMADO';
  const company = item.company || '—';
  const client = item.client || 'Solicitante';
  const replyTime = item.replyTime || formatCurrentTime();
  const operatorName = item.operatorName || '';

  let title, context;
  if (item.type === 'coverage') {
    title = `Desk Manager — Cobertura: ${operatorName || 'Colega'} (${code})`;
    context = `Status: COBERTURA • ${operatorName.toUpperCase()}`;
  } else if (item.type === 'new') {
    title = `Desk Manager — Novo Chamado (${code})`;
    context = 'Status: NOVO NA FILA';
  } else if (item.type === 'status') {
    title = `Desk Manager — ${code}`;
    context = 'Status: MUDANÇA DE STATUS';
  } else {
    title = `Desk Manager — Seu Chamado (${code})`;
    context = 'Status: AGUARDANDO SUA RESPOSTA';
  }

  const software = softwareFromSubject(item.subject);
  const swPrefix = software ? `${software} • ` : '';
  const opInfo = (item.type === 'coverage' && operatorName) ? ` [Resp: ${operatorName}]` : '';
  const message = `${swPrefix}${client} (${company})${opInfo} • ${item.text || replyTime}`;

  dlog('DISPARANDO notificação:', code, '-', item.type, '-', message);
  chrome.notifications.create(notifId, {
    type: 'basic',
    iconUrl: chrome.runtime.getURL('assets/icons/icon128.png'),
    title,
    message,
    contextMessage: context,
    priority: 2,
    requireInteraction: false,
    buttons: [
      { title: '👉 Abrir Chamado' },
      { title: '✕ Fechar' }
    ]
  }, () => {
    if (chrome.runtime.lastError) dlog('ERRO ao criar notificação:', chrome.runtime.lastError.message);
  });

  setTimeout(() => chrome.notifications.clear(notifId), 7000);

  playNotificationSound();
  notifyDeskTabs(item);
  await recordNotificationHistory(item, true);
}

function softwareFromSubject(subject) {
  if (!subject) return '';
  const s = String(subject).trim();
  const parts = s.split(/\s[-–—]\s/);
  return parts.length > 1 ? parts[0].trim() : '';
}

function formatCurrentTime() {
  return new Date().toTimeString().split(' ')[0];
}

async function deliverHudToastToTab(tabId, payload) {
  try {
    chrome.tabs.sendMessage(tabId, { type: 'RENDER_HUD_TOAST', payload }, async (res) => {
      if (chrome.runtime && chrome.runtime.lastError) {
        // Se a aba ainda não tem o script carregado (ex: aberta antes da extensão atualizar), injeta dinamicamente
        try {
          await chrome.scripting.insertCSS({
            target: { tabId },
            files: ['content/hud-toast.css']
          });
          await chrome.scripting.executeScript({
            target: { tabId },
            files: ['content/hud-toast.js']
          });
          setTimeout(() => {
            chrome.tabs.sendMessage(tabId, { type: 'RENDER_HUD_TOAST', payload }, () => {
              if (chrome.runtime && chrome.runtime.lastError) { /* consume */ }
            });
          }, 60);
        } catch (e) {
          // Páginas protegidas do sistema (chrome://) não permitem injeção
        }
      }
    });
  } catch (e) {}
}

async function notifyDeskTabs(item) {
  const settings = await chrome.storage.local.get(['hudEnabled', 'theme', 'accentColor', 'hudScope']);
  if (settings.hudEnabled === false) return;
  const isLight = settings.theme === 'light';
  let effectiveAccent = settings.accentColor;
  if (!effectiveAccent || effectiveAccent === '#0237FF' || effectiveAccent === '#0086FF') {
    effectiveAccent = isLight ? '#0237FF' : '#0086FF';
  }

  const targetTabIds = new Set();

  // Abas do Desk Manager
  const deskTabs = await chrome.tabs.query({ url: ['https://*.desk.ms/*'] });
  deskTabs.forEach(t => { if (t && t.id) targetTabIds.add(t.id); });

  // Se escopo for 'all' (qualquer aba ativa), adiciona a aba atual em foco do usuário
  if (settings.hudScope !== 'desk') {
    const activeTabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    activeTabs.forEach(t => {
      if (t && t.id && t.url && (t.url.startsWith('http://') || t.url.startsWith('https://'))) {
        targetTabIds.add(t.id);
      }
    });
  }

  const payload = { ...item, theme: settings.theme || 'dark', accentColor: effectiveAccent };
  for (const tabId of targetTabIds) {
    deliverHudToastToTab(tabId, payload);
  }
}

async function recordNotificationHistory(item, isUnread = false) {
  const data = await chrome.storage.local.get(['notificationHistory']);
  const list = data.notificationHistory || [];
  const filtered = list.filter(n => n.code !== item.code);

  const newEntry = {
    id: item.id || `${Date.now()}`,
    code: item.code || '#CHAMADO',
    company: item.company || '—',
    client: item.client || 'Cliente',
    operatorName: item.operatorName || '',
    replyTime: item.replyTime || formatCurrentTime(),
    text: item.text || 'Atualização no chamado',
    subject: item.subject || '',
    type: item.type || 'reply', // 'mine' | 'coverage' | 'new' | 'status' | 'reply'
    timestamp: item.timestamp || Date.now(),
    unread: isUnread
  };

  const updatedList = [newEntry, ...filtered.slice(0, 49)];
  await chrome.storage.local.set({ notificationHistory: updatedList });
  await refreshBadge();
}

async function refreshBadge() {
  const data = await chrome.storage.local.get(['notificationHistory', 'accentColor']);
  const unread = (data.notificationHistory || []).filter(n => n.unread).length;
  if (data.accentColor) {
    chrome.action.setBadgeBackgroundColor({ color: data.accentColor });
  }
  chrome.action.setBadgeText({ text: unread > 0 ? String(unread) : '' });
}

// ---------------------------------------------------------------------------
// Cliques em notificação
// ---------------------------------------------------------------------------
function codeFromNotifId(notifId) {
  const m = /^ticket_(.+)_\d+$/.exec(notifId || '');
  return m ? m[1] : null;
}

chrome.notifications.onClicked.addListener((notifId) => {
  openDeskManager(codeFromNotifId(notifId));
  chrome.notifications.clear(notifId);
});
chrome.notifications.onButtonClicked.addListener((notifId, btnIdx) => {
  if (btnIdx === 0) openDeskManager(codeFromNotifId(notifId));
  chrome.notifications.clear(notifId);
});

async function openDeskManager(code) {
  const tabs = await chrome.tabs.query({ url: ['https://*.desk.ms/*'] });
  if (tabs.length > 0) {
    const tab = tabs[0];
    await chrome.tabs.update(tab.id, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
    if (code) {
      chrome.tabs.sendMessage(tab.id, { type: 'FOCUS_TICKET', code }).catch(() => {});
    }
  } else {
    const { deskOrigin } = await chrome.storage.local.get(['deskOrigin']);
    const base = deskOrigin || 'https://www.deskmanager.com.br';
    const url = deskOrigin ? `${base}/?Ticket#ChamadosSuporte` : base;
    const created = await chrome.tabs.create({ url });
    if (code && created && created.id) {
      const tabId = created.id;
      const onUpdated = (id, info) => {
        if (id === tabId && info.status === 'complete') {
          chrome.tabs.onUpdated.removeListener(onUpdated);
          setTimeout(() => chrome.tabs.sendMessage(tabId, { type: 'FOCUS_TICKET', code }).catch(() => {}), 2500);
        }
      };
      chrome.tabs.onUpdated.addListener(onUpdated);
    }
  }
}

// ---------------------------------------------------------------------------
// Autenticação
// ---------------------------------------------------------------------------
const TOKEN_TTL_MS = 30 * 60 * 1000;

async function authenticateWithKeys() {
  const { apiPublicKey, apiOperatorKey } = await chrome.storage.local.get(['apiPublicKey', 'apiOperatorKey']);
  if (!apiPublicKey || !apiOperatorKey) return null;
  try {
    const res = await fetch('https://api.desk.ms/Login/autenticar', {
      method: 'POST',
      headers: { 'Authorization': apiOperatorKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ PublicKey: apiPublicKey })
    });
    if (!res.ok) { await chrome.storage.local.set({ apiAuthOk: false }); return null; }
    const txt = await res.text();
    const token = txt.replace(/^"+|"+$/g, '').trim();
    if (token && token.length > 10 && !token.includes('{')) {
      await chrome.storage.local.set({ apiToken: token, apiTokenTime: Date.now(), apiAuthOk: true });
      return token;
    }
    await chrome.storage.local.set({ apiAuthOk: false });
  } catch (e) {
    await chrome.storage.local.set({ apiAuthOk: false });
  }
  return null;
}

async function getAuthToken(forceNew = false) {
  const d = await chrome.storage.local.get([
    'apiPublicKey', 'apiOperatorKey', 'apiToken', 'apiTokenTime', 'authHeader'
  ]);
  const hasKeys = d.apiPublicKey && d.apiOperatorKey;
  if (hasKeys) {
    const fresh = d.apiToken && d.apiTokenTime && (Date.now() - d.apiTokenTime < TOKEN_TTL_MS);
    if (!forceNew && fresh) return d.apiToken;
    const t = await authenticateWithKeys();
    if (t) return t;
    return d.authHeader || d.apiToken || null;
  }
  return d.authHeader || null;
}

// ---------------------------------------------------------------------------
// Operadores da Equipe (/Operadores/lista)
// ---------------------------------------------------------------------------
async function fetchOperatorsList(token) {
  if (!token) return [];
  try {
    const res = await fetch('https://api.desk.ms/Operadores/lista', {
      method: 'POST',
      headers: { 'Authorization': token, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Colunas: {
          Chave: 'on',
          Nome: 'on',
          Sobrenome: 'on',
          Email: 'on',
          OnOff: 'on',
          GrupoPrincipal: 'on'
        },
        Ativo: 'S',
        Pesquisa: ''
      })
    }).catch(() => null);

    if (res && res.ok) {
      const data = await res.json().catch(() => null);
      if (data && Array.isArray(data.root) && data.root.length > 0) {
        const operators = data.root.map(op => {
          const nome = String(op.Nome || '').trim();
          const sobrenome = String(op.Sobrenome || '').trim();
          const fullName = [nome, sobrenome].filter(Boolean).join(' ') || `Operador #${op.Chave}`;
          return {
            id: String(op.Chave),
            name: fullName,
            email: op.Email || '',
            group: op.GrupoPrincipal || '',
            onOff: op.OnOff || 'N'
          };
        }).sort((a, b) => a.name.localeCompare(b.name));

        await chrome.storage.local.set({ operatorsList: operators });
        return operators;
      }
    }
  } catch (e) {
    dlog('erro ao buscar lista de operadores:', e);
  }

  const cached = await chrome.storage.local.get(['operatorsList']);
  return cached.operatorsList || [];
}

// ---------------------------------------------------------------------------
// Motor de polling & Políticas de Backoff Saudável
// ---------------------------------------------------------------------------
let checkInFlight = null;
let rateLimitUntil = 0;
let consecutive429Errors = 0;

function checkDeskUpdates() {
  if (checkInFlight) return checkInFlight;
  checkInFlight = runCheckCycle().catch(() => {}).finally(() => { checkInFlight = null; });
  return checkInFlight;
}

async function runCheckCycle() {
  if (Date.now() < rateLimitUntil) {
    const remainingSec = Math.ceil((rateLimitUntil - Date.now()) / 1000);
    dlog(`Backoff ativo (HTTP 429): aguardando ${remainingSec}s antes de consultar novamente`);
    return;
  }

  const storage = await chrome.storage.local.get([
    'bootstrapped',
    'queueMeusChamados', 'queueNaFila',
    'coverageEnabled', 'coveredOperators'
  ]);

  const tokenRef = { token: await getAuthToken() };
  const isLogged = !!tokenRef.token;
  dlog('ciclo: token?', isLogged ? 'sim' : 'NÃO');

  await chrome.storage.local.set({ connected: isLogged, lastCheck: Date.now() });
  if (!isLogged) return;

  const bootstrapping = storage.bootstrapped !== true;
  if (bootstrapping) dlog('primeira varredura (semeando)');

  const hasCoverage = storage.coverageEnabled !== false && Array.isArray(storage.coveredOperators) && storage.coveredOperators.length > 0;

  const queues = [];
  // 1. Meus Chamados (cobre todas as respostas e mudanças de status do próprio operador)
  if (storage.queueMeusChamados !== false) queues.push('MeusChamados');
  // 2. Fila Geral (novos chamados na triagem sem atendente)
  if (storage.queueNaFila !== false) queues.push('NaFila');
  // 3. Em Aberto (exclusivo para cobertura seletiva dos colegas marcados)
  if (hasCoverage) queues.push('EmAberto');

  for (const queueName of queues) {
    const items = await fetchQueueTickets(queueName, tokenRef);
    dlog('fila', queueName, '→', items ? `${items.length} chamados` : 'erro');
    if (items) await diffAndNotify(items, queueName, bootstrapping, tokenRef.token, storage);
    await new Promise(r => setTimeout(r, 250));
  }

  if (bootstrapping) await chrome.storage.local.set({ bootstrapped: true });
}

async function fetchQueueTickets(queueName, tokenRef) {
  let result = await doFetchQueue(queueName, tokenRef.token);
  if (result === 'AUTH_FAIL') {
    const fresh = await getAuthToken(true);
    if (fresh) {
      tokenRef.token = fresh;
      result = await doFetchQueue(queueName, fresh);
    }
  }
  return result === 'AUTH_FAIL' ? null : result;
}

async function doFetchQueue(queueName, token) {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = token;

    const body = JSON.stringify({
      Pesquisa: '',
      Ativo: queueName,
      StatusSLA: 'N',
      Colunas: {
        Chave: 'on',
        CodChamado: 'on',
        NomePrioridade: 'on',
        DataAlteracao: 'on',
        HoraAlteracao: 'on',
        NomeStatus: 'on',
        Assunto: 'on',
        NomeCompletoSolicitante: 'on',
        NomeCliente: 'on',
        RazaoSocial: 'on',
        Fantasia: 'on',
        TotalAcoes: 'on',
        CodOperador: 'on',
        NomeOperador: 'on',
        SobrenomeOperador: 'on'
      }
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const res = await fetch('https://api.desk.ms/ChamadosSuporte/lista', {
      method: 'POST', headers, body, signal: controller.signal
    }).catch(() => null);

    clearTimeout(timeoutId);
    if (!res) return null;
    if (res.status === 429) {
      consecutive429Errors++;
      const retryHeader = res.headers.get('Retry-After');
      const parsedHeader = retryHeader ? parseInt(retryHeader, 10) : null;
      const retrySec = (parsedHeader && !isNaN(parsedHeader)) ? parsedHeader : Math.min(300, 15 * Math.pow(2, consecutive429Errors));
      rateLimitUntil = Date.now() + (retrySec * 1000);
      await chrome.storage.local.set({ rateLimited: true, rateLimitUntil });
      dlog(`[RATE LIMIT 429] Recuo exponencial ativado por ${retrySec}s (tentativa #${consecutive429Errors})`);
      return 'RATE_LIMITED';
    }

    if (res.status === 401 || res.status === 403) return 'AUTH_FAIL';
    if (!res.ok) return null;

    if (consecutive429Errors > 0) {
      consecutive429Errors = 0;
      rateLimitUntil = 0;
      await chrome.storage.local.set({ rateLimited: false, rateLimitUntil: 0 });
      dlog('[RATE LIMIT] Conexão restabelecida e backoff limpo.');
    }

    const data = await res.json().catch(() => null);
    if (!data) return null;
    if (data.erro) {
      if (/token|autentic|autoriz|expir|login/i.test(String(data.erro))) return 'AUTH_FAIL';
      return null;
    }
    if (!Array.isArray(data.root)) return null;
    return data.root;
  } catch (e) {
    return null;
  }
}

async function lastInteractionAuthor(codChamado, token) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const res = await fetch('https://api.desk.ms/ChamadoHistoricos/lista', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': token },
      body: JSON.stringify({
        CodChamado: codChamado,
        Solicitante: 'N',
        Colunas: { Chave: 'on', Aberto: 'on', Operador: 'on', Solicitante: 'on' }
      }),
      signal: controller.signal
    }).catch(() => null);
    clearTimeout(timeoutId);
    if (!res || !res.ok) return 'unknown';
    const data = await res.json().catch(() => null);
    if (!data || data.erro || !Array.isArray(data.root) || data.root.length === 0) return 'unknown';
    const last = data.root[0];
    const hasOperator = Array.isArray(last.Operador) && last.Operador.length > 0;
    if (last.Aberto === 'S' || hasOperator) return 'operator';
    return 'client';
  } catch (e) {
    return 'unknown';
  }
}

// ---------------------------------------------------------------------------
// Diff & Disparo de Notificações
// ---------------------------------------------------------------------------
async function diffAndNotify(tickets, queueName, bootstrapping, token, currentSettings = {}) {
  const settings = await chrome.storage.local.get([
    'persistedTickets', 'notifyReplies', 'notifyStatus',
    'queueEmAberto', 'coverageEnabled', 'coveredOperators'
  ]);
  const persisted = settings.persistedTickets || {};
  const updated = { ...persisted };
  const notifyReplies = settings.notifyReplies !== false;
  const notifyStatus = settings.notifyStatus !== false;
  const coverageEnabled = settings.coverageEnabled !== false;
  const coveredOps = Array.isArray(settings.coveredOperators) ? settings.coveredOperators : [];

  for (const item of tickets) {
    if (!item.CodChamado) continue;

    const code = `#${item.CodChamado}`;
    const actions = parseInt(item.TotalAcoes, 10) || 0;
    const status = item.NomeStatus || '';
    const modified = item.HoraAlteracao ? `${item.DataAlteracao || ''} ${item.HoraAlteracao}` : '';
    const replyTime = item.HoraAlteracao || formatCurrentTime();
    const client = item.NomeCompletoSolicitante || item.NomeUsuario || 'Solicitante';
    const company = item.RazaoSocial || item.NomeCliente || item.Fantasia || '—';
    const subject = item.Assunto || '';

    const opFirstName = String(item.NomeOperador || '').trim();
    const opLastName = String(item.SobrenomeOperador || '').trim();
    const operatorFullName = [opFirstName, opLastName].filter(Boolean).join(' ') || '';
    const operatorCode = String(item.CodOperador || '');

    let isCoverage = false;
    if (coverageEnabled && coveredOps.length > 0 && (operatorFullName || operatorCode)) {
      isCoverage = coveredOps.some(cov => {
        if (!cov) return false;
        if (typeof cov === 'string') {
          return operatorFullName.toLowerCase().includes(cov.toLowerCase()) || operatorCode === cov;
        }
        if (cov.id && String(cov.id) === operatorCode) return true;
        if (cov.name && operatorFullName.toLowerCase().includes(cov.name.toLowerCase())) return true;
        return false;
      });
    }

    if (queueName === 'EmAberto' && settings.queueEmAberto === false && !isCoverage) {
      continue;
    }

    const snapshot = {
      actions, status, modified, replyTime, client, company, subject,
      operatorName: operatorFullName, operatorCode, isCoverage
    };
    const prev = persisted[code];
    updated[code] = snapshot;

    if (bootstrapping) continue;

    if (!prev) {
      if (queueName === 'NaFila') {
        dispatchNativeNotification({
          code, company, client, replyTime, subject,
          text: subject || 'Novo chamado na fila',
          type: 'new', timestamp: Date.now()
        });
      }
      continue;
    }

    const actionsIncreased = actions > prev.actions;
    const statusChanged = !!status && !!prev.status && status !== prev.status;

    if (actionsIncreased) {
      let author = token ? await lastInteractionAuthor(item.CodChamado, token) : 'unknown';
      if (author === 'unknown') author = statusIsAwaitingClient(status) ? 'operator' : 'client';
      dlog('ação nova em', code, '→ autor:', author, '| cobertura?', isCoverage);

      if (author === 'client') {
        if (notifyReplies) {
          let eventType = 'reply';
          let eventText = 'Nova resposta do cliente';
          if (isCoverage) {
            eventType = 'coverage';
            eventText = `Resposta no chamado de ${operatorFullName || 'Colega'}`;
          } else if (queueName === 'MeusChamados') {
            eventType = 'mine';
            eventText = 'Nova resposta no seu chamado';
          }

          dispatchNativeNotification({
            code, company, client, replyTime, subject,
            operatorName: operatorFullName,
            text: eventText,
            type: eventType,
            timestamp: Date.now()
          });
        }
      }
    } else if (statusChanged) {
      if (notifyStatus) {
        dispatchNativeNotification({
          code, company, client, replyTime, subject,
          operatorName: operatorFullName,
          text: `Status: ${prev.status} → ${status}`,
          type: 'status',
          timestamp: Date.now()
        });
      }
    }
  }

  await chrome.storage.local.set({ persistedTickets: updated });
}

// ---------------------------------------------------------------------------
// Keepalive por PORTA
// ---------------------------------------------------------------------------
const livePorts = new Set();
let fastLoopTimer = null;

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'desk-keepalive') return;
  livePorts.add(port);
  port.onDisconnect.addListener(() => {
    if (chrome.runtime && chrome.runtime.lastError) {
      const _ = chrome.runtime.lastError.message;
    }
    livePorts.delete(port);
    if (livePorts.size === 0) stopFastLoop();
  });
  startFastLoop();
});

async function startFastLoop() {
  if (fastLoopTimer) return;
  const sec = 15; // Padrão saudável e fixo de 15 segundos
  const tick = async () => {
    await checkDeskUpdates();
    if (livePorts.size > 0) fastLoopTimer = setTimeout(tick, sec * 1000);
    else fastLoopTimer = null;
  };
  checkDeskUpdates();
  fastLoopTimer = setTimeout(tick, sec * 1000);
}

function stopFastLoop() {
  if (fastLoopTimer) { clearTimeout(fastLoopTimer); fastLoopTimer = null; }
}

// ---------------------------------------------------------------------------
// Mensagens
// ---------------------------------------------------------------------------
let activityDebounce = null;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'DESK_ACTIVITY') {
    if (activityDebounce) clearTimeout(activityDebounce);
    activityDebounce = setTimeout(() => checkDeskUpdates(), 1500);
    sendResponse({ success: true });
    return true;
  }

  if (request.type === 'FETCH_OPERATORS') {
    (async () => {
      const token = await getAuthToken();
      const ops = await fetchOperatorsList(token);
      sendResponse({ success: true, operators: ops });
    })();
    return true;
  }

  if (request.type === 'SAVE_API_KEYS') {
    (async () => {
      await chrome.storage.local.set({
        apiPublicKey: request.apiPublicKey || '',
        apiOperatorKey: request.apiOperatorKey || '',
        apiToken: '', apiTokenTime: 0, apiAuthOk: null
      });
      let ok = false;
      if (request.apiPublicKey && request.apiOperatorKey) {
        const t = await authenticateWithKeys();
        if (t) {
          const items = await doFetchQueue('EmAberto', t);
          if (Array.isArray(items)) {
            ok = true;
            await chrome.storage.local.set({ apiAuthOk: true, apiValidatedCount: items.length });
            fetchOperatorsList(t);
            checkDeskUpdates();
          } else {
            await chrome.storage.local.set({ apiAuthOk: false, apiValidatedCount: null });
          }
        } else {
          await chrome.storage.local.set({ apiValidatedCount: null });
        }
      } else {
        await chrome.storage.local.set({ apiAuthOk: null, apiValidatedCount: null });
      }
      sendResponse({ success: true, ok });
    })();
    return true;
  }

    if (request.type === 'PREVIEW_SOUND') {
    (async () => {
      try {
        await ensureOffscreenDocument();
        let vol = typeof request.volume === 'number' ? request.volume : 80;
        if (vol > 1) vol = vol / 100;
        chrome.runtime.sendMessage({
          target: 'offscreen',
          type: 'PLAY_SOUND',
          profile: request.style || 'chime',
          volume: vol
        }).catch(() => {});
        sendResponse({ success: true });
      } catch (e) {
        sendResponse({ success: false });
      }
    })();
    return true;
  }

  if (request.type === 'TEST_NOTIFICATION') {
    (async () => {
      const variant = request.variant || 'mine';
      if (variant === 'coverage') {
        const { coveredOperators } = await chrome.storage.local.get(['coveredOperators']);
        let opName = 'Colega em Cobertura';
        if (Array.isArray(coveredOperators) && coveredOperators.length > 0) {
          const first = coveredOperators[0];
          opName = (typeof first === 'object' && first.name) ? first.name : String(first);
        }
        dispatchNativeNotification({
          code: '#0926-000452', company: 'TOTALCAD CLIENTES', client: 'Carlos Silva',
          operatorName: opName, replyTime: formatCurrentTime(),
          text: 'ZWCAD - Dúvida de licença — resposta do cliente',
          subject: 'ZWCAD - Dúvida de licença',
          type: 'coverage', timestamp: Date.now()
        });
      } else {
        dispatchNativeNotification({
          code: '#0826-000943', company: 'BALISON TECNOLOGIA', client: 'Alison Cruz',
          replyTime: formatCurrentTime(),
          text: 'Adobe - Travamento/Lentidão — cliente respondeu no seu chamado',
          subject: 'Adobe - Travamento/Lentidão',
          type: 'mine', timestamp: Date.now()
        });
      }
      sendResponse({ success: true });
    })();
    return true;
  }

  if (request.type === 'REFRESH_SETTINGS') {
    stopFastLoop();
    if (livePorts.size > 0) startFastLoop();
    ensurePollAlarm();
    sendResponse({ success: true });
    return true;
  }

  if (request.type === 'MARK_ALL_READ') {
    (async () => {
      const data = await chrome.storage.local.get(['notificationHistory']);
      const list = (data.notificationHistory || []).map(n => ({ ...n, unread: false }));
      await chrome.storage.local.set({ notificationHistory: list });
      await refreshBadge();
      sendResponse({ success: true });
    })();
    return true;
  }

  if (request.type === 'CLEAR_HISTORY') {
    (async () => {
      await chrome.storage.local.set({ notificationHistory: [], persistedTickets: {} });
      await refreshBadge();
      sendResponse({ success: true });
    })();
    return true;
  }

  if (request.type === 'NAVIGATE_TO_TICKET') {
    openDeskManager(request.code);
    sendResponse({ success: true });
    return true;
  }

  return true;
});

// ---------------------------------------------------------------------------
// Alarme (fallback)
// ---------------------------------------------------------------------------
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'desk_poll') {
    dlog('alarme disparou — verificando filas');
    await checkDeskUpdates();
  }
});
