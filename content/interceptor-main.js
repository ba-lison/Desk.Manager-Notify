// Desk Notify — Interceptor passivo de rede (contexto da página)
//
// Faz duas coisas, sem alterar nenhuma requisição:
//   - Captura o token de autenticação (header Authorization/Token ou localStorage).
//   - Emite um "ping de atividade" quando a página busca dados de chamados, para o
//     service worker checar imediatamente.
//
// Segurança: postMessage usa location.origin (nunca '*'), para o token não vazar
// para outras origens/iframes.
(() => {
  if (window.__DESKNOTIFY_INTERCEPTOR_ACTIVE__) return;
  window.__DESKNOTIFY_INTERCEPTOR_ACTIVE__ = true;

  const ORIGIN = location.origin;

  function broadcastAuth(token) {
    if (token && typeof token === 'string' && token.length > 5) {
      window.postMessage({ source: 'DESKNOTIFY_AUTH', authHeader: token }, ORIGIN);
    }
  }

  function pingActivity() {
    window.postMessage({ source: 'DESKNOTIFY_ACTIVITY' }, ORIGIN);
  }

  // Captura inicial via localStorage
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.toLowerCase().includes('token') || key.toLowerCase().includes('auth') || key.toLowerCase().includes('chave'))) {
        broadcastAuth(localStorage.getItem(key));
      }
    }
  } catch (e) {}

  function isRelevantEndpoint(url) {
    if (!url || typeof url !== 'string') return false;
    return url.includes('/ChamadosSuporte/') || url.includes('/Chamados/') || url.includes('api.desk.ms');
  }

  // XMLHttpRequest
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  const origSetHeader = XMLHttpRequest.prototype.setRequestHeader;

  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    this._deskUrl = url;
    return origOpen.apply(this, [method, url, ...rest]);
  };

  XMLHttpRequest.prototype.setRequestHeader = function(header, value) {
    if (header && (header.toLowerCase() === 'authorization' || header.toLowerCase() === 'token')) {
      broadcastAuth(value);
    }
    return origSetHeader.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function(...args) {
    if (isRelevantEndpoint(this._deskUrl)) {
      this.addEventListener('load', () => { try { pingActivity(); } catch (e) {} });
    }
    return origSend.apply(this, args);
  };

  // Fetch
  const origFetch = window.fetch;
  window.fetch = async function(...args) {
    const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url ? args[0].url : '');
    try {
      if (args[1] && args[1].headers) {
        const h = args[1].headers;
        if (typeof h.get === 'function') {
          const auth = h.get('authorization') || h.get('token');
          if (auth) broadcastAuth(auth);
        } else if (typeof h === 'object') {
          const auth = h.Authorization || h.authorization || h.Token || h.token;
          if (auth) broadcastAuth(auth);
        }
      }
    } catch (e) {}

    const res = await origFetch.apply(this, args);
    if (isRelevantEndpoint(url)) { try { pingActivity(); } catch (e) {} }
    return res;
  };
})();
