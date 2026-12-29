# Arquitetura — Área Administrativa de Andamentos Processuais (Push por E-mail)

Documento de referência técnica para implementação futura da área administrativa (`/admin`) da **Advocacia Oliveira da Cunha** (`oliveiradacunha-adv`).

---

## 1. Objetivo

Permitir que a advogada recepcione automaticamente os e-mails de **Push / andamentos processuais** (PJe, e-SAJ, TRFs, INSS, etc.) enviados para um endereço de **domínio próprio** (ex.: `push@seudominio.adv.br`), organizando as movimentações por processo e cliente dentro de um painel administrativo protegido no próprio site (`https://oliveiradacunha-adv.web.app/admin.html`).

---

## 2. Fluxo Geral da Arquitetura

```text
[Tribunais / INSS (Push)]
        │  e-mail para push@seudominio.adv.br
        ▼
[Cloudflare Email Routing + Email Worker]  (custo R$ 0/mês)
        ├──► (opcional) encaminha cópia para caixa de entrada normal (backup)
        └──► POST autenticado (x-webhook-secret) com remetente, assunto, data e corpo
                │
                ▼
[Receptor Backend]
  • Opção A (Firebase Blaze): Cloud Function v2 (receivePushEmail)
  • Opção B (Firebase Spark 100% gratuito): próprio Cloudflare Worker grava via Firestore REST API
                │
                ▼
[Cloud Firestore]
  ├── processos/{numeroCNJ}
  └── andamentos/{id}
                │
                ▼
[Painel /admin.html no Firebase Hosting]
  • Autenticação via Firebase Auth (exclusivo da advogada)
  • Leitura em tempo real (onSnapshot)
```

---

## 3. Camada 1 — Recepção de E-mail no Domínio Próprio

### Opção Recomendada: Cloudflare Email Routing + Email Worker (Gratuito)
1. Apontar o DNS do domínio próprio para o **Cloudflare** (plano Free).
2. Ativar **Email Routing** e criar o endereço dedicado (ex.: `push@seudominio.adv.br`).
3. Vincular um **Cloudflare Email Worker** para:
   - Ler `from`, `to`, `subject`, data e corpo texto/HTML do e-mail (usando parser leve como `postal-mime`).
   - Opcionalmente encaminhar uma cópia para o e-mail pessoal/profissional da advogada como redundância.
   - Enviar o payload JSON via `POST` para o endpoint do backend com cabeçalho `x-webhook-secret`.

### Alternativa (caso o DNS não fique no Cloudflare)
- Configurar encaminhamento (*forward*) de `push@seudominio.adv.br` para um serviço de **Inbound Email Parse** (ex.: Postmark Inbound ou Mailgun Routes), que entrega o JSON estruturado para o webhook.

---

## 4. Camada 2 — Processamento e Modelagem no Cloud Firestore

### Extração automática no recebimento
- **Regex CNJ:** identificar padrão `^\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}$` (ou no texto do assunto/corpo) para vincular automaticamente ao processo.
- **Limpeza do conteúdo:** remover assinaturas/rodapés repetitivos do tribunal, preservando o texto integral original em campo próprio.
- **Resumo inteligente (opcional):** enviar o texto limpo para a API do Gemini para gerar resumo de 2 linhas, classificar urgência e destacar eventual prazo/intimação.

### Estrutura sugerida de coleções

#### `processos/{processoId}`
- `numeroCNJ`: string (`0000000-00.0000.0.00.0000`)
- `tribunal`: string (ex.: `TRF-3`, `TJSP`, `INSS`)
- `area`: string (`Previdenciário` | `Administrativo` | `Cível`)
- `clienteNome`: string
- `clienteWhatsapp`: string
- `ultimaMovimentacaoEm`: timestamp
- `status`: string (`ativo` | `arquivado`)

#### `andamentos/{andamentoId}`
- `processoId`: string (referência ao doc em `processos`)
- `numeroCNJ`: string
- `recebidoEm`: timestamp
- `remetente`: string
- `assunto`: string
- `corpoTexto`: string
- `resumoIA`: string (opcional)
- `temPrazo`: boolean
- `status`: string (`novo` | `lido` | `tratado`)
- `messageId`: string (chave de idempotência para evitar duplicidade)

---

## 5. Camada 3 — Segurança (Firebase Auth + Firestore Rules)

- **Firebase Authentication:** habilitar provedor E-mail/Senha (sem tela de auto-cadastro público; usuário único criado manualmente para a advogada).
- **`firestore.rules`:**
  - Bloquear todo acesso anônimo (`allow read, write: if false;` por padrão).
  - Permitir leitura/escrita em `processos` e `andamentos` apenas quando `request.auth != null` e `request.auth.token.email == "<email-da-advogada>"` (ou custom claim `admin == true`).
  - Gravação pelo receptor de e-mail feita via **Firebase Admin SDK** (Cloud Function) ou **Service Account** (Cloudflare Worker), ignorando regras de cliente com segurança.

---

## 6. Camada 4 — Painel Administrativo (`/admin.html`)

Hospedado no mesmo projeto Firebase Hosting (`oliveiradacunha-adv`), mantendo a identidade visual oficial (bordô `#591115`, champanhe `#F3ECE0`, ouro `#B19154`, fontes `Cinzel` e `Montserrat`):

- **Tela de Login:** simples e protegida via Firebase Auth.
- **Caixa de Entrada de Andamentos:**
  - Contadores no topo: *Novos*, *Com Prazo / Urgentes*, *Processos Ativos*.
  - Filtros por status (`novo`, `lido`, `tratado`), área, tribunal ou busca por número CNJ / cliente.
  - Painel de leitura com texto original do e-mail + notas internas da advogada.
  - Botões de ação rápida: *Marcar como Lido*, *Providência Tomada*, *Vincular Cliente* e *Avisar Cliente no WhatsApp* (abrindo link `wa.me` com mensagem pré-preenchida).

---

## 7. Checklist para Iniciar em Casa

1. Definir o endereço de domínio próprio que receberá os *pushes* (ex.: `push@seudominio.adv.br`) e confirmar onde está o DNS.
2. Decidir entre:
   - **Firebase Blaze** (Cloud Functions v2 no próprio Firebase), ou
   - **Firebase Spark gratuito** (Cloudflare Email Worker gravando direto via Firestore REST API).
3. Ativar **Firebase Authentication** e **Cloud Firestore** no projeto `oliveiradacunha-adv`.
4. Criar `firestore.rules` (via subagente `firestore-rules-author`), implementar o receptor de e-mail e construir `/admin.html`.
