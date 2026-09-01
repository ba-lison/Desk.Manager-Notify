# Metadados de Publicacao na Chrome Web Store

> Arquivo gerado de acordo com as diretrizes oficiais do Google Chrome Developer Guidance (https://developer.chrome.com/docs/extensions/ai/build-with-ai).

---

## Informacoes Basicas do Item

* **Nome do Item:** `Desk Notify — Notificações de Chamados (Não Oficial)`
* **Versão:** `1.24.0`
* **Categoria Principal:** `Produtividade (Productivity)`
* **Idioma Principal:** `Português (Brasil)`

---

## Textos para o Painel de Desenvolvedores

### Resumo Curto (Ate 132 caracteres):
```text
Notificações em tempo real de respostas de clientes e novos chamados no Desk Manager para operadores de suporte.
```

### Descricao Completa (Store Listing Description):
```markdown
O Desk Notify e uma extensao independente e sem fins lucrativos desenvolvida para otimizar o fluxo de trabalho de analistas e operadores de suporte que utilizam o Desk Manager.

PRINCIPAIS RECURSOS:
• Alertas Imediatos: Notificações visuais e sonoras assim que o cliente responder no chamado.
• Modo Cobertura: Acompanhe a fila de colegas ausentes com seleção em 1 clique (sem necessidade de chaves adicionais).
• HUD Flutuante In-Page: Cards discretos diretamente na interface do Desk Manager para você nunca perder o foco.
• Temas Claro e Escuro: Design moderno com cores de alto contraste (#0086FF no tema escuro e #0237FF no claro) e paleta personalizável.
• Modos de Polling Saudável: Intervalos inteligentes e algoritmo de recuo automático (backoff) que protegem a infraestrutura da API.
• Modo Não Perturbe (DND): Silencie notificações com apenas um clique.

PRIVACIDADE E SEGURANCA:
• 100% Local: Nenhum dado de chamados ou credenciais sai do seu navegador para servidores terceiros.
• Zero Telemetria: Não coletamos estatísticas, nem rastreamos dados de navegação.
• Comunicação Segura: Conexão direta e exclusiva com api.desk.ms.

AVISO LEGAL:
Esta extensão é um software independente de código aberto e não possui vínculo formal, societário ou patrocínio com a Desk Manager Tecnologia. Desk Manager é marca registrada de sua respectiva proprietária.
```

---

## Justificativa de Permissoes (Single Purpose & Minimum Permissions)

Ao submeter a extensão para revisão no Google Chrome Web Store, utilize as justificativas abaixo para cada permissão solicitada:

| Permissão | Finalidade e Justificativa para os Revisores do Google |
|---|---|
| `storage` | Necessária para armazenar localmente as preferências de tema (claro/escuro), volume de som, cor de destaque e lista de operadores selecionados para cobertura. |
| `notifications` | Necessária para disparar notificações nativas do sistema operacional quando clientes enviarem novas respostas ou novos chamados entrarem na fila. |
| `alarms` | Utilizada para agendar o ciclo de verificação em segundo plano com baixo consumo de memória e bateria. |
| `offscreen` | Necessária para sintetizar alertas sonoros leves através da WebAudio API sem precisar manter janelas adicionais abertas. |
| `tabs` & `scripting` | Utilizadas para renderizar os toasts discretos na aba do Desk Manager e permitir que o operador clique no alerta para focar diretamente na linha do chamado. |
| `cookies` | Necessária para detectar automaticamente se a sessão do operador está ativa no domínio `*.desk.ms` e dispensar login manual constante. |
| `host_permissions` (`*.desk.ms`, `api.desk.ms`) | Permite a comunicação direta via HTTPS exclusivamente com a API oficial do Desk Manager para consultar o status dos chamados do operador autenticado. |

---

## Declaracao de Uso de Dados e Privacidade

* **A extensão coleta dados pessoais?** `Não.`
* **A extensão transfere dados para servidores externos?** `Não, todas as requisições ocorrem diretamente entre o navegador do usuário e o endpoint oficial api.desk.ms.`
* **A extensão utiliza os dados para publicidade ou inteligência comercial?** `Não.`
* **A extensão segue a política de Uso Único (Single Purpose)?** `Sim, focada exclusivamente em notificação de chamados de suporte.`
