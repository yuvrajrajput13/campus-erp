/* ==========================================================================
   CAMPUS ERP — Calendar Widget + Custom Date Picker
   Two reusable, dependency-free components sharing one month-grid renderer.
   ========================================================================== */

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY_NAMES = ["Su","Mo","Tu","We","Th","Fr","Sa"];

function pad2(n) { return String(n).padStart(2, "0"); }
function toISODate(y, m, d) { return `${y}-${pad2(m + 1)}-${pad2(d)}`; }
function sameDate(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1);
  const startOffset = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const cells = [];
  for (let i = startOffset - 1; i >= 0; i--) cells.push({ day: daysInPrevMonth - i, current: false, iso: null });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, current: true, iso: toISODate(year, month, d) });
  while (cells.length % 7 !== 0 || cells.length < 42) {
    const d = cells.length - (startOffset + daysInMonth) + 1;
    cells.push({ day: d, current: false, iso: null });
    if (cells.length >= 42) break;
  }
  return cells;
}

/* ---------------------------------------------------------------------- */
/* CalendarWidget — dashboard month view with event dots                    */
/* ---------------------------------------------------------------------- */
class CalendarWidget {
  /**
   * @param {HTMLElement} container
   * @param {Object} opts
   *   opts.events: [{date:"YYYY-MM-DD", title, type}]  type: "exam"|"event"|"fee"|"assignment"|"general"
   *   opts.onSelect(iso): optional callback when a date is clicked
   */
  constructor(container, opts = {}) {
    this.container = container;
    this.events = opts.events || [];
    this.onSelect = opts.onSelect || null;
    const today = new Date();
    this.view = { year: today.getFullYear(), month: today.getMonth() };
    this.selected = null;
    this.render();
  }

  eventsOn(iso) {
    return this.events.filter((e) => e.date === iso);
  }

  changeMonth(delta) {
    let m = this.view.month + delta, y = this.view.year;
    if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
    this.view = { year: y, month: m };
    this.render();
  }

  render() {
    const { year, month } = this.view;
    const cells = buildMonthGrid(year, month);
    const today = new Date();
    const upcoming = this.events
      .filter((e) => new Date(e.date) >= new Date(today.toDateString()))
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 4);

    this.container.innerHTML = `
      <div class="cal-widget">
        <div class="cal-head">
          <button type="button" class="cal-nav" data-cal-nav="-1"><i class="fa-solid fa-chevron-left"></i></button>
          <strong>${MONTH_NAMES[month]} ${year}</strong>
          <button type="button" class="cal-nav" data-cal-nav="1"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
        <div class="cal-grid cal-dow">${DAY_NAMES.map((d) => `<span>${d}</span>`).join("")}</div>
        <div class="cal-grid cal-days">
          ${cells.map((c) => {
            if (!c.current) return `<span class="cal-day muted">${c.day}</span>`;
            const evs = this.eventsOn(c.iso);
            const isToday = sameDate(new Date(c.iso), today);
            const isSelected = this.selected === c.iso;
            return `<button type="button" class="cal-day ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}" data-cal-day="${c.iso}">
              ${c.day}${evs.length ? `<span class="cal-dots">${evs.slice(0, 3).map((e) => `<i class="dot ${e.type || "general"}"></i>`).join("")}</span>` : ""}
            </button>`;
          }).join("")}
        </div>
        <div class="cal-upcoming">
          ${upcoming.length === 0
            ? `<p class="cal-empty">No upcoming dates this month.</p>`
            : upcoming.map((e) => `
              <div class="cal-upcoming-item">
                <span class="dot ${e.type || "general"}"></span>
                <div><strong>${e.title}</strong><span>${new Date(e.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span></div>
              </div>`).join("")}
        </div>
      </div>`;

    this.container.querySelectorAll("[data-cal-nav]").forEach((btn) => {
      btn.addEventListener("click", () => this.changeMonth(Number(btn.dataset.calNav)));
    });
    this.container.querySelectorAll("[data-cal-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.selected = btn.dataset.calDay;
        this.render();
        if (this.onSelect) this.onSelect(this.selected);
      });
    });
  }
}

/* ---------------------------------------------------------------------- */
/* DatePicker — custom popover date input (replaces native <input type=date>) */
/* ---------------------------------------------------------------------- */
class DatePicker {
  /**
   * @param {HTMLInputElement} input — a text input to attach the picker to
   * @param {Object} opts
   *   opts.value: "YYYY-MM-DD" initial value
   *   opts.minDate / opts.maxDate: "YYYY-MM-DD" bounds
   *   opts.onChange(iso): callback on date selection
   */
  constructor(input, opts = {}) {
    this.input = input;
    this.onChange = opts.onChange || null;
    this.min = opts.minDate ? new Date(opts.minDate) : null;
    this.max = opts.maxDate ? new Date(opts.maxDate) : null;

    this.value = opts.value || input.value || null;
    const base = this.value ? new Date(this.value) : new Date();
    this.view = { year: base.getFullYear(), month: base.getMonth() };

    input.setAttribute("readonly", "readonly");
    input.classList.add("dp-input");
    if (this.value) input.value = this.formatDisplay(this.value);

    this.panel = document.createElement("div");
    this.panel.className = "dp-panel";
    document.body.appendChild(this.panel);

    input.addEventListener("click", (e) => { e.stopPropagation(); this.open(); });
    document.addEventListener("click", (e) => {
      if (!this.panel.contains(e.target) && e.target !== input) this.close();
    });
    window.addEventListener("resize", () => this.close());
  }

  formatDisplay(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }

  open() {
    document.querySelectorAll(".dp-panel.open").forEach((p) => { if (p !== this.panel) p.classList.remove("open"); });
    this.renderPanel();
    const rect = this.input.getBoundingClientRect();
    this.panel.style.top = `${window.scrollY + rect.bottom + 6}px`;
    this.panel.style.left = `${window.scrollX + rect.left}px`;
    this.panel.classList.add("open");
  }

  close() {
    this.panel.classList.remove("open");
  }

  isDisabled(iso) {
    const d = new Date(iso);
    if (this.min && d < this.min) return true;
    if (this.max && d > this.max) return true;
    return false;
  }

  changeMonth(delta) {
    let m = this.view.month + delta, y = this.view.year;
    if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
    this.view = { year: y, month: m };
    this.renderPanel();
  }

  select(iso) {
    if (this.isDisabled(iso)) return;
    this.value = iso;
    this.input.value = this.formatDisplay(iso);
    this.input.dispatchEvent(new Event("change"));
    if (this.onChange) this.onChange(iso);
    this.close();
  }

  renderPanel() {
    const { year, month } = this.view;
    const cells = buildMonthGrid(year, month);
    const today = new Date();
    this.panel.innerHTML = `
      <div class="cal-head">
        <button type="button" class="cal-nav" data-dp-nav="-1"><i class="fa-solid fa-chevron-left"></i></button>
        <strong>${MONTH_NAMES[month]} ${year}</strong>
        <button type="button" class="cal-nav" data-dp-nav="1"><i class="fa-solid fa-chevron-right"></i></button>
      </div>
      <div class="cal-grid cal-dow">${DAY_NAMES.map((d) => `<span>${d}</span>`).join("")}</div>
      <div class="cal-grid cal-days">
        ${cells.map((c) => {
          if (!c.current) return `<span class="cal-day muted">${c.day}</span>`;
          const disabled = this.isDisabled(c.iso);
          const isToday = sameDate(new Date(c.iso), today);
          const isSelected = this.value === c.iso;
          return `<button type="button" class="cal-day ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}" ${disabled ? "disabled" : ""} data-dp-day="${c.iso}">${c.day}</button>`;
        }).join("")}
      </div>
      <div class="dp-foot"><button type="button" class="btn btn-ghost btn-sm" data-dp-today>Today</button></div>`;

    this.panel.querySelectorAll("[data-dp-nav]").forEach((btn) => {
      btn.addEventListener("click", () => this.changeMonth(Number(btn.dataset.dpNav)));
    });
    this.panel.querySelectorAll("[data-dp-day]").forEach((btn) => {
      btn.addEventListener("click", () => this.select(btn.dataset.dpDay));
    });
    this.panel.querySelector("[data-dp-today]")?.addEventListener("click", () => {
      const t = new Date();
      this.view = { year: t.getFullYear(), month: t.getMonth() };
      this.select(toISODate(t.getFullYear(), t.getMonth(), t.getDate()));
    });
  }
}
