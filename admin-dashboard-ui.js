/* Compact section navigation for the Super Admin dashboard. UI-only: no data or permissions changed. */
(() => {
  const dashboard = document.querySelector("#adminDashboard");
  if (!dashboard) return;
  const nav = dashboard.querySelector(".admin-dashboard-nav");
  const sections = [...dashboard.querySelectorAll(":scope > .admin-panel > .admin-members")];
  if (!nav || !sections.length) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const activate = (id) => {
    const selected = sections.find(section => section.id === id) || sections[0];
    sections.forEach(section => {
      const active = section === selected;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
    });
    links.forEach(link => {
      const active = link.hash === "#" + selected.id;
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  };
  links.forEach(link => link.addEventListener("click", event => {
    const id = link.hash.slice(1);
    if (!sections.some(section => section.id === id)) return;
    event.preventDefault();
    activate(id);
    if (history.replaceState) history.replaceState(null, "", "#" + id);
    dashboard.scrollIntoView({behavior:"smooth",block:"start"});
  }));
  const showDefault = () => {
    if (!dashboard.hidden && !sections.some(section => section.classList.contains("is-active"))) {
      const hash = location.hash.slice(1);
      activate(sections.some(section => section.id === hash) ? hash : sections[0].id);
    }
  };
  new MutationObserver(showDefault).observe(dashboard,{attributes:true,attributeFilter:["hidden"]});
  showDefault();
})();
