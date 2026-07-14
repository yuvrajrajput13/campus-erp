/* ==========================================================================
   CAMPUS ERP — Shared application logic
   Sidebar, theme, toasts, modals, dropdowns, generic table engine, session.
   ========================================================================== */

/* ---------------------------------------------------------------------- */
/* Session (simulated — no backend/auth server)                           */
/* ---------------------------------------------------------------------- */
const Session = {
  get() {
    return JSON.parse(localStorage.getItem("erp_session") || "null");
  },
  set(user) {
    localStorage.setItem("erp_session", JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem("erp_session");
  },
  requireAuth() {
    const s = this.get();
    if (!s) {
      window.location.href = "index.html";
      return null;
    }
    return s;
  },
};

/* ---------------------------------------------------------------------- */
/* Theme (light / dark)                                                    */
/* ---------------------------------------------------------------------- */
const Theme = {
  init() {
    const saved = localStorage.getItem("erp_theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    this.reflectToggle(saved);
  },
  toggle() {
    const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", cur);
    localStorage.setItem("erp_theme", cur);
    this.reflectToggle(cur);
  },
  reflectToggle(mode) {
    document.querySelectorAll("[data-theme-toggle] i").forEach((i) => {
      i.className = mode === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    });
  },
};
Theme.init();

/* ---------------------------------------------------------------------- */
/* Loader overlay (simulated async / page transitions)                     */
/* ---------------------------------------------------------------------- */
function hideLoader() {
  const l = document.getElementById("pageLoader");
  if (l) setTimeout(() => l.classList.add("hidden"), 320);
}
window.addEventListener("DOMContentLoaded", hideLoader);

/* ---------------------------------------------------------------------- */
/* Sidebar / layout                                                        */
/* ---------------------------------------------------------------------- */
function initLayout() {
  const shell = document.querySelector(".app-shell");
  if (!shell) return;

  document.getElementById("collapseBtn")?.addEventListener("click", () => {
    shell.classList.toggle("collapsed");
  });
  document.getElementById("mobileMenuBtn")?.addEventListener("click", () => {
    shell.classList.toggle("mobile-open");
  });
  document.querySelector(".sidebar-scrim")?.addEventListener("click", () => {
    shell.classList.remove("mobile-open");
  });

  // Highlight active nav link based on current file
  const page = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach((link) => {
    if (link.getAttribute("href") === page) link.classList.add("active");
  });

  // Populate user chip from session
  const session = Session.get();
  if (session) {
    document.querySelectorAll("[data-user-name]").forEach((el) => (el.textContent = session.name));
    document.querySelectorAll("[data-user-role]").forEach((el) => (el.textContent = session.role));
    document.querySelectorAll("[data-user-initials]").forEach((el) => (el.textContent = initials(session.name)));
  }

  document.getElementById("logoutBtn")?.addEventListener("click", (e) => {
    e.preventDefault();
    Session.clear();
    window.location.href = "index.html";
  });

  // Dropdowns (profile menu / notification panel)
  document.querySelectorAll("[data-dropdown-trigger]").forEach((trigger) => {
    const panelId = trigger.getAttribute("data-dropdown-trigger");
    const panel = document.getElementById(panelId);
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      document.querySelectorAll(".dropdown-panel.open").forEach((p) => {
        if (p !== panel) p.classList.remove("open");
      });
      panel.classList.toggle("open");
    });
  });
  document.addEventListener("click", (e) => {
    document.querySelectorAll(".dropdown-panel.open").forEach((p) => {
      if (!p.contains(e.target)) p.classList.remove("open");
    });
  });
}

function initials(name) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

/* ---------------------------------------------------------------------- */
/* Toasts                                                                   */
/* ---------------------------------------------------------------------- */
function ensureToastStack() {
  let stack = document.querySelector(".toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "toast-stack";
    document.body.appendChild(stack);
  }
  return stack;
}
function showToast(title, message = "", type = "info") {
  const stack = ensureToastStack();
  const icon = { success: "fa-circle-check", error: "fa-circle-exclamation", info: "fa-circle-info" }[type] || "fa-circle-info";
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icon}"></i><div><strong>${title}</strong>${message ? `<p>${message}</p>` : ""}</div>`;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.style.transition = "opacity .25s, transform .25s";
    toast.style.opacity = "0";
    toast.style.transform = "translateX(30px)";
    setTimeout(() => toast.remove(), 260);
  }, 3600);
}

/* ---------------------------------------------------------------------- */
/* Modals                                                                    */
/* ---------------------------------------------------------------------- */
function openModal(id) {
  document.getElementById(id)?.classList.add("open");
}
function closeModal(id) {
  document.getElementById(id)?.classList.remove("open");
}
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-overlay")) e.target.classList.remove("open");
  if (e.target.closest("[data-close-modal]")) {
    const overlay = e.target.closest(".modal-overlay");
    if (overlay) overlay.classList.remove("open");
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.querySelectorAll(".modal-overlay.open").forEach((m) => m.classList.remove("open"));
});

/* ---------------------------------------------------------------------- */
/* Generic Table Engine: search + filter + sort + pagination                */
/* ---------------------------------------------------------------------- */
class DataTable {
  /**
   * @param {Object} opts
   * opts.data: array of row objects
   * opts.columns: [{key,label,sortable,render(row)}]
   * opts.container: element to render <table> into
   * opts.pageSize
   * opts.searchKeys: array of keys to match against search input
   * opts.filters: {key: currentValue} optional external filter state
   * opts.emptyState: {icon,title,message}
   */
  constructor(opts) {
    this.allData = opts.data;
    this.columns = opts.columns;
    this.container = opts.container;
    this.pageSize = opts.pageSize || 8;
    this.searchKeys = opts.searchKeys || [];
    this.emptyState = opts.emptyState || { icon: "fa-inbox", title: "No records found", message: "Try adjusting your search or filters." };
    this.state = { search: "", sortKey: null, sortDir: 1, page: 1, filters: {} };
    this.render();
  }

  setData(data) {
    this.allData = data;
    this.state.page = 1;
    this.render();
  }

  setSearch(term) {
    this.state.search = term.toLowerCase();
    this.state.page = 1;
    this.render();
  }

  setFilter(key, value) {
    this.state.filters[key] = value;
    this.state.page = 1;
    this.render();
  }

  sortBy(key) {
    if (this.state.sortKey === key) {
      this.state.sortDir *= -1;
    } else {
      this.state.sortKey = key;
      this.state.sortDir = 1;
    }
    this.render();
  }

  goToPage(p) {
    this.state.page = p;
    this.render();
  }

  getFiltered() {
    let rows = [...this.allData];
    const { search, filters, sortKey, sortDir } = this.state;

    if (search) {
      rows = rows.filter((row) =>
        this.searchKeys.some((k) => String(row[k] ?? "").toLowerCase().includes(search))
      );
    }
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== "all") rows = rows.filter((row) => String(row[key]) === String(value));
    });
    if (sortKey) {
      rows.sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        if (typeof av === "number" && typeof bv === "number") return (av - bv) * sortDir;
        return String(av).localeCompare(String(bv)) * sortDir;
      });
    }
    return rows;
  }

  render() {
    const rows = this.getFiltered();
    const totalPages = Math.max(1, Math.ceil(rows.length / this.pageSize));
    if (this.state.page > totalPages) this.state.page = totalPages;
    const start = (this.state.page - 1) * this.pageSize;
    const pageRows = rows.slice(start, start + this.pageSize);

    if (rows.length === 0) {
      this.container.innerHTML = `
        <div class="empty-state">
          <div class="icon"><i class="fa-solid ${this.emptyState.icon}"></i></div>
          <h4>${this.emptyState.title}</h4>
          <p>${this.emptyState.message}</p>
        </div>`;
      return;
    }

    const thead = `<thead><tr>${this.columns
      .map((c) => {
        const sortIcon =
          this.state.sortKey === c.key
            ? `<i class="fa-solid fa-arrow-${this.state.sortDir === 1 ? "up" : "down"}"></i>`
            : c.sortable
            ? `<i class="fa-solid fa-sort"></i>`
            : "";
        return `<th data-col="${c.key}" ${c.sortable ? 'class="sortable"' : ""}>${c.label}${sortIcon}</th>`;
      })
      .join("")}</tr></thead>`;

    const tbody = `<tbody>${pageRows
      .map((row) => `<tr>${this.columns.map((c) => `<td>${c.render ? c.render(row) : row[c.key] ?? ""}</td>`).join("")}</tr>`)
      .join("")}</tbody>`;

    this.container.innerHTML = `<table>${thead}${tbody}</table>`;

    this.container.querySelectorAll("th[data-col]").forEach((th) => {
      const col = this.columns.find((c) => c.key === th.dataset.col);
      if (col?.sortable) th.addEventListener("click", () => this.sortBy(col.key));
    });

    if (this.footer) {
      this.footer.innerHTML = `
        <span class="count">Showing ${rows.length ? start + 1 : 0}–${Math.min(start + this.pageSize, rows.length)} of ${rows.length}</span>
        <div class="pagination">
          <button ${this.state.page === 1 ? "disabled" : ""} data-page="prev"><i class="fa-solid fa-chevron-left"></i></button>
          ${Array.from({ length: totalPages }, (_, i) => i + 1)
            .slice(Math.max(0, this.state.page - 3), this.state.page + 2)
            .map((p) => `<button data-page="${p}" class="${p === this.state.page ? "active" : ""}">${p}</button>`)
            .join("")}
          <button ${this.state.page === totalPages ? "disabled" : ""} data-page="next"><i class="fa-solid fa-chevron-right"></i></button>
        </div>`;
      this.footer.querySelectorAll("[data-page]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = btn.dataset.page;
          if (p === "prev") this.goToPage(this.state.page - 1);
          else if (p === "next") this.goToPage(this.state.page + 1);
          else this.goToPage(Number(p));
        });
      });
    }
  }
}

/* ---------------------------------------------------------------------- */
/* Form validation helper                                                    */
/* ---------------------------------------------------------------------- */
function validateField(input, rules = {}) {
  const field = input.closest(".field");
  const errEl = field?.querySelector(".err");
  let message = "";

  if (rules.required && !input.value.trim()) message = "This field is required.";
  else if (rules.email && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) message = "Enter a valid email address.";
  else if (rules.minLength && input.value.length < rules.minLength) message = `Must be at least ${rules.minLength} characters.`;
  else if (rules.pattern && input.value && !rules.pattern.test(input.value)) message = rules.patternMessage || "Invalid format.";

  if (message) {
    field?.classList.add("invalid");
    if (errEl) errEl.textContent = message;
    return false;
  } else {
    field?.classList.remove("invalid");
    return true;
  }
}

/* ---------------------------------------------------------------------- */
/* Init on load                                                              */
/* ---------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", initLayout);
