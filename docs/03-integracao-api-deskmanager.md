# Integração com a API do Desk Manager

O **Desk Notify** consome os endpoints REST oficiais da plataforma Desk Manager através do domínio seguro:
`https://api.desk.ms/v1`

---

## 1. Endpoints Utilizados

### 1.1 Autenticação (`/Login/autenticar`)
- **Método:** `POST`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: <apiPublicKey>` (Chave de API do Ambiente)
- **Body:**
  ```json
  {
    "PublicKey": "<apiOperatorKey>"
  }
  ```
- **Resposta:**
  ```json
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  ```

---

### 1.2 Listagem de Chamados de Suporte (`/ChamadosSuporte/lista`)
- **Método:** `POST`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: <token_jwt>`
- **Body:**
  ```json
  {
    "Pesquisa": "",
    "Ativo": "MeusChamados",
    "Ordem": [{ "Coluna": "DataCriacao", "Direcao": "DESC" }],
    "Campos": [
      "CodChamado", "NomeOperador", "NomeSolicitante", "NomeStatus",
      "NomePrioridade", "DataCriacao", "DataAlteracao", "Assunto",
      "Acoes", "Chave"
    ]
  }
  ```

#### Valores Suportados para o Campo `Ativo`:
* `"MeusChamados"`: Chamados atribuídos diretamente ao operador logado.
* `"NaFila"`: Chamados que aguardam atendimento na triagem sem operador associado.
* `"EmAberto"`: Chamados abertos na empresa (utilizado para o **Modo Cobertura** com filtro local dos operadores marcados).

---

### 1.3 Histórico de Ações do Chamado (`/ChamadoHistoricos/lista`)
- **Método:** `POST`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: <token_jwt>`
- **Body:**
  ```json
  {
    "Chave": "<chave_do_chamado>"
  }
  ```

---

### 1.4 Listagem de Operadores da Equipe (`/Operadores/lista`)
- **Método:** `POST`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: <token_jwt>`
- **Body:**
  ```json
  {
    "Pesquisa": "",
    "Ativo": "S",
    "Campos": ["Chave", "Nome", "Email", "NomeGrupo"]
  }
  ```
- **Finalidade:** Alimenta automaticamente o **Modo Cobertura** no popup, permitindo pesquisar e selecionar atendentes para cobrir chamados sem necessidade de digitação manual.

---

## 2. Tratamento de Rate Limiting (HTTP 429)

Para garantir resiliência e estabilidade contra sobrecarga na API, a extensão inclui tratamento automático de **HTTP 429 (Too Many Requests)** com algoritmo de **backoff exponencial**:

1. Ao receber status `429`, o Service Worker pausa temporariamente novas requisições.
2. O intervalo recua progressivamente: `15s → 30s → 60s → até 300s`.
3. O status do popup informa ao operador a contagem regressiva para retomada normal.
