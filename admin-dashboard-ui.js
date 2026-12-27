/* Super Admin navigation — presentation only. No database, auth or permission changes. */
(() => {
  "use strict";
  const dashboard = document.getElementById("adminDashboard");
  if (!dashboard) return;
  const panel = dashboard.querySelector(".admin-panel");
  const nav = panel?.querySelector(".admin-dashboard-nav");
  const sections = Array.from(panel?.querySelectorAll(".admin-members") || []);
  if (!nav || !sections.length) return;
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  let currentId = null;

  function activate(id, updateHash = false) {
    const selected = sections.find(section => section.id === id) || sections[0];
    if (!selected) return;
    currentId = selected.id;
    sections.forEach(section => {
      const active = section === selected;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
      section.setAttribute("aria-hidden", active ? "false" : "true");
    });
    links.forEach(link => {
      const active = link.getAttribute("href") === "#" + selected.id;
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (updateHash && window.history?.replaceState) {
      window.history.replaceState(null, "", "#" + selected.id);
    }
  }

  links.forEach(link => link.addEventListener("click", event => {
    const id = (link.getAttribute("href") || "").slice(1);
    if (!sections.some(section => section.id === id)) return;
    event.preventDefault();
    activate(id, true);
    dashboard.scrollIntoView({behavior:"smooth", block:"start"});
    link.scrollIntoView({behavior:"smooth", block:"nearest", inline:"nearest"});
  }));

  window.addEventListener("hashchange", () => {
    const id = (window.location.hash || "").slice(1);
    if (sections.some(section => section.id === id)) activate(id);
  });

  function showDefault() {
    if (dashboard.hidden) return;
    const hash = (window.location.hash || "").slice(1);
    const requested = sections.some(section => section.id === hash) ? hash : currentId;
    activate(requested || sections[0].id);
  }
  if (window.MutationObserver) {
    new MutationObserver(showDefault).observe(dashboard, {attributes:true, attributeFilter:["hidden"]});
  }
  showDefault();
})();
