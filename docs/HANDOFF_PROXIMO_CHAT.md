# Handoff do Projeto — Advocacia Oliveira da Cunha

> **Como usar no próximo chat:** basta dizer *"Leia `docs/HANDOFF_PROXIMO_CHAT.md` para retomar de onde paramos."*

---

## 1. Ambiente, Repositório e Deploy

- **Pasta local ativa:** `c:\Users\Calado\Desktop\OLIVEIRADACUNHA`
- **GitHub:** `https://github.com/barbosacalado-bit/OLIVEIRADACUNHA.git` (branch `main`)
  - **Último commit publicado:** `3148a6c` (`style: aplica transicoes minimalistas editoriais entre secoes sem ornamentos`)
  - **Nota técnica neste Windows:** para `git push` e `git fetch` funcionarem sem erro de Schannel (`revocation status is unknown`), usar:
    ```powershell
    git -c http.sslBackend=openssl push origin main
    ```
- **Firebase Hosting:** projeto `oliveiradacunha-adv`
  - **URL no ar:** https://oliveiradacunha-adv.web.app
  - **Deploy:** `firebase deploy --only hosting`

---

## 2. Regra de Fluxo de Trabalho (Combinado com o Usuário)

1. **Economia de créditos e agilidade:** sempre trabalhar, testar e validar **primeiro na pasta local** (`index.html`, `assets/css/style.css`, `assets/js/main.js`).
2. **Só subir para GitHub e Firebase ao final**, quando o usuário aprovar e pedir explicitamente para publicar.
3. **Cache-busting obrigatório:** sempre incrementar o parâmetro `?v=` no link do CSS em `index.html` (atualmente `assets/css/style.css?v=20261230-3`) antes do deploy, pois o `firebase.json` aplica `Cache-Control: max-age=31536000` em assets estáticos.
4. **Alinhamento antes de grandes mudanças:** quando o usuário pedir *"repita para vermos nossa sintonia"* ou *"não faça nada ainda"*, apenas explicar/propor a solução e aguardar aprovação antes de editar.

---

## 3. Estado Atual do Site (Composição Visual)

- **Status do conteúdo:** os textos, contatos, OAB, artigos e cards do Instagram ainda são **fictícios/composição**; os textos e dados definitivos serão enviados pela advogada.
- **Paleta oficial:**
  - Bordô: `#591115` (`--color-bordeaux`), `#3A0B0E` (`--color-bordeaux-dark`), `#240507` (`--color-bordeaux-deep`)
  - Ouro: `#B19154` (`--color-gold`), `#C9A96E` (`--color-gold-light`), `#8E7036` (`--color-gold-dark`)
  - Champanhe: `#D9C59D`, `#EFE6D4`, `#F8F4EC`
  - Fontes: `Cinzel` (títulos) e `Montserrat` (corpo e UI)
- **Seções principais já ajustadas e aprovadas na composição:**
  - **Header:** barra clara fixa com menu em pílula (`Início`, `Sobre`, `Áreas de Atuação`, `Como Funciona`, `Redes Sociais`, `Artigos`) e botão dourado `Agendar Atendimento`.
  - **Hero (`#inicio`):** biblioteca escura com brasão centralizado (`assets/images/logo-hero-transparent.png`), título e 4 cards sobrepostos logo abaixo (`#areas`).
  - **Sobre (`#sobre` / `.impact-section`):**
    - Retrato em `assets/images/sobre-advogada-bordo.png` (blazer bordô fechado + blusa champanhe/off-white + colar dourado, ângulo ~45° para a esquerda, fundo removido, sombra bordô na silhueta, degradê suave nos últimos `22%` da base e posicionado próximo à manchete).
    - Fundo da faixa alinhado nos tons `#D8C6B0` -> `#CDB79F` -> `#C1AB93`.
    - Barra flutuante inferior (`.impact-floating-card`) em tom dourado suave (`25%` de opacidade sobre `#FAF8F5`).
  - **Divisórias entre seções:** estilo **Minimalismo Editorial** — todas as ondas SVG antigas (`.section-interlace-divider`) foram ocultadas (`display: none`), substituídas por transições limpas de superfície com `box-shadow: inset` sutil.
  - **Como Funciona (`#como-funciona`), Contato (`#contato`), Pilares & Instagram (`#credibilidade`):** ativos na página.
  - **Artigos (`#artigos`):** cards reformulados com cabeçalho em linha única, selo circular de `34px` e filete superior de `3px` em ouro (muda para bordô no hover).
  - **Rodapé e WhatsApp flutuante:** ativos no final da página.

---

## 4. Dica Técnica Registrada para Imagens com `image-generator`

Sempre que for preciso gerar um retrato de pessoa real com nova roupa/cenário sem cortar mangas ou deformar o rosto:
1. **Etapa 1:** Gerar primeiro a cena/traje completo (ex.: blazer italiano + blusa) com **enquadramento aberto**, ombros/mangas inteiros dentro do quadro e **já no ângulo exato da foto original** (ex.: ~45° para a esquerda).
2. **Etapa 2:** Inserir a pessoa **do pescoço para cima** usando a foto original como referência direta, preservando ângulo do rosto, olhar e traços.
3. **Observação:** Em edições via PowerShell (`.NET System.Drawing` — Python/Pillow não está instalado neste Windows), usar remoção de fundo limpo em PNG e inspecionar visualmente com `read_file` após gerar.

---

## 5. Próximas Frentes Pendentes

1. **Textos e dados reais:** substituir conteúdos fictícios assim que a advogada enviar (OAB, telefone/WhatsApp real, e-mail, links do Instagram e textos dos artigos).
2. **Sistema Administrativo (`/admin.html`) + Push por E-mail + WhatsApp:**
   - Arquitetura base documentada em `docs/ARQUITETURA_ADMIN_PUSH.md` (recepção de e-mails de push processual via Cloudflare Email Routing/Worker -> Cloud Firestore `processos` e `andamentos` -> Firebase Auth + `firestore.rules` -> painel `/admin.html`).
   - **Pendente de detalhamento pelo usuário:** regras e fluxo específico da **integração com WhatsApp** ligada a esse sistema (ele avisou que vai explicar os detalhes no próximo chat).
   - **Importante ao criar regras do Firestore:** delegar `firestore.rules` ao subagente obrigatório `firestore-rules-author`.
