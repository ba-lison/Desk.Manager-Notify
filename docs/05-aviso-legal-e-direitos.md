# ⚖️ Aviso Legal, Direitos Autorais e Isenção de Responsabilidade

> **Documento Oficial de Conformidade e Isenção de Responsabilidade**  
> **Projeto:** Desk Notify (Extensão para Google Chrome)  
> **Status:** Projeto Independente, Comunitário e Sem Fins Lucrativos  

---

## 1. Declaração de Propriedade Intelectual e Marcas

- **Desk Manager®** é uma marca registrada de seus respectivos titulares e controladores.
- O site oficial, a plataforma SaaS, os logotipos, a documentação, o design visual e a API oficial pertencem exclusivamente à **[Desk Manager](https://www.deskmanager.com.br/)**.
- Este repositório e o software **Desk Notify** **não** possuem afiliação, vínculo societário, patrocínio, endosso ou parceria comercial com a **Desk Manager**.
- O uso da expressão "Desk" ou "Desk Manager" neste repositório tem finalidade estritamente **descritiva e referencial** (*nominative fair use*), servindo unicamente para indicar a interoperabilidade técnica da extensão com a plataforma homônima.

---

## 2. Natureza Sem Fins Lucrativos (*Non-Profit / Community*)

O **Desk Notify** foi desenvolvido como uma ferramenta de utilidade pública e comunitária, voltada para operadores de suporte técnico que utilizam o Desk Manager no seu cotidiano profissional.

1. **Gratuidade Absoluta:** O software é 100% gratuito e de código aberto (*open-source* sob a licença [MIT](../LICENSE)).
2. **Ausência de Monetização:** Não há cobrança de mensalidade, venda de recursos, doações monetárias obrigatórias, anúncios (*ads*), rastreamento comercial ou monetização de qualquer espécie.
3. **Código Aberto:** Todo o código-fonte está auditável publicamente neste repositório, garantindo total transparência técnica e operacional.

---

## 3. Uso Legítimo da API e Segurança Técnica

O Desk Notify opera estritamente dentro dos parâmetros de boas práticas de consumo de APIs públicas e autenticadas:

- **Credenciais do Próprio Usuário:** A extensão apenas realiza requisições HTTPS à API oficial (`api.desk.ms`) utilizando chaves de API fornecidas diretamente pelo operador/empresa contratante da plataforma.
- **Armazenamento 100% Local:** As credenciais e configurações são armazenadas de forma segura e exclusiva na máquina do usuário através da API `chrome.storage.local`. Nenhum dado é enviado a servidores de terceiros ou armazenado em nuvem externa.
- **Sem Telemetria ou Coleta:** O projeto não possui telemetria, rastreadores (*trackers*), analytics externos ou interceptação de dados confidenciais dos chamados.
- **Respeito à Infraestrutura:** O mecanismo de verificação em segundo plano respeita os limites da plataforma e as diretrizes do Manifest V3 do Google Chrome.

---

## 4. Licenciamento de Código vs. Propriedade da Plataforma

- A licença **MIT** aplicada a este repositório concede permissão de uso, modificação e distribuição **exclusivamente sobre o código-fonte desenvolvido para esta extensão**.
- A licença MIT **não** concede, sob nenhuma hipótese, licença sobre a marca Desk Manager, seus elementos gráficos, marcas registradas, sistemas de backend ou segredos comerciais.

---

## 5. Contato Institucional e Política de Retirada (*Takedown Policy*)
 
Caso os representantes legais ou detentores dos direitos do **Desk Manager** solicitem a alteração ou remoção de qualquer referência:

- Abra uma **[Issue no GitHub](https://github.com/ba-lison/Desk.Manager-Notify/issues)** com a tag `legal` ou `maintainer`.
- As solicitações serão atendidas com prioridade imediata.
