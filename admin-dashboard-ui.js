/* Super Admin navigation: one section at a time, including dynamically-added VIP panel. */
(() => {
  "use strict";
  const dashboard = document.getElementById("adminDashboard");
  if (!dashboard) return;
  const panel = dashboard.querySelector(".admin-panel");
  const nav = panel?.querySelector(".admin-dashboard-nav");
  if (!panel || !nav) return;

  let currentId = null;
  let syncing = false;

  function getSections() {
    return Array.from(panel.querySelectorAll(".admin-members"))
      .filter(section => section.closest(".admin-panel") === panel && section.id);
  }

  function labelFor(section) {
    const heading = section.querySelector("h3");
    return (heading?.textContent || section.id.replace(/([A-Z])/g, " $1")).trim();
  }

  function syncMenu() {
    if (syncing) return;
    syncing = true;
    const sections = getSections();
    const known = new Set(sections.map(section => section.id));
    Array.from(nav.querySelectorAll('a[href^="#"]')).forEach(link => {
      const id = (link.getAttribute("href") || "").slice(1);
      if (!known.has(id)) link.remove();
    });
    sections.forEach(section => {
      let link = nav.querySelector('a[href="#' + section.id + '"]');
      if (!link) {
        link = document.createElement("a");
        link.href = "#" + section.id;
        nav.append(link);
      }
      if (!link.dataset.customLabel) link.textContent = labelFor(section);
      link.setAttribute("aria-controls", section.id);
      link.setAttribute("role", "button");
    });
    syncing = false;
  }

  function activate(id, updateHash = false) {
    const sections = getSections();
    const selected = sections.find(section => section.id === id) || sections[0];
    if (!selected) return;
    currentId = selected.id;
    sections.forEach(section => {
      const active = section === selected;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
      section.setAttribute("aria-hidden", active ? "false" : "true");
    });
    Array.from(nav.querySelectorAll('a[href^="#"]')).forEach(link => {
      const active = link.getAttribute("href") === "#" + selected.id;
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (updateHash && window.history?.replaceState) {
      window.history.replaceState(null, "", "#" + selected.id);
    }
  }

  nav.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !nav.contains(link)) return;
    const id = (link.getAttribute("href") || "").slice(1);
    if (!getSections().some(section => section.id === id)) return;
    event.preventDefault();
    activate(id, true);
  });

  function showDefault() {
    if (dashboard.hidden) return;
    syncMenu();
    const hash = (window.location.hash || "").slice(1);
    const sections = getSections();
    const requested = sections.some(section => section.id === hash) ? hash :
      (sections.some(section => section.id === currentId) ? currentId : sections[0]?.id);
    if (requested) activate(requested);
  }

  window.addEventListener("hashchange", () => {
    const id = (window.location.hash || "").slice(1);
    if (getSections().some(section => section.id === id)) activate(id);
  });

  if (window.MutationObserver) {
    // Aza averina scan-na isaky ny miova ny lisitra/karatra ao anaty section.
    // Ny section vaovao ihany (oh: VIP admin) no mitaky fanavaozana menu.
    new MutationObserver(records => {
      const sectionChanged = records.some(record =>
        [...record.addedNodes, ...record.removedNodes].some(node =>
          node.nodeType === 1 && (node.matches?.(".admin-members") || node.querySelector?.(".admin-members"))
        )
      );
      if (!sectionChanged) return;
      syncMenu();
      const sections = getSections();
      if (currentId && sections.some(section => section.id === currentId)) activate(currentId);
      else if (!dashboard.hidden) showDefault();
    }).observe(panel, {childList:true, subtree:true});
    new MutationObserver(showDefault).observe(dashboard, {attributes:true, attributeFilter:["hidden"]});
  }
  syncMenu();
  showDefault();
})();
