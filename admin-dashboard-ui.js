/* Super Admin section navigation — supports sections injected after login (including VIP). */
(() => {
  "use strict";
  const dashboard = document.getElementById("adminDashboard");
  if (!dashboard) return;
  const panel = dashboard.querySelector(".admin-panel");
  if (!panel) return;
  const nav = panel.querySelector(".admin-dashboard-nav");
  if (!nav) return;

  const labels = {
    adminRequestsInbox:"Fangatahana rehetra",
    adminMembersSection:"Mpikambana",
    campaignManagementSection:"Campagnes",
    adminTaskSection:"Asa sy vidéo",
    advertiserManagementSection:"Annonceurs",
    proofManagementSection:"Porofo",
    rewardManagementSection:"Valisoa",
    withdrawAdminSection:"Retrait",
    vipAdminSection:"Fitantanana VIP"
  };

  function sections() {
    return Array.from(panel.querySelectorAll(".admin-members"));
  }

  function ensureLinks() {
    const known = new Set(Array.from(nav.querySelectorAll('a[href^="#"]')).map(a => a.getAttribute("href").slice(1)));
    sections().forEach(section => {
      if (!section.id || known.has(section.id)) return;
      const link = document.createElement("a");
      link.href = "#" + section.id;
      link.textContent = labels[section.id] || section.querySelector("h3")?.textContent?.trim() || section.id;
      nav.append(link);
      known.add(section.id);
    });
  }

  function activate(id, scroll = false) {
    ensureLinks();
    const all = sections();
    const selected = all.find(section => section.id === id) || all[0];
    if (!selected) return;
    all.forEach(section => {
      const active = section === selected;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
    });
    Array.from(nav.querySelectorAll('a[href^="#"]')).forEach(link => {
      const active = link.getAttribute("href") === "#" + selected.id;
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (scroll) dashboard.scrollIntoView({behavior:"smooth",block:"start"});
  }

  nav.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !nav.contains(link)) return;
    const id = (link.getAttribute("href") || "").slice(1);
    if (!sections().some(section => section.id === id)) return;
    event.preventDefault();
    activate(id, true);
    if (window.history && history.replaceState) history.replaceState(null, "", "#" + id);
  });

  let initialized = false;
  function sync() {
    ensureLinks();
    if (dashboard.hidden) return;
    const all = sections();
    if (!all.length) return;
    const active = all.find(section => section.classList.contains("is-active") && !section.hidden);
    const hash = (window.location.hash || "").slice(1);
    if (!initialized) {
      initialized = true;
      activate(all.some(section => section.id === hash) ? hash : (active?.id || all[0].id));
      return;
    }
    if (active && all.includes(active)) {
      all.forEach(section => {
        if (section !== active) section.hidden = true;
      });
      return;
    }
    activate(all.some(section => section.id === hash) ? hash : all[0].id);
  }

  if (window.MutationObserver) {
    new MutationObserver(sync).observe(dashboard, {attributes:true,attributeFilter:["hidden"],childList:true,subtree:true});
  }
  ensureLinks();
  sync();
  window.addEventListener("hashchange", () => {
    const id = (window.location.hash || "").slice(1);
    if (sections().some(section => section.id === id)) activate(id);
  });
})();
