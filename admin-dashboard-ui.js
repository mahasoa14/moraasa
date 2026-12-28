/* MoraAsa Super Admin — menu home + full detail view with back navigation. Presentation only. */
(() => {
  "use strict";
  const dashboard = document.getElementById("adminDashboard");
  if (!dashboard) return;
  const panel = dashboard.querySelector(".admin-panel");
  const nav = panel?.querySelector(".admin-dashboard-nav");
  const stats = panel?.querySelector(".admin-stats");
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
      if (!known.has((link.getAttribute("href") || "").slice(1))) link.remove();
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
  function showMenu() {
    currentId = null;
    panel.classList.remove("admin-detail-view");
    nav.hidden = false;
    if (stats) stats.hidden = false;
    getSections().forEach(section => {
      section.hidden = true;
      section.classList.remove("is-active");
      section.setAttribute("aria-hidden", "true");
    });
    nav.querySelectorAll('a[href^="#"]').forEach(link => {
      link.removeAttribute("aria-current");
    });
    if (window.history?.replaceState) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  function showSection(id) {
    const sections = getSections();
    const selected = sections.find(section => section.id === id);
    if (!selected) return;
    currentId = id;
    panel.classList.add("admin-detail-view");
    nav.hidden = true;
    if (stats) stats.hidden = true;
    sections.forEach(section => {
      const active = section === selected;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
      section.setAttribute("aria-hidden", active ? "false" : "true");
    });
    nav.querySelectorAll('a[href^="#"]').forEach(link => {
      if (link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (window.history?.replaceState) window.history.replaceState(null, "", "#" + id);
    selected.scrollIntoView?.({ behavior: "auto", block: "start" });
  }

  let backButton = panel.querySelector("#adminMenuBack");
  if (!backButton) {
    backButton = document.createElement("button");
    backButton.type = "button";
    backButton.id = "adminMenuBack";
    backButton.className = "admin-menu-back";
    backButton.textContent = "← Retour";
    backButton.addEventListener("click", showMenu);
  }
  getSections().forEach(section => {
    if (!section.querySelector("#adminMenuBack")) section.insertBefore(backButton.cloneNode(true), section.firstChild);
  });
  panel.addEventListener("click", event => {
    const back = event.target.closest(".admin-menu-back");
    if (back) showMenu();
  });
  nav.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !nav.contains(link)) return;
    const id = (link.getAttribute("href") || "").slice(1);
    if (!getSections().some(section => section.id === id)) return;
    event.preventDefault();
    showSection(id);
  });
  window.addEventListener("hashchange", () => {
    const id = (window.location.hash || "").slice(1);
    if (getSections().some(section => section.id === id)) showSection(id);
    else showMenu();
  });

  if (window.MutationObserver) {
    new MutationObserver(records => {
      const changed = records.some(record =>
        [...record.addedNodes, ...record.removedNodes].some(node =>
          node.nodeType === 1 && (node.matches?.(".admin-members") || node.querySelector?.(".admin-members"))
        )
      );
      if (!changed) return;
      syncMenu();
      getSections().forEach(section => {
        if (!section.querySelector(".admin-menu-back")) {
          const back = document.createElement("button");
          back.type = "button";
          back.className = "admin-menu-back";
          back.textContent = "← Retour";
          section.insertBefore(back, section.firstChild);
        }
      });
      if (currentId && getSections().some(section => section.id === currentId)) showSection(currentId);
    }).observe(panel, { childList: true, subtree: true });
    new MutationObserver(() => {
      if (!dashboard.hidden && !currentId) showMenu();
    }).observe(dashboard, { attributes: true, attributeFilter: ["hidden"] });
  }
  syncMenu();
  showMenu();
})();