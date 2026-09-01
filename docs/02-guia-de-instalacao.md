# 🚀 Guia de Instalação e Configuração — Desk Notify

Este guia orienta a instalação manual e a configuração segura do **Desk Notify** em navegadores baseados em Chromium (Google Chrome, Microsoft Edge, Brave, Opera).

---

## 📋 Pré-requisitos

1. Navegador Google Chrome (versão 116 ou superior) ou compatível.
2. Conta de operador ativa na sua instância do [Desk Manager](https://www.deskmanager.com.br/).

---

## 🛠️ Passo 1: Download do Repositório

Você pode baixar os arquivos via Git ou como arquivo compactado ZIP:

### Opção A: Via Git (Recomendado)
```bash
git clone https://github.com/ba-lison/Desk.Manager-Notify.git
```

### Opção B: Download ZIP
1. Acesse `https://github.com/ba-lison/Desk.Manager-Notify`.
2. Clique no botão verde **Code** → **Download ZIP**.
3. Extraia o arquivo para uma pasta local permanente (ex: `C:\Ferramentas\Desk-Notify` ou `~/Desk-Notify`).

---

## 📦 Passo 2: Carregar no Navegador

1. Abra seu navegador e acesse:
   - No Chrome: `chrome://extensions`
   - No Edge: `edge://extensions`
   - No Brave: `brave://extensions`
2. No canto superior direito, ative a chave **"Modo do desenvolvedor"** (*Developer mode*).
3. Clique no botão **"Carregar sem compactação"** (*Load unpacked*).
4. Selecione a pasta onde os arquivos do repositório estão salvos.
5. O **Desk Notify** aparecerá na sua lista de extensões.
6. Clique no ícone de quebra-cabeça (Extensões) na barra do Chrome e **fixe (pin)** o ícone do Desk Notify para fácil acesso.

---

## 🔑 Passo 3: Configurar Credenciais de API

O Desk Notify opera de forma autônoma utilizando as chaves de API oficiais do seu usuário no Desk Manager:

1. Acesse o seu painel do Desk Manager.
2. Acesse seu perfil de operador:
   - Vá em **Cadastros → Operadores → [Seu Nome] → aba API**.
3. Copie as duas chaves:
   - **Chave de API do Operador** (*Operator Key* / Bearer token)
   - **Chave de API do Ambiente** (*Public Key* / Ambiente da empresa)
4. Clique no ícone do **Desk Notify** na barra do navegador.
5. Vá na aba **Configurações** → seção **Credenciais de API**.
6. Cole as duas chaves nos campos correspondentes e clique em **Salvar & Testar Login**.
7. O status exibirá **✓ Chaves válidas** acompanhado do seu nome de operador.

> 🔒 **Nota de Segurança:** As chaves ficam armazenadas única e exclusivamente no armazenamento local criptografado do seu navegador (`chrome.storage.local`). Elas nunca trafegam por servidores externos.

---

## 🧪 Passo 4: Testar Notificações e Sons

Na aba **Configurações** do popup:
1. Escolha o seu perfil sonoro preferido (*Desk Chime*, *Warm Bell* ou *Subtle Pop*).
2. Ajuste o volume.
3. Clique em **Testar Notificação & Som** para verificar o funcionamento do áudio e das notificações do Windows/macOS/Linux.
