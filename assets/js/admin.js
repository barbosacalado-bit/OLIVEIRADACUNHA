(function () {
  "use strict";

  const cfg = window.ADMIN_CONFIG;

  const SAMPLE_MOVEMENTS = [
    {
      id: "mov-101",
      cnj: "5004128-33.2025.4.03.6183",
      client: "Sr. Antônio Carlos Ferreira",
      origin: "ABASP",
      court: "TRF-3 • JEF São Paulo",
      receivedAt: "2026-12-31T09:18:00",
      subject: "Intimação para manifestação sobre laudo médico pericial",
      body: "Juntado laudo médico pericial elaborado pelo perito judicial Dr. Ricardo Mendes. Ficam as partes intimadas para manifestação no prazo legal, bem como para eventual apresentação de quesitos complementares.",
      seen: false,
      important: true,
      note: "Conferir se o perito respondeu aos quesitos sobre incapacidade permanente."
    },
    {
      id: "mov-102",
      cnj: "0019842-11.2024.8.26.0100",
      client: "Dona Maria Aparecida Souza",
      origin: "ABASP",
      court: "TJSP • 4ª Vara Cível",
      receivedAt: "2026-12-31T08:42:00",
      subject: "Despacho — Conclusos para sentença",
      body: "Certifico que os autos foram remetidos conclusos ao MM. Juiz de Direito para prolação de sentença, após decurso de prazo sem impugnação da parte contrária.",
      seen: false,
      important: false,
      note: ""
    },
    {
      id: "mov-103",
      cnj: "1008715-64.2025.4.01.3400",
      client: "José Roberto Almeida",
      origin: "Particular",
      court: "INSS • Meu INSS / Push",
      receivedAt: "2026-12-30T17:15:00",
      subject: "Exigência cumprida — Em análise pela CEAB",
      body: "O requerimento administrativo de Aposentadoria por Tempo de Contribuição (NB 42/198.442.110-3) teve os documentos de exigência recebidos e encontra-se em fila de análise conclusiva.",
      seen: true,
      important: true,
      note: "Cliente já entregou o PPP retificado da empresa."
    },
    {
      id: "mov-104",
      cnj: "5004128-33.2025.4.03.6183",
      client: "Sr. Antônio Carlos Ferreira",
      origin: "ABASP",
      court: "TRF-3 • JEF São Paulo",
      receivedAt: "2026-12-22T14:05:00",
      subject: "Juntada de termo de comparecimento à perícia",
      body: "Juntado aos autos o comprovante de comparecimento da parte autora ao exame médico pericial agendado.",
      seen: true,
      important: false,
      note: ""
    },
    {
      id: "mov-105",
      cnj: "1023490-09.2025.8.26.0053",
      client: "Helena Costa Vasconcelos",
      origin: "Particular",
      court: "TJSP • Fazenda Pública",
      receivedAt: "2026-12-29T11:30:00",
      subject: "Publicação no DJe — Expedido ofício requisitório",
      body: "Disponibilizado no Diário da Justiça Eletrônico despacho determinando a expedição de ofício requisitório (RPV) após conferência dos cálculos apresentados.",
      seen: true,
      important: false,
      note: ""
    }
  ];

  // Estado da aplicação
  let movements = [];
  let selectedId = null;
  let activeFilter = "all"; // all | unread | important | ABASP | Particular
  let searchQuery = "";
  let pendingDeleteId = null;

  // Elementos DOM
  const el = {
    pinGate: document.getElementById("pinGate"),
    pinForm: document.getElementById("pinForm"),
    pinInput: document.getElementById("pinInput"),
    pinToggle: document.getElementById("pinToggle"),
    pinError: document.getElementById("pinError"),
    adminApp: document.getElementById("adminApp"),
    brandName: document.getElementById("brandName"),
    brandSubtitle: document.getElementById("brandSubtitle"),
    brandSymbol: document.getElementById("brandSymbol"),
    pinBrandTitle: document.getElementById("pinBrandTitle"),
    pinBrandSymbol: document.getElementById("pinBrandSymbol"),
    backToSiteBtn: document.getElementById("backToSiteBtn"),
    pinBackLink: document.getElementById("pinBackLink"),
    lockBtn: document.getElementById("lockBtn"),
    newRecordBtn: document.getElementById("newRecordBtn"),
    kpiGrid: document.getElementById("kpiGrid"),
    kpiAll: document.getElementById("kpiAll"),
    kpiUnread: document.getElementById("kpiUnread"),
    kpiImportant: document.getElementById("kpiImportant"),
    kpiAbasp: document.getElementById("kpiAbasp"),
    searchInput: document.getElementById("searchInput"),
    filterPills: document.getElementById("filterPills"),
    listCount: document.getElementById("listCount"),
    movementsList: document.getElementById("movementsList"),
    readerPanel: document.getElementById("readerPanel"),
    newModal: document.getElementById("newModal"),
    newForm: document.getElementById("newForm"),
    cancelNewBtn: document.getElementById("cancelNewBtn"),
    deleteModal: document.getElementById("deleteModal"),
    cancelDeleteBtn: document.getElementById("cancelDeleteBtn"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn")
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateBR(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) +
      " • " +
      d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }

  function loadMovements() {
    try {
      const raw = localStorage.getItem(cfg.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          movements = parsed;
          return;
        }
      }
    } catch (_) {
      // Fallback para dados iniciais
    }
    movements = Array.isArray(window.REAL_PREVIEW_MOVEMENTS) && window.REAL_PREVIEW_MOVEMENTS.length > 0
      ? window.REAL_PREVIEW_MOVEMENTS.slice()
      : SAMPLE_MOVEMENTS.slice();
    saveMovements();
  }

  function saveMovements() {
    try {
      localStorage.setItem(cfg.storageKey, JSON.stringify(movements));
    } catch (_) {
      // Ignora erro de quota
    }
  }

  function applyWhiteLabelConfig() {
    document.title = "Área Restrita — " + cfg.brand.name;
    el.brandName.textContent = cfg.brand.name;
    el.brandSubtitle.textContent = cfg.brand.subtitle;
    el.brandSymbol.src = cfg.brand.symbolUrl;
    el.pinBrandTitle.textContent = cfg.brand.name;
    el.pinBrandSymbol.src = cfg.brand.symbolUrl;
    el.backToSiteBtn.href = cfg.brand.siteUrl;
    el.pinBackLink.href = cfg.brand.siteUrl;
  }

  function unlockApp() {
    sessionStorage.setItem(cfg.auth.sessionKey, "1");
    el.pinGate.classList.add("hidden");
    el.adminApp.classList.remove("hidden");
    loadMovements();
    if (!selectedId && movements.length > 0) {
      selectedId = movements[0].id;
    }
    renderAll();
  }

  function lockApp() {
    sessionStorage.removeItem(cfg.auth.sessionKey);
    el.pinInput.value = "";
    el.pinError.classList.add("hidden");
    el.adminApp.classList.add("hidden");
    el.pinGate.classList.remove("hidden");
    el.pinInput.focus();
  }

  function getFilteredMovements() {
    const q = searchQuery.trim().toLowerCase();
    return movements
      .slice()
      .sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt))
      .filter((m) => {
        if (activeFilter === "unread" && m.seen) return false;
        if (activeFilter === "important" && !m.important) return false;
        if (activeFilter === "ABASP" && m.origin !== "ABASP") return false;
        if (activeFilter === "Particular" && m.origin !== "Particular") return false;
        if (!q) return true;
        return (
          (m.cnj || "").toLowerCase().includes(q) ||
          (m.client || "").toLowerCase().includes(q) ||
          (m.court || "").toLowerCase().includes(q) ||
          (m.subject || "").toLowerCase().includes(q) ||
          (m.body || "").toLowerCase().includes(q) ||
          (m.note || "").toLowerCase().includes(q)
        );
      });
  }

  function renderKpisAndFilters() {
    const total = movements.length;
    const unread = movements.filter((m) => !m.seen).length;
    const important = movements.filter((m) => m.important).length;
    const abasp = movements.filter((m) => m.origin === "ABASP").length;

    el.kpiAll.textContent = total;
    el.kpiUnread.textContent = unread;
    el.kpiImportant.textContent = important;
    el.kpiAbasp.textContent = abasp;

    el.kpiGrid.querySelectorAll(".kpi-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.filter === activeFilter);
    });
    el.filterPills.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.filter === activeFilter);
    });
  }

  function renderList() {
    const items = getFilteredMovements();
    el.listCount.textContent = items.length + (items.length === 1 ? " andamento" : " andamentos");

    if (items.length === 0) {
      el.movementsList.innerHTML =
        '<div style="padding: 36px 20px; text-align: center; color: #6E5E59; font-size: 0.85rem;">Nenhum andamento encontrado para este filtro.</div>';
      return;
    }

    el.movementsList.innerHTML = items.map((m) => {
      const originClass = m.origin === "ABASP" ? "badge-origin-abasp" : "badge-origin-particular";
      const isSelected = m.id === selectedId;
      return `
        <div class="movement-item ${!m.seen ? "unread" : ""} ${isSelected ? "selected" : ""}" data-id="${escapeHtml(m.id)}">
          <div class="movement-top">
            <div class="movement-badges">
              ${!m.seen ? '<span class="unread-dot" title="Não visto"></span>' : ""}
              <span class="badge-tag ${originClass}">${escapeHtml(m.origin)}</span>
              <span class="badge-tag badge-court">${escapeHtml(m.court)}</span>
            </div>
            <span class="movement-date">${escapeHtml(formatDateBR(m.receivedAt))}</span>
          </div>
          <div class="movement-client">
            <span>${escapeHtml(m.client || "Cliente a identificar")}</span>
            <div class="movement-meta-icons">
              ${m.note ? '<span class="note-indicator" title="Possui mensagem/anotação">✎ Nota</span>' : ""}
              <button type="button" class="star-btn-mini ${m.important ? "is-important" : ""}" data-star-id="${escapeHtml(m.id)}" title="Marcar como importante" aria-label="Marcar como importante">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="${m.important ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
              </button>
            </div>
          </div>
          <div class="movement-cnj">CNJ: ${escapeHtml(m.cnj)}</div>
          <div class="movement-subject">${escapeHtml(m.subject)}</div>
        </div>
      `;
    }).join("");
  }

  function renderReader() {
    const item = movements.find((m) => m.id === selectedId);
    if (!item) {
      el.readerPanel.innerHTML = `
        <div class="reader-empty">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#B19154" stroke-width="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
          </svg>
          <strong>Selecione um andamento na lista à esquerda</strong>
          <span>Aqui você pode marcar como visto, destacar como importante, incluir uma mensagem ou excluir.</span>
        </div>
      `;
      return;
    }

    const related = movements
      .filter((m) => m.cnj === item.cnj && m.id !== item.id)
      .sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt));

    el.readerPanel.innerHTML = `
      <div class="reader-header">
        <div>
          <div class="reader-client-row">
            <input type="text" id="readerClientInput" class="reader-client-input" value="${escapeHtml(item.client)}" placeholder="Nome do cliente / identificação">
            <select id="readerOriginSelect" class="reader-origin-select" aria-label="Origem do processo">
              ${cfg.origins.map((orig) => `<option value="${escapeHtml(orig)}" ${item.origin === orig ? "selected" : ""}>${escapeHtml(orig)}</option>`).join("")}
            </select>
          </div>
          <div class="reader-submeta">
            <span><strong>CNJ:</strong> ${escapeHtml(item.cnj)}</span>
            <button type="button" id="copyCnjBtn" class="btn-copy-cnj">Copiar CNJ</button>
            <span>${escapeHtml(item.court)}</span>
            <span>${escapeHtml(formatDateBR(item.receivedAt))}</span>
          </div>
        </div>

        <div class="reader-actions">
          <button type="button" id="toggleSeenBtn" class="action-btn ${item.seen ? "is-seen" : ""}">
            ${item.seen ? "✓ Visto" : "Marcar como Visto"}
          </button>
          <button type="button" id="toggleImportantBtn" class="action-btn ${item.important ? "is-important" : ""}">
            ${item.important ? "★ Importante" : "☆ Importante"}
          </button>
          <button type="button" id="deleteBtn" class="action-btn is-danger">
            Excluir
          </button>
        </div>
      </div>

      <div class="push-box">
        <div class="push-box-label">Movimentação Recebida (Push)</div>
        <div class="push-subject">${escapeHtml(item.subject)}</div>
        <div class="push-body">${escapeHtml(item.body)}</div>
      </div>

      <div class="note-box">
        <div class="note-box-header">
          <span class="note-box-title">Mensagem / Anotação da Advogada</span>
          <span id="noteSavedBadge" class="note-saved-badge hidden">✓ Mensagem salva</span>
        </div>
        <textarea id="noteTextarea" class="note-textarea" placeholder="Escreva aqui uma mensagem, orientação ou observação sobre este andamento...">${escapeHtml(item.note || "")}</textarea>
        <div class="note-footer">
          <span style="font-size: 0.74rem; color: #6E5E59;">Fica vinculada a este andamento no painel.</span>
          <button type="button" id="saveNoteBtn" class="btn-save-note">Salvar Mensagem</button>
        </div>
      </div>

      ${related.length > 0 ? `
        <div>
          <div class="history-box-title">Outros andamentos deste mesmo processo (${related.length})</div>
          <div class="history-list">
            ${related.map((r) => `
              <div class="history-item" data-jump-id="${escapeHtml(r.id)}">
                <span>${escapeHtml(r.subject)}</span>
                <span style="font-size: 0.74rem; color: #6E5E59; white-space: nowrap;">${escapeHtml(formatDateBR(r.receivedAt))}</span>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}
    `;

    // Listeners do leitor
    document.getElementById("readerClientInput").addEventListener("change", (e) => {
      const newName = e.target.value.trim() || "Cliente a identificar";
      movements.forEach((m) => {
        if (m.cnj === item.cnj) m.client = newName;
      });
      saveMovements();
      renderList();
    });

    document.getElementById("readerOriginSelect").addEventListener("change", (e) => {
      const newOrigin = e.target.value;
      movements.forEach((m) => {
        if (m.cnj === item.cnj) m.origin = newOrigin;
      });
      saveMovements();
      renderKpisAndFilters();
      renderList();
    });

    document.getElementById("copyCnjBtn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(item.cnj).catch(() => {});
      }
      btn.textContent = "Copiado!";
      setTimeout(() => { btn.textContent = "Copiar CNJ"; }, 1500);
    });

    document.getElementById("toggleSeenBtn").addEventListener("click", () => {
      item.seen = !item.seen;
      saveMovements();
      renderAll();
    });

    document.getElementById("toggleImportantBtn").addEventListener("click", () => {
      item.important = !item.important;
      saveMovements();
      renderAll();
    });

    document.getElementById("deleteBtn").addEventListener("click", () => {
      pendingDeleteId = item.id;
      el.deleteModal.classList.remove("hidden");
    });

    document.getElementById("saveNoteBtn").addEventListener("click", () => {
      item.note = document.getElementById("noteTextarea").value.trim();
      saveMovements();
      renderList();
      const badge = document.getElementById("noteSavedBadge");
      badge.classList.remove("hidden");
      setTimeout(() => badge.classList.add("hidden"), 2200);
    });

    el.readerPanel.querySelectorAll("[data-jump-id]").forEach((row) => {
      row.addEventListener("click", () => {
        selectedId = row.dataset.jumpId;
        renderAll();
      });
    });
  }

  function renderAll() {
    renderKpisAndFilters();
    renderList();
    renderReader();
  }

  // Eventos globais
  el.pinToggle.addEventListener("click", () => {
    const isPassword = el.pinInput.type === "password";
    el.pinInput.type = isPassword ? "text" : "password";
  });

  el.pinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (el.pinInput.value === cfg.auth.pin) {
      el.pinError.classList.add("hidden");
      unlockApp();
    } else {
      el.pinError.classList.remove("hidden");
      el.pinInput.select();
    }
  });

  el.lockBtn.addEventListener("click", lockApp);

  el.kpiGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".kpi-card");
    if (!card) return;
    activeFilter = card.dataset.filter;
    renderAll();
  });

  el.filterPills.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    activeFilter = pill.dataset.filter;
    renderAll();
  });

  el.searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderList();
  });

  el.movementsList.addEventListener("click", (e) => {
    const starBtn = e.target.closest("[data-star-id]");
    if (starBtn) {
      e.stopPropagation();
      const target = movements.find((m) => m.id === starBtn.dataset.starId);
      if (target) {
        target.important = !target.important;
        saveMovements();
        renderAll();
      }
      return;
    }

    const row = e.target.closest(".movement-item");
    if (!row) return;
    selectedId = row.dataset.id;
    renderAll();
  });

  // Modal Novo Registro
  el.newRecordBtn.addEventListener("click", () => {
    el.newForm.reset();
    el.newModal.classList.remove("hidden");
  });

  el.cancelNewBtn.addEventListener("click", () => {
    el.newModal.classList.add("hidden");
  });

  el.newForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newMov = {
      id: "mov-" + Date.now(),
      cnj: document.getElementById("newCnj").value.trim(),
      client: document.getElementById("newClient").value.trim() || "Cliente a identificar",
      origin: document.getElementById("newOrigin").value,
      court: document.getElementById("newCourt").value.trim() || "Manual",
      receivedAt: new Date().toISOString(),
      subject: document.getElementById("newSubject").value.trim(),
      body: document.getElementById("newBody").value.trim(),
      seen: false,
      important: document.getElementById("newImportant").checked,
      note: ""
    };
    movements.unshift(newMov);
    selectedId = newMov.id;
    activeFilter = "all";
    saveMovements();
    el.newModal.classList.add("hidden");
    renderAll();
  });

  // Modal Excluir
  el.cancelDeleteBtn.addEventListener("click", () => {
    pendingDeleteId = null;
    el.deleteModal.classList.add("hidden");
  });

  el.confirmDeleteBtn.addEventListener("click", () => {
    if (pendingDeleteId) {
      movements = movements.filter((m) => m.id !== pendingDeleteId);
      if (selectedId === pendingDeleteId) {
        selectedId = movements.length > 0 ? movements[0].id : null;
      }
      saveMovements();
    }
    pendingDeleteId = null;
    el.deleteModal.classList.add("hidden");
    renderAll();
  });

  // Inicialização
  applyWhiteLabelConfig();
  if (sessionStorage.getItem(cfg.auth.sessionKey) === "1") {
    unlockApp();
  }
})();
