<div align="center">

# Desk Notify

**Extensão independente e em tempo real de notificações de chamados do [Desk Manager](https://www.deskmanager.com.br/) para Google Chrome.**

Avisa o operador instantaneamente quando **um cliente responde**, quando **um colega em cobertura recebe uma mensagem** ou quando **um novo chamado entra na fila** — sem que você precise recarregar a página ou perder o foco do atendimento.

[![Versão](https://img.shields.io/badge/Versão-1.24.0-0086FF.svg?style=for-the-badge)](https://github.com/ba-lison/Desk.Manager-Notify/releases)
[![Manifest](https://img.shields.io/badge/Manifest-V3-0237FF.svg?style=for-the-badge&logo=googlechrome&logoColor=white)](manifest.json)
[![Licença](https://img.shields.io/badge/Licença-MIT-green.svg?style=for-the-badge)](LICENSE)
[![Projeto Sem Fins Lucrativos](https://img.shields.io/badge/Projeto-Sem%20Fins%20Lucrativos-orange.svg?style=for-the-badge)](docs/05-aviso-legal-e-direitos.md)
[![Privacidade](https://img.shields.io/badge/Privacidade-100%25%20Local-success.svg?style=for-the-badge)](docs/04-seguranca-e-privacidade.md)

</div>

---

## Aviso Legal e Declaração de Direitos (Desk Manager)

> [!IMPORTANT]
> **Este é um projeto independente, de código aberto e estritamente SEM FINS LUCRATIVOS.**
>
> - **Propriedade da Marca:** **"Desk Manager"**, sua marca registrada, logotipo, plataforma SaaS, identidade visual e API pública oficial são de propriedade exclusiva e todos os direitos são reservados à **[Desk Manager](https://www.deskmanager.com.br/)**.
> - **Sem Vínculo Oficial:** Esta extensão **não é um produto oficial da Desk Manager**, não possui vínculo institucional, societário, patrocínio ou endosso da empresa responsável pela plataforma.
> - **Consumo Legítimo da API:** A extensão apenas realiza requisições HTTPS à API oficial fornecida pela plataforma (`api.desk.ms`), utilizando as credenciais de acesso do próprio operador autenticado.
> - **Sem Monetização ou Coleta:** O projeto é 100% gratuito, sem cobranças, sem anúncios (*ads*), sem telemetria e sem intermediários.
> - **Política de Contato:** Desenvolvido por operadores e para operadores para otimizar a rotina de suporte. Se a equipe ou os representantes do Desk Manager desejarem qualquer ajuste, contato ou solicitação, basta abrir uma [Issue no GitHub](https://github.com/ba-lison/Desk.Manager-Notify/issues) ou consultar nosso [Aviso Legal Detalhado](docs/05-aviso-legal-e-direitos.md).

---

## Principais Recursos

| Recurso | Descrição |
|---|---|
| **Notificações Nativas do S.O.** | Alertas integrados do Windows, macOS e Linux com código do chamado, cliente, assunto e prévia da mensagem. |
| **Detecção Inteligente de Resposta** | Audita o histórico do chamado (`/ChamadoHistoricos/lista`) e **só notifica quando o CLIENTE responde** (ignora ações do próprio operador ou do sistema). |
| **Modo Cobertura Automático** | Carrega a lista de operadores da equipe em tempo real com busca rápida para cobrir chamados de colegas ausentes sem precisar das chaves deles. |
| **Card Flutuante na Tela (HUD Toast)** | Exibe cards modernos e flutuantes com opção de exibição global (em qualquer página da web) ou focada no Desk Manager. |
| **Navegação em 1 Clique** | Clicar em qualquer notificação ou card flutuante foca imediatamente na aba do Desk Manager abrindo o chamado correspondente. |
| **Alto Contraste & Paleta Customizável** | Temas Claro e Escuro com cores oficiais de alto contraste (`#0086FF` dark / `#0237FF` light) e seletor HEX / paleta personalizada. |
| **Síntese de Áudio WebAudio** | 3 perfis sonoros (*Desk Chime*, *Warm Bell*, *Subtle Pop*) com prévia em tempo real ao soltar o controle de volume ou mudar de estilo. |
| **Resiliência e Proteção HTTP 429** | Algoritmo inteligente com recuo (*backoff*) exponencial automático caso a API atinja limites de requisição. |
| **Modo Não Perturbe (DND)** | Silencie áudios e notificações visuais com um único clique no ícone do sino. |
| **Feed de Atividades em Tempo Real** | Histórico das últimas 50 notificações com filtros semânticos e marcação de lidas. |
| **Autenticação Autônoma via API** | Funciona em segundo plano mesmo sem abas do Desk abertas utilizando as chaves de API oficiais do operador. |

---

## Instalação Rápida

### 1. Clonar ou Baixar o Repositório
```bash
git clone https://github.com/ba-lison/Desk.Manager-Notify.git
```
*(Ou baixe o arquivo ZIP através do botão verde **Code** → **Download ZIP** e descompacte em seu computador).*

### 2. Ativar no Google Chrome / Edge / Brave
1. No navegador, acesse `chrome://extensions` (ou `edge://extensions` / `brave://extensions`).
2. Ative a opção **"Modo do desenvolvedor"** no canto superior direito.
3. Clique no botão **"Carregar sem compactação"** (*Load unpacked*).
4. Selecione a pasta raiz `desk-notify` baixada.
5. Fixe o ícone do **Desk Notify** na barra de ferramentas do navegador.

---

## Configuração de Credenciais de API

Para que a extensão monitore chamados de forma autônoma sem depender de uma aba permanentemente aberta, configure suas chaves de API:

```
┌─────────────────────────┐      ┌─────────────────────────┐      ┌─────────────────────────┐      ┌─────────────────────────┐
│ 1. Desk Manager         │ ───► │ 2. Aba API              │ ───► │ 3. Popup Desk Notify    │ ───► │ 4. Salvar Chaves        │
│ Cadastros > Operadores  │      │ Copiar Chaves de Acesso │      │ Configurações > Chaves  │      │ Status: Chaves Válidas  │
└─────────────────────────┘      └─────────────────────────┘      └─────────────────────────┘      └─────────────────────────┘
```

1. Acesse o **Desk Manager** com sua conta de operador.
2. Navegue até **Cadastros → Operadores → [Seu Usuário] → aba API**.
3. Copie a **Chave de API do Operador** e a **Chave de API do Ambiente**.
4. Abra o popup do **Desk Notify** → aba **Configurações** → seção **Chaves de API (Opcional)**.
5. Cole as chaves e clique em **Salvar Chaves**.
6. O status indicará **✓ Chaves de API oficiais ativas**.

> 🔒 **Segurança:** As chaves ficam salvas exclusivamente no `chrome.storage.local` do seu navegador. Elas nunca são transmitidas a terceiros.

---

## Como Funciona a Arquitetura

O Desk Notify foi desenvolvido sob o padrão moderno **Manifest V3**:

```
+-----------------------------------------------------------------------------------+
|                        FLUXO DE MONITORAMENTO & EXECUÇÃO                          |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [ 1. Login ]            Service Worker ──► POST /Login/autenticar (api.desk.ms)  |
|                                         ◄── Retorna Token JWT de Sessão           |
|                                                                                   |
|  [ 2. Monitoramento ]    Service Worker ──► POST /ChamadosSuporte/lista           |
|                                         ◄── Lista de chamados com contagem ações  |
|                                                                                   |
|  [ 3. Detecção ]         Ações aumentaram no chamado?                             |
|                          └──► Consulta: POST /ChamadoHistoricos/lista             |
|                                                                                   |
|  [ 4. Notificação ]      Se a última mensagem for do cliente:                     |
|                          ├── 🔔 Dispara Notificação Nativa do Sistema Operacional |
|                          ├── 🔊 Sintetiza Áudio de Alerta (Offscreen WebAudio)    |
|                          └── 💬 Atualiza Feed no Popup e HUD Toast na Página      |
|                                                                                   |
+-----------------------------------------------------------------------------------+
```

- **Com aba do Desk aberta:** Um canal duradouro de comunicação (*Keepalive Port*) mantém o Service Worker ativo para verificações a cada 15 segundos.
- **Sem abas do Desk abertas:** O ciclo passa para o agendador padrão `chrome.alarms` (~1 minuto, limite oficial do Manifest V3).

---

## Segurança e Privacidade

- **Zero Telemetria:** Sem rastreadores, analytics ou serviços de terceiros.
- **Armazenamento 100% Local:** Credenciais e histórico residem exclusivamente no armazenamento isolado do navegador (`chrome.storage.local`).
- **Comunicação Direta:** As requisições trafegam unicamente entre o seu navegador e os servidores oficiais `api.desk.ms` via HTTPS com criptografia TLS.

---

## Estrutura do Projeto

```
desk-notify/
├── manifest.json              # Manifesto V3 da extensão
├── background/
│   └── service-worker.js      # Polling, autenticação e despacho de alertas
├── content/
│   ├── hud-toast.js           # Gerenciador do card flutuante na tela
│   ├── hud-toast.css          # Estilos responsivos do HUD
│   └── interceptor-main.js    # Interceptador seguro para autenticação de sessão
├── offscreen/
│   ├── audio.html             # Documento de áudio isolado
│   └── audio.js               # Síntese WebAudio (Chime, Bell, Pop)
├── popup/
│   ├── popup.html             # Interface gráfica moderna
│   ├── popup.css              # Design tokens e temas Claro/Escuro
│   └── popup.js               # Lógica reativa de configurações e feed
├── assets/
│   └── icons/                 # Ícones da extensão (16, 32, 48, 128px)
└── docs/                      # Documentação técnica e guias
```

---

## Licença

Distribuído sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para obter mais informações.
