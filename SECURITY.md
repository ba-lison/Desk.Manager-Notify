# 🔒 Política de Segurança — Desk Notify

A segurança do **Desk Notify** e a privacidade dos dados de seus usuários são tratadas com máxima prioridade.

## 🔍 Escopo de Segurança

O Desk Notify foi projetado como uma extensão de navegador de arquitetura estritamente local:
- Não há armazenamento de dados em servidores externos ou nuvens de terceiros.
- Todas as credenciais de API são armazenadas exclusivamente no ambiente local seguro do navegador (`chrome.storage.local`).
- A comunicação ocorre diretamente entre o navegador do usuário e os endpoints oficiais do Desk Manager (`https://api.desk.ms` e `https://*.desk.ms`).

## 🚨 Reportando Vulnerabilidades

Se você identificou alguma vulnerabilidade de segurança potencial no código do Desk Notify:

1. **Por favor, NÃO abra uma issue pública imediata.**
2. Envie uma comunicação detalhada com passos de reprodução através de uma Issue confidencial no GitHub ou entre em contato diretamente com os mantenedores.
3. Informações úteis para incluir:
   - Versão da extensão e do navegador
   - Comportamento esperado vs. observado
   - Prova de conceito (*Proof of Concept - PoC*) se aplicável

Agradecemos e reconhecemos a colaboração da comunidade de segurança para manter o ecossistema seguro e confiável.
