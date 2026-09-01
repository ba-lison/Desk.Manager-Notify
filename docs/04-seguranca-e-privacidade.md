# 🔒 Segurança e Privacidade — Desk Notify

A segurança da informação e a privacidade dos dados corporativos são premissas centrais no desenvolvimento do **Desk Notify**.

---

## 🛡️ Princípios de Arquitetura de Segurança

### 1. Modelo *Zero-Telemetry* (Sem Rastreamento Externo)
- O Desk Notify **não possui** servidores próprios, bancos de dados em nuvem intermediários, backends analíticos ou serviços de telemetria (ex: Google Analytics, Mixpanel, Sentry).
- Todas as requisições de rede originadas pela extensão são direcionadas **exclusivamente e diretamente** aos domínios oficiais da plataforma:
  - `https://*.desk.ms/*`
  - `https://api.desk.ms/*`

### 2. Armazenamento Local Isolado (`chrome.storage.local`)
- As credenciais de API (Chave do Operador e Chave do Ambiente) e as preferências do usuário são gravadas no armazenamento isolado do navegador do próprio operador (`chrome.storage.local`).
- Os dados não sincronizam com a nuvem do Google (`chrome.storage.sync` não é utilizado para chaves de API), impedindo qualquer propagação indevida entre dispositivos.

### 3. Comunicação Criptografada (HTTPS / TLS)
- Todas as transmissões de dados entre a extensão e a API do Desk Manager ocorrem sobre canais criptografados via HTTPS com TLS moderno.

### 4. Permissões Mínimas Necessárias
O arquivo `manifest.json` solicita apenas as permissões estritamente necessárias para a operação:
- `storage`: Para salvar preferências e credenciais locais.
- `notifications`: Para exibir notificações do sistema operacional.
- `alarms`: Para manter o ciclo de verificação quando o painel não estiver em primeiro plano.
- `offscreen`: Para sintetizar áudio no Manifest V3 sem bloquear a interface.
- `tabs` & `scripting`: Para injetar o HUD e gerenciar comunicação de abas abertas do Desk Manager.
- `cookies`: Para reaproveitar a sessão autenticada caso o operador opte por não cadastrar chaves de API.

---

## 💼 Conformidade com a LGPD e Proteção de Dados

- **Dados Pessoais em Trânsito:** A extensão lê os nomes de clientes e mensagens de chamados unicamente para formatar a notificação local na tela do operador.
- **Não Retenção Externa:** Nenhum conteúdo de chamados é persistido em servidores externos ou transferido para terceiros.
- **Controle Total pelo Usuário:** O operador pode a qualquer momento desativar a extensão, limpar o histórico local pelo popup ou remover suas credenciais com um clique.
