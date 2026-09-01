# 📚 Documentação Técnica — Desk Notify

Bem-vindo à documentação oficial do **Desk Notify**, uma extensão independente e sem fins lucrativos desenvolvida para o Google Chrome (Manifest V3) que entrega notificações em tempo real para operadores do [Desk Manager](https://www.deskmanager.com.br/).

---

## 🧭 Índice da Documentação

| Documento | Descrição |
|---|---|
| [🏛️ 01. Arquitetura do Sistema](01-arquitetura.md) | Visão técnica do Manifest V3, ciclo de vida do Service Worker, comunicação com abas via portas duradouras e síntese de áudio offscreen. |
| [🚀 02. Guia de Instalação e Uso](02-guia-de-instalacao.md) | Passo a passo para carregar a extensão em modo desenvolvedor, fixar no navegador e configurar credenciais de API. |
| [🔌 03. Integração com API Desk Manager](03-integracao-api-deskmanager.md) | Especificação das rotas REST utilizadas (`/Login/autenticar`, `/ChamadosSuporte/lista`, `/ChamadoHistoricos/lista`) e lógica de detecção de respostas. |
| [🔒 04. Segurança e Privacidade](04-seguranca-e-privacidade.md) | Princípios de armazenamento local seguro (`chrome.storage.local`), ausência de telemetria e conformidade com privacidade. |
| [⚖️ 05. Aviso Legal e Direitos](05-aviso-legal-e-direitos.md) | Declaração de marcas registradas, propriedade do Desk Manager®, natureza sem fins lucrativos e política de retirada (*takedown*). |
| [🤝 06. Contribuição e Boas Práticas](06-contribuicao-e-boas-praticas.md) | Como contribuir com o projeto, padrões de código e fluxo de envio de Pull Requests. |

---

## 💡 Princípios Fundamentais do Projeto

1. **Transparência Absoluta:** Código 100% aberto e auditável.
2. **Respeito aos Direitos:** Reconhecimento total dos direitos de marca e produto do [Desk Manager](https://www.deskmanager.com.br/).
3. **Privacidade por Padrão (*Privacy by Design*):** Todas as chaves e dados de chamados permanecem estritamente na máquina do usuário.
4. **Resiliência e Performance:** Otimizado para não sobrecarregar a API nem a memória do navegador.
