/* ==========================================================================
   CAMPUS ERP — Reusable shell components (Sidebar, Topbar, Footer)
   Nav is generated per role so the shell markup lives in one place.
   ========================================================================== */

const NAV_CONFIG = {
  admin: [
    {
      group: "Overview",
      links: [{ href: "admin-dashboard.html", icon: "fa-gauge-high", label: "Dashboard" }],
    },
    {
      group: "Academics",
      links: [
        { href: "students.html", icon: "fa-user-graduate", label: "Students" },
        { href: "faculty.html", icon: "fa-chalkboard-user", label: "Faculty" },
        { href: "departments.html", icon: "fa-building-columns", label: "Departments" },
        { href: "courses.html", icon: "fa-book", label: "Courses & Subjects" },
        { href: "attendance.html", icon: "fa-calendar-check", label: "Attendance" },
        { href: "marks.html", icon: "fa-chart-column", label: "Marks" },
        { href: "timetable.html", icon: "fa-table-cells", label: "Timetable" },
      ],
    },
    {
      group: "Administration",
      links: [
        { href: "fees.html", icon: "fa-sack-dollar", label: "Fee Management" },
        { href: "notices.html", icon: "fa-bullhorn", label: "Notice Board" },
        { href: "reports.html", icon: "fa-chart-line", label: "Reports & Analytics" },
        { href: "settings.html", icon: "fa-gear", label: "Settings" },
      ],
    },
  ],
  faculty: [
    { group: "Overview", links: [{ href: "faculty-dashboard.html", icon: "fa-gauge-high", label: "Dashboard" }] },
    {
      group: "Teaching",
      links: [
        { href: "faculty-subjects.html", icon: "fa-book-open", label: "My Subjects" },
        { href: "faculty-students.html", icon: "fa-user-graduate", label: "Student List" },
        { href: "attendance.html", icon: "fa-calendar-check", label: "Attendance" },
        { href: "faculty-marks.html", icon: "fa-pen-to-square", label: "Marks Entry" },
        { href: "faculty-assignments.html", icon: "fa-file-lines", label: "Assignments" },
      ],
    },
    {
      group: "Communication",
      links: [
        { href: "notices.html", icon: "fa-bullhorn", label: "Notices" },
        { href: "timetable.html", icon: "fa-table-cells", label: "Timetable" },
      ],
    },
  ],
  student: [
    { group: "Overview", links: [{ href: "student-dashboard.html", icon: "fa-gauge-high", label: "Dashboard" }] },
    {
      group: "Academics",
      links: [
        { href: "student-attendance.html", icon: "fa-calendar-check", label: "Attendance" },
        { href: "student-marks.html", icon: "fa-chart-column", label: "Marks" },
        { href: "student-assignments.html", icon: "fa-file-lines", label: "Assignments" },
        { href: "student-materials.html", icon: "fa-folder-open", label: "Study Materials" },
        { href: "timetable.html", icon: "fa-table-cells", label: "Timetable" },
      ],
    },
    {
      group: "Account",
      links: [
        { href: "student-fees.html", icon: "fa-sack-dollar", label: "Fee Status" },
        { href: "notices.html", icon: "fa-bullhorn", label: "Notices" },
      ],
    },
  ],
};

const ROLE_META = {
  admin: { label: "Administrator", homeCrumb: "Admin" },
  faculty: { label: "Faculty", homeCrumb: "Faculty" },
  student: { label: "Student", homeCrumb: "Student" },
};

function buildSidebar(role, activePage) {
  const groups = NAV_CONFIG[role] || [];
  const navHtml = groups
    .map(
      (g) => `
      <div class="nav-group-label">${g.group}</div>
      ${g.links
        .map(
          (l) => `
        <a href="${l.href}" class="nav-link ${l.href === activePage ? "active" : ""}">
          <i class="fa-solid ${l.icon}"></i><span>${l.label}</span>
          ${l.badge ? `<span class="badge-count">${l.badge}</span>` : ""}
        </a>`
        )
        .join("")}`
    )
    .join("");

  return `
    <aside class="sidebar">
      <div class="sidebar-head">
        <div class="mark-glyph">CE</div>
        <div class="brand-text">Campus ERP<small>${ROLE_META[role]?.label || ""} Portal</small></div>
      </div>
      <nav class="sidebar-nav">${navHtml}</nav>
      <div class="sidebar-foot">
        <a href="profile.html" class="sidebar-user">
          <div class="avatar" data-user-initials>--</div>
          <div class="u-meta">
            <strong data-user-name>Guest</strong>
            <span data-user-role>${ROLE_META[role]?.label || ""}</span>
          </div>
        </a>
      </div>
    </aside>
    <div class="sidebar-scrim"></div>`;
}

function buildTopbar(role, pageTitle) {
  return `
    <header class="topbar">
      <button class="toggle-btn" id="mobileMenuBtn" aria-label="Toggle menu"><i class="fa-solid fa-bars"></i></button>
      <button class="toggle-btn" id="collapseBtn" aria-label="Collapse sidebar"><i class="fa-solid fa-angles-left"></i></button>
      <div class="breadcrumb"><span>${ROLE_META[role]?.homeCrumb || ""}</span> <i class="fa-solid fa-chevron-right" style="font-size:9px"></i> <strong>${pageTitle}</strong></div>
      <div class="topbar-search">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input type="text" placeholder="Search students, faculty, records…" />
      </div>
      <div class="topbar-actions">
        <button class="icon-btn" data-theme-toggle onclick="Theme.toggle()"><i class="fa-solid fa-moon"></i></button>
        <div style="position:relative">
          <button class="icon-btn" data-dropdown-trigger="notifPanel"><i class="fa-solid fa-bell"></i><span class="dot"></span></button>
          <div class="dropdown-panel" id="notifPanel">
            <div class="dropdown-head"><strong>Notifications</strong><span>3 New</span></div>
            <div class="notif-item"><div class="notif-dot"></div><div><p>Mid-semester exam schedule released</p><span>2 hours ago</span></div></div>
            <div class="notif-item"><div class="notif-dot"></div><div><p>New assignment posted in Database Systems</p><span>Yesterday</span></div></div>
            <div class="notif-item"><div class="notif-dot"></div><div><p>Fee payment deadline extended to July 25</p><span>2 days ago</span></div></div>
          </div>
        </div>
        <div style="position:relative">
          <button class="icon-btn" data-dropdown-trigger="profilePanel" style="border-radius:10px"><div class="avatar" data-user-initials style="width:28px;height:28px;font-size:10.5px">--</div></button>
          <div class="dropdown-panel" id="profilePanel" style="width:220px">
            <div style="padding:14px 16px;border-bottom:1px solid var(--border-hairline)">
              <strong data-user-name style="display:block;font-size:13.5px">Guest</strong>
              <span data-user-role style="font-size:12px;color:var(--text-muted)"></span>
            </div>
            <a href="profile.html" class="profile-menu-item"><i class="fa-solid fa-user"></i>My Profile</a>
            <a href="settings.html" class="profile-menu-item"><i class="fa-solid fa-gear"></i>Settings</a>
            <a href="#" class="profile-menu-item" id="logoutBtn"><i class="fa-solid fa-right-from-bracket"></i>Log Out</a>
          </div>
        </div>
      </div>
    </header>`;
}

/**
 * Renders the app shell (sidebar + topbar) around existing page content.
 * Expects a <div class="page-content" id="pageContent">...</div> already in body,
 * plus <div id="pageLoader">...</div>.
 */
function renderShell({ role, activePage, pageTitle }) {
  const session = Session.requireAuth();
  if (!session) return;
  if (session.role !== role) {
    // Role mismatch — send to correct dashboard rather than fail silently.
    window.location.href = session.role + "-dashboard.html";
    return;
  }

  const shell = document.createElement("div");
  shell.className = "app-shell";
  shell.innerHTML = buildSidebar(role, activePage) + `<div class="main-col">${buildTopbar(role, pageTitle)}<div id="mainSlot"></div></div>`;

  const existingContent = document.getElementById("pageContent");
  document.body.insertBefore(shell, existingContent.nextSibling);
  shell.querySelector("#mainSlot").appendChild(existingContent);
  existingContent.style.display = "block";

  initLayout();
}
