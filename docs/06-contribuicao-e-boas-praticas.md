# 🤝 Guia de Contribuição — Desk Notify

Agradecemos o interesse em colaborar com o **Desk Notify**! Este é um projeto de código aberto, sem fins lucrativos e feito pela comunidade de operadores.

---

## 🛠️ Como Contribuir

1. **Faça um Fork do Repositório:**
   Clique no botão **Fork** no topo direito de `https://github.com/ba-lison/Desk.Manager-Notify`.

2. **Crie uma Branch de Funcionalidade ou Correção:**
   ```bash
   git checkout -b feature/minha-melhoria
   # ou
   git checkout -b fix/correcao-bug
   ```

3. **Desenvolva e Teste Localmente:**
   - Carregue a extensão no Chrome via `chrome://extensions` em modo desenvolvedor.
   - Teste todos os fluxos: recebimento de notificação, popup, feed, DND, persistência em `chrome.storage.local`.

4. **Commits Semânticos e Claros:**
   Utilize mensagens de commit claras e objetivas:
   - `feat(popup): adiciona filtro de pesquisa no feed`
   - `fix(worker): corrige verificação de status aguardando resposta`
   - `docs(readme): atualiza instruções de configuração de chaves`

5. **Abra um Pull Request:**
   - Descreva detalhadamente o que foi alterado e qual o impacto esperado.
   - Certifique-se de não alterar permissões do `manifest.json` desnecessariamente.

---

## 📐 Diretrizes de Código

- **Vanilla JavaScript:** Mantemos o código sem bundlers pesados (Webpack/Vite) para facilitar inspeção, auditoria de segurança e agilidade no carregamento.
- **Manifest V3:** Respeite rigorosamente as diretrizes e limitações do Manifest V3 (Service Workers efêmeros, comunicação assíncrona, offscreen para áudio).
- **Sem Telemetria:** É expressamente proibida a adição de bibliotecas de analytics, rastreamento ou chamadas a servidores de terceiros.
