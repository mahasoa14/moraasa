/* Super Admin section navigation. Presentation only; no database, auth or permission changes. */
(() => {
  "use strict";
  const dashboard = document.getElementById("adminDashboard");
  if (!dashboard) return;
  const panel = dashboard.querySelector(".admin-panel");
  if (!panel) return;
  const nav = panel.querySelector(".admin-dashboard-nav");
  const sections = Array.from(panel.querySelectorAll(".admin-members"));
  if (!nav || !sections.length) return;
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const activate = (id) => {
    const selected = sections.find(section => section.id === id) || sections[0];
    sections.forEach(section => {
      const active = section === selected;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
    });
    links.forEach(link => {
      const active = link.getAttribute("href") === "#" + selected.id;
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  };
  links.forEach(link => {
    link.addEventListener("click", event => {
      const id = (link.getAttribute("href") || "").slice(1);
      if (!sections.some(section => section.id === id)) return;
      event.preventDefault();
      activate(id);
      if (window.history && history.replaceState) history.replaceState(null, "", "#" + id);
      dashboard.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  const showDefault = () => {
    if (dashboard.hidden) return;
    const current = sections.find(section => section.classList.contains("is-active"));
    if (current) return;
    const hash = (window.location.hash || "").slice(1);
    activate(sections.some(section => section.id === hash) ? hash : sections[0].id);
  };
  if (window.MutationObserver) {
    new MutationObserver(showDefault).observe(dashboard, { attributes: true, attributeFilter: ["hidden"] });
  }
  showDefault();
})();