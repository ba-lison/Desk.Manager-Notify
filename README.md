<picture>
  <source media="(max-width: 599px) and (prefers-color-scheme: dark)" srcset="assets/readme/capa-celular-escuro.png">
  <source media="(max-width: 599px)" srcset="assets/readme/capa-celular-claro.png">
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/capa-escuro.png">
  <img src="assets/readme/capa-claro.png" alt="Desk Notify · Avisos de chamados no navegador. Uma pessoa acompanha novos avisos ao lado de uma janela do navegador." width="1280">
</picture>

<h1 align="center">Desk Notify</h1>

<p align="center">Receba avisos de chamados do Desk Manager enquanto trabalha no navegador.</p>

<p align="center">
  <img alt="formato: Extensão Chromium" src="https://img.shields.io/badge/formato-Extens%C3%A3o%20Chromium-2347B0?style=flat-square">
  <img alt="idioma: pt-BR" src="https://img.shields.io/badge/idioma-pt--BR-525A68?style=flat-square">
  <a href="LICENSE"><img alt="licença: MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-525A68?style=flat-square"></a>
</p>

<p align="center">
  <a href="#começar-a-usar">Começar a usar</a> &nbsp; / &nbsp;
  <a href="#demonstração-e-recursos">Ver recursos</a> &nbsp; / &nbsp;
  <a href="#documentação-e-ajuda">Documentação</a>
</p>

---

## Sobre o projeto

Desk Notify é uma extensão independente para navegadores Chromium que consulta a API oficial do Desk Manager e apresenta avisos sobre respostas de clientes, mudanças de status, novos chamados na fila e chamados de operadores selecionados para cobertura. É necessário ter uma conta de operador ativa.

A extensão consulta os chamados diretamente pela API, compara o estado local e verifica o histórico para distinguir respostas de clientes das ações do operador. O navegador guarda as notificações e preferências; o projeto não tem backend próprio.

## Demonstração e recursos

### Avisos e acompanhamento

| Recurso | Como funciona |
| --- | --- |
| Notificações | Avisos do navegador para respostas de clientes, mudanças de status e novos chamados na fila. Clicar abre ou focaliza o chamado. |
| Modo Cobertura | Seleciona operadores da equipe e acompanha seus chamados usando o acesso do próprio operador; não requer as credenciais das outras pessoas. |
| Feed | Mantém até 50 avisos no popup, com opções para marcar como lido ou limpar o histórico. |
| HUD e som | Mostra um card flutuante, permite temas claro e escuro, Não Perturbe, cor de destaque e três sons sintetizados. |
| Ritmo de consulta | Com uma aba do Desk Manager aberta, a verificação ocorre em torno de cada 15 segundos; sem essas abas, o navegador usa alarmes em intervalos de cerca de um minuto. Respostas HTTP 429 acionam recuo progressivo, respeitando `Retry-After` quando disponível. |

A extensão só executa enquanto o navegador está aberto. O HUD pode ser usado dentro do Desk Manager ou na aba ativa do navegador, conforme o escopo escolhido.

## Começar a usar

### Instalar e configurar

É necessário Chrome 116 ou compatível e uma conta ativa no Desk Manager. Baixe o repositório ou um ZIP, abra a página de extensões do navegador, ative o **Modo do desenvolvedor**, escolha **Carregar sem compactação** e selecione a pasta do Desk Notify que contém `manifest.json`. Fixe o ícone na barra para abrir o popup. Não há etapa de `npm install` nem serviço local.

As chaves da API são opcionais. No popup, acesse **Configurações → Credenciais de API**, informe a chave do operador e a chave do ambiente e use **Salvar & Testar Login**. Sem chaves, a extensão pode usar o token de sessão de uma aba autenticada do Desk Manager. Chaves, token, preferências e feed ficam em `chrome.storage.local`; as consultas seguem diretamente do navegador para a API oficial.

**Revise o escopo do HUD antes de usar:** o manifesto solicita `<all_urls>` e o escopo global vem habilitado inicialmente. Assim, detalhes de um chamado podem aparecer sobre qualquer site que esteja na aba ativa. Em **Configurações**, desative o HUD global ou restrinja-o ao Desk Manager se não quiser exibir esses detalhes em outras páginas.

## Documentação e ajuda

| Para consultar | Arquivo |
| --- | --- |
| Índice da documentação | [docs/README.md](https://github.com/ba-lison/Desk.Manager-Notify/blob/main/docs/README.md) |
| Instalação detalhada | [docs/02-guia-de-instalacao.md](https://github.com/ba-lison/Desk.Manager-Notify/blob/main/docs/02-guia-de-instalacao.md) |
| Endpoints e tratamento de HTTP 429 | [docs/03-integracao-api-deskmanager.md](https://github.com/ba-lison/Desk.Manager-Notify/blob/main/docs/03-integracao-api-deskmanager.md) |
| Permissões e armazenamento | [docs/04-seguranca-e-privacidade.md](https://github.com/ba-lison/Desk.Manager-Notify/blob/main/docs/04-seguranca-e-privacidade.md) |
| Contribuição e relato de vulnerabilidade | [CONTRIBUTING.md](https://github.com/ba-lison/Desk.Manager-Notify/blob/main/CONTRIBUTING.md) · [SECURITY.md](https://github.com/ba-lison/Desk.Manager-Notify/blob/main/SECURITY.md) |

Para relatar um problema, abra uma [issue no GitHub](https://github.com/ba-lison/Desk.Manager-Notify/issues).

### Créditos e materiais de terceiros

Projeto independente, sem vínculo formal com a Desk Manager. A licença MIT cobre somente o código da extensão; a marca Desk Manager®, a plataforma, a API e seus materiais pertencem aos respectivos titulares.

## Autoria e licença

Desenvolvido por [Alison Cruz](https://github.com/ba-lison) · **BALISON**.

Distribuído sob a [licença MIT](LICENSE).

---

<p align="center">
  <a href="https://github.com/ba-lison">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/assinatura-escuro.svg">
      <img src="assets/readme/assinatura-claro.svg" alt="Alison · BALISON" width="110">
    </picture>
  </a>
  <br>
  <sub>Tecnologia com traço humano.</sub>
</p>
