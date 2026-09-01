# Arquitetura do Sistema — Desk Notify

O **Desk Notify** foi concebido sob a especificação **Google Chrome Extensions Manifest V3**, adotando uma arquitetura distribuída, segura e assíncrona focada em economia de recursos e detecção em tempo real.

---

## Visão Geral da Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                    CHROME BROWSER RUNTIME                   │
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │           BACKGROUND SERVICE WORKER                 │   │
│   │             (service-worker.js)                     │   │
│   │   • Cérebro da extensão & detector único            │   │
│   │   • Polling (15s), diff de chamados & auth          │   │
│   │   • Backoff exponencial em HTTP 429                 │   │
│   └──────┬──────────────┬──────────────┬─────────────┬──┘   │
│          │              │              │             │      │
│          ▼              ▼              ▼             ▼      │
│   ┌──────────────┐┌──────────────┐┌──────────┐┌───────────┐ │
│   │ POPUP & HUD  ││ OFFSCREEN    ││ STORAGE  ││ CONTENT   │ │
│   │  (popup.js)  ││ (audio.js)   ││ (local)  ││ (toast.js)│ │
│   │ • Feed lista ││ • Síntese de ││ • Chaves ││ • Keepalive││
│   │ • Ajustes UI ││   áudio web  ││ • Config ││ • HUD Toast││
│   │ • Modo Cob.  ││ • Prévia vol ││ • Hist.  ││ • Auto-inj│ │
│   └──────────────┘└──────────────┘└──────────┘└─────┬─────┘ │
│                                                     │
└─────────────────────────────────────────────────────┼───────┘
                                                      │
                                   ┌──────────────────▼───────┐
                                   │    DESK MANAGER CLOUD    │
                                   │                          │
                                   │  • API: api.desk.ms      │
                                   │  • Web: *.desk.ms        │
                                   └──────────────────────────┘
```

---

## Componentes Principais

### 1. Background Service Worker (`background/service-worker.js`)
- **Papel:** É o cérebro e detector único da extensão.
- **Responsabilidades:**
  - Gerenciamento de ciclo de vida do token de autenticação (via API Keys ou sessão do navegador).
  - Polling periódico das filas de chamados (`MeusChamados`, `NaFila`, `EmAberto` para Cobertura).
  - Algoritmo de *diff* de estado para identificar chamados novos e novas interações.
  - Consulta ao histórico de interações (`/ChamadoHistoricos/lista`) para discernir respostas do cliente versus ações do operador.
  - Disparo de notificações nativas do sistema operacional (`chrome.notifications`).
  - Gestão de backoff exponencial automático para proteção contra rate limits (HTTP 429).
  - Criação de alarmes periódicos via `chrome.alarms` para fallback quando nenhuma aba estiver aberta.

### 2. Offscreen Document para Síntese Sonora (`offscreen/`)
- **Papel:** No Manifest V3, Service Workers não possuem acesso ao DOM nem à API `Audio()` / `WebAudio`.
- **Solução:** O Desk Notify utiliza o mecanismo oficial `chrome.offscreen` para criar um documento silencioso temporário que sintetiza tons de notificação com áudio limpo, leve e sem dependência de arquivos MP3 pesados.
- **Perfis Sonoros:** *Desk Chime*, *Warm Bell* e *Subtle Pop* com prévia em tempo real ao soltar o controle de volume.

### 3. Content Script & HUD Flutuante (`content/`)
- **Papel:** Responsável pelo card visual in-page e keepalive.
- **Recursos:**
  - **Port Keepalive:** Estabelece uma conexão `chrome.runtime.connect()` que mantém o service worker responsivo no ciclo de 15 segundos enquanto o operador trabalha no Desk.
  - **HUD Toast:** Renderiza notificações visuais flutuantes com layout anti-colisão (cabeçalho com empresa e horário, código grande e tags sem sobreposição).
  - **Suporte Global:** Capacidade de renderizar o card em qualquer página da web (Google, YouTube, etc.) com auto-injeção dinâmica via `chrome.scripting`.

### 4. Popup & Painel de Controle (`popup/`)
- **Papel:** Interface gráfica minimalista e responsiva.
- **Recursos:**
  - Feed das últimas 50 notificações em tempo real.
  - Modo Cobertura com carregamento automático de operadores e filtro de busca.
  - Sistema de temas (Claro e Escuro) com azul oficial de alto contraste (`#0086FF` / `#0237FF`) e seletor de paletas.
  - Gerenciamento seguro de credenciais de API.
  - Botão "Não Perturbe" (DND).

---

## Ciclo de Polling e Restrições de Plataforma

| Cenário | Frequência de Verificação | Mecanismo |
|---|---|---|
| **Com aba do Desk Manager aberta** | 15 segundos (Padrão Saudável) | Conexão de porta ativa com Content Script (*Keepalive*) |
| **Com abas do Desk fechadas (Chrome aberto)** | ~1 minuto | `chrome.alarms` (piso obrigatório da Google para MV3) |
| **Com o navegador totalmente fechado** | Inativo | Nenhuma extensão do Chrome executa sem o navegador |

---

## Algoritmo de Detecção de Resposta do Cliente

Para evitar falsos positivos quando o próprio operador responde ou quando o sistema faz movimentações automáticas, o Desk Notify executa uma verificação em duas etapas:

1. **Detecção de Delta:** Verifica se a contagem de interações (`Acoes`) do chamado aumentou em relação ao último snapshot local.
2. **Auditoria de Autoria:** Faz uma chamada a `/ChamadoHistoricos/lista` e analisa a última entrada:
   - Se `Aberto` for `"E"` (E-mail externo) ou `"P"` (Portal do Solicitante) e **não houver operador associado àquela mensagem**, classifica como **Resposta do Cliente** e notifica.
   - Se foi o próprio operador ou ação automática de sistema, o alerta é silenciado.
