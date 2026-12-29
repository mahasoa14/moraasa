(() => {
  "use strict";
  const dashboard = document.querySelector("#memberDashboard");
  if (!dashboard) return;
  let built = false;
  let active = "Accueil";
  let advertiserActive = false;
  const navItems = [
    ["Accueil","⌂"],["Asa sy vidéo","▶"],["Valisoa","★"],["VIP MoraAsa","♛"],["Chat","☷"]
  ];
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  function setPage(name) {
    active = name;
    const vipPage = dashboard.querySelector('[data-member-page="VIP MoraAsa"]');
    if (name === "VIP MoraAsa") {
      const vipSection = document.querySelector("#vipMemberSection");
      if (vipSection && vipPage && vipSection.parentElement !== vipPage) vipPage.append(vipSection);
      if (vipSection) {
        vipSection.hidden = false;
        vipSection.style.display = "grid";
        decorateVip(vipSection);
      }
    }
    dashboard.querySelectorAll("[data-member-page]").forEach(page => {
      page.hidden = page.dataset.memberPage !== name;
    });
    dashboard.querySelectorAll("[data-member-nav]").forEach(button => {
      const selected = button.dataset.memberNav === name;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-current", selected ? "page" : "false");
    });
  }
  function build() {
    if (built || dashboard.hidden) return;
    const card = dashboard.querySelector(".member-card");
    if (!card) return;
    built = true;
    card.classList.add("inadvice-member-shell");

    const originalHeading = card.querySelector(".member-heading");
    const originalStats = card.querySelector(".member-stats");
    const stageStatus = card.querySelector("#memberStageStatus");
    const taskSection = card.querySelector("#memberTasksSection");
    const rewardSection = card.querySelector("#memberRewardsSection");
    const withdrawalSection = card.querySelector("#memberWithdrawalSection");
    const note = card.querySelector(".member-note");
    // Keep the VIP section before replacing the original dashboard contents.
    const existingVipSection = card.querySelector("#vipMemberSection") || document.querySelector("#vipMemberSection");

    const brand = make("div","inadvice-brandbar");
    const mark = make("span","inadvice-mark","M");
    const brandText = make("div","inadvice-brand-copy");
    brandText.append(make("strong","","MoraAsa"),make("small","","MADAGASIKARA · ASA SY VALISOA"));
    const actions = make("div","inadvice-brand-actions");
    const bell = make("span","inadvice-bell","♧");
    bell.setAttribute("aria-label","Fampandrenesana");
    const avatar = make("span","inadvice-avatar","M");
    avatar.setAttribute("aria-label","Profil");
    const menuButton = make("button","inadvice-menu-toggle","☰ Menu");
    menuButton.type = "button";
    menuButton.setAttribute("aria-expanded","false");
    const menuPanel = make("div","inadvice-menu-panel");
    menuPanel.hidden = true;
    menuPanel.setAttribute("aria-label","Menu espace membre");
    [["Accueil","⌂"],["Asa sy vidéo","▶"],["Valisoa","★"],["Retrait","↗"],["VIP MoraAsa","♛"],["Chat","☷"],["Profil","♙"],["Annonceur","▣"]].forEach(([name,glyph])=>{
      const item=make("button","inadvice-menu-link",glyph+"  "+name);
      item.type="button";
      item.addEventListener("click",()=>{menuPanel.hidden=true;menuButton.setAttribute("aria-expanded","false");setPage(name);});
      menuPanel.append(item);
    });
    menuButton.addEventListener("click",()=>{menuPanel.hidden=!menuPanel.hidden;menuButton.setAttribute("aria-expanded",menuPanel.hidden?"false":"true");});
    actions.append(menuButton,bell,avatar);
    brand.append(mark,brandText,actions,menuPanel);

    const pages = make("div","inadvice-pages");
    const home = make("section","inadvice-page"); home.dataset.memberPage = "Accueil";
    const tasks = make("section","inadvice-page"); tasks.dataset.memberPage = "Asa sy vidéo";
    const vip = make("section","inadvice-page"); vip.dataset.memberPage = "VIP MoraAsa";
    const gains = make("section","inadvice-page"); gains.dataset.memberPage = "Valisoa";
    const withdrawal = make("section","inadvice-page"); withdrawal.dataset.memberPage = "Retrait";
    const chat = make("section","inadvice-page"); chat.dataset.memberPage = "Chat";
    const profile = make("section","inadvice-page"); profile.dataset.memberPage = "Profil";
    const advertiser = make("section","inadvice-page"); advertiser.dataset.memberPage = "Annonceur";

    const identityCard = make("section","inadvice-profile-identity");
    identityCard.setAttribute("aria-label","Mombamomba ny mpikambana");
    const identityLogo = make("img","inadvice-profile-logo");
    identityLogo.src = "/icons/moraasa-192.svg";
    identityLogo.alt = "Logo MoraAsa";
    identityLogo.loading = "eager";
    const identityBrand = make("strong","inadvice-profile-brand","MoraAsa");
    const identityIdLabel = make("span","inadvice-profile-label","ID MPikambana");
    const identityId = make("strong","inadvice-profile-id","—");
    identityId.id = "inadviceProfileMemberId";
    const identityNameLabel = make("span","inadvice-profile-label","ANARANA");
    const identityName = make("strong","inadvice-profile-name","—");
    identityName.id = "inadviceProfileMemberName";
    const identityLogoWrap = make("div","inadvice-profile-logo-wrap");
    identityLogoWrap.append(identityLogo);
    identityCard.append(identityLogoWrap,identityBrand,identityIdLabel,identityId,identityNameLabel,identityName);
    profile.append(identityCard);

    if (originalHeading) {
      originalHeading.classList.add("inadvice-welcome");
      home.append(originalHeading);
      const profileHeading = originalHeading.cloneNode(true);
      profileHeading.querySelector("#memberEmail")?.removeAttribute("id");
      profileHeading.querySelector("#signOutButton")?.remove();
      profile.append(profileHeading);
    }
    if (originalStats) {
      originalStats.classList.add("inadvice-stats");
      home.append(originalStats);
    }
    if (stageStatus) home.append(stageStatus);
    const banner = make("div","inadvice-hero");
    banner.append(make("div","inadvice-hero-copy", "MoraAsa"));
    banner.append(make("p","","Mitadiava asa madinika, mandrosoa tsikelikely."));
    home.append(banner);
    const balance = make("div","inadvice-balance");
    balance.append(make("span","","Valisoa voamarina"));
    const balanceValue = make("strong","",document.querySelector("#memberRewardTotal")?.textContent || "0 Ar");
    balanceValue.id = "inadviceBalanceValue";
    balance.append(balanceValue);
    const gainsShortcut = make("button","inadvice-balance-action","Voir mes gains");
    gainsShortcut.type = "button";
    gainsShortcut.addEventListener("click",() => setPage("Valisoa"));
    balance.append(gainsShortcut);
    home.insertBefore(balance, originalStats || null);

    const homeLinks = make("div","inadvice-home-links");
    const stageButton = make("button","inadvice-shortcut","STAGIER · Hijery vidéo rehetra");
    stageButton.type = "button";
    stageButton.addEventListener("click",() => {
      setPage("Asa sy vidéo");
      const panel = dashboard.querySelector("#videoTasksPanel");
      if (panel) panel.scrollIntoView({behavior:"smooth",block:"start"});
    });
    homeLinks.append(stageButton);
    [["VIP MoraAsa","Hijery VIP"],["Valisoa","Tantaran’ny valisoa"]].forEach(([target,label]) => {
      const b=make("button","inadvice-shortcut",label); b.type="button"; b.addEventListener("click",()=>setPage(target)); homeLinks.append(b);
    });
    home.append(homeLinks);

    if (taskSection) { taskSection.classList.add("inadvice-content-card"); tasks.append(taskSection); }
    if (rewardSection) { rewardSection.classList.add("inadvice-content-card"); gains.append(rewardSection); }
    if (withdrawalSection) { withdrawalSection.classList.add("inadvice-content-card"); withdrawal.append(withdrawalSection); }
    if (existingVipSection) { vip.append(existingVipSection); decorateVip(existingVipSection); }
    if (note) profile.append(note);
    const advertiserChoices = make("section","inadvice-advertiser-choices");
    advertiserChoices.append(
      make("h3","","Espace Annonceur"),
      make("p","","Safidio izay tianao hatao. Tsy miova ny fidirana sy fisoratana anarana efa misy ao MoraAsa.")
    );
    const registerButton = make("button","inadvice-advertiser-choice","Misoratra anarana");
    registerButton.type = "button";
    const accessButton = make("button","inadvice-advertiser-choice","Hiditra");
    accessButton.type = "button";
    const accessMessage = make("p","inadvice-advertiser-message","");
    accessMessage.hidden = true;
    advertiserChoices.append(registerButton,accessButton,accessMessage);
    const registrationPanel = make("div","inadvice-advertiser-panel");
    registrationPanel.hidden = true;
    const accountPanel = make("div","inadvice-advertiser-panel");
    accountPanel.hidden = true;
    const exitButton = make("button","inadvice-advertiser-exit","Hivoaka");
    exitButton.type = "button";
    accountPanel.append(exitButton);
    const advertiserCampaign = card.querySelector("#advertiserCampaignSection");
    const advertiserApplication = card.querySelector("#advertiserApplication");
    if (advertiserApplication) registrationPanel.append(advertiserApplication);
    if (advertiserCampaign) accountPanel.append(advertiserCampaign);
    advertiser.append(advertiserChoices,registrationPanel,accountPanel);
    registerButton.addEventListener("click",()=>{
      accessMessage.hidden=true;
      accountPanel.hidden=true;
      if (advertiserActive) {
        accessMessage.textContent="Efa manana kaonty Annonceur ianao. Tsindrio ny Hiditra raha hampiasa azy.";
        accessMessage.hidden=false;
        return;
      }
      registrationPanel.hidden=false;
      if (advertiserApplication?.hidden) {
        accessMessage.textContent="Tsy afaka misoratra ho Annonceur amin'izao kaonty izao. Midira amin'ny kaonty mpikambana mavitrika efa misy.";
        accessMessage.hidden=false;
      }
    });
    accessButton.addEventListener("click",()=>{
      accessMessage.hidden=true;
      registrationPanel.hidden=true;
      if (!advertiserActive) {
        accessMessage.textContent="Mbola tsy nankatoavina ho Annonceur ity kaonty ity. Safidio ny Misoratra anarana aloha.";
        accessMessage.hidden=false;
        return;
      }
      accountPanel.hidden=false;
      if (advertiserCampaign) advertiserCampaign.hidden=false;
    });
    exitButton.addEventListener("click",()=>{
      accountPanel.hidden=true;
      if (advertiserCampaign) advertiserCampaign.hidden=true;
      accessMessage.textContent="Nivoaka ny Espace Annonceur ianao. Mbola tafiditra ao amin'ny kaonty MoraAsa ihany.";
      accessMessage.hidden=false;
    });

    const sideNav = make("nav","inadvice-side-nav");
    sideNav.setAttribute("aria-label","Navigation MoraAsa");
    [["Accueil","⌂"],["Asa sy vidéo","▶"],["Valisoa","★"],["Retrait","↗"],["VIP MoraAsa","♛"],["Chat","☷"],["Profil","♙"],["Annonceur","▣"]].forEach(([name,glyph])=>{
      const b=make("button","inadvice-side-link",glyph+"  "+name); b.type="button";
      b.addEventListener("click",()=>setPage(name)); sideNav.append(b);
    });
    const nav = make("nav","inadvice-bottom-nav");
    nav.setAttribute("aria-label","Navigation espace membre");
    navItems.forEach(([name,glyph]) => {
      const b=make("button","inadvice-nav-item");
      b.type="button"; b.dataset.memberNav=name;
      b.append(make("span","inadvice-nav-icon",glyph),make("span","inadvice-nav-label",name));
      b.addEventListener("click",()=>setPage(name));
      nav.append(b);
    });
    // Add the same clear return control used by Super Admin to member and advertiser subpages.
    [tasks,gains,withdrawal,vip,chat,profile,advertiser].forEach(page => {
      const back = make("button","admin-menu-back","← Retour");
      back.type = "button";
      back.setAttribute("aria-label","Hiverina amin'ny pejy fandraisana");
      back.addEventListener("click",() => {
        if (page === advertiser) {
          registrationPanel.hidden = true;
          accountPanel.hidden = true;
          accessMessage.hidden = true;
          if (advertiserCampaign) advertiserCampaign.hidden = true;
        }
        setPage("Accueil");
        window.scrollTo({top:0,behavior:"smooth"});
      });
      page.insertBefore(back,page.firstChild);
    });

    pages.append(home,tasks,gains,withdrawal,vip,chat,profile,advertiser);
    card.replaceChildren(brand,sideNav,pages,nav);
    setPage("Accueil");
    // VIP can be created asynchronously by vip.js after the member dashboard.
    // Watch the whole document so it is mounted in the VIP page regardless of load order.
    const mountVipSection = () => {
      const vipSection = document.querySelector("#vipMemberSection");
      const vipPage = dashboard.querySelector('[data-member-page="VIP MoraAsa"]');
      if (!vipSection || !vipPage) return;
      if (vipSection.parentElement !== vipPage) vipPage.append(vipSection);
      vipSection.hidden = false;
      decorateVip(vipSection);
      if (active === "VIP MoraAsa") vipSection.style.display = "grid";
    };
    const vipObserver = new MutationObserver(mountVipSection);
    vipObserver.observe(document.body,{childList:true,subtree:true});
    mountVipSection();
    const rewardObserver = new MutationObserver(() => {
      const value=document.querySelector("#memberRewardTotal")?.textContent || "0 Ar";
      const target=document.querySelector("#inadviceBalanceValue");
      if(target) target.textContent=value;
    });
    if (originalStats) rewardObserver.observe(originalStats,{childList:true,subtree:true,characterData:true});
    const existingVip = dashboard.querySelector("#vipMemberSection");
    if (existingVip && existingVip.parentElement !== vip) { vip.append(existingVip); decorateVip(existingVip); }
  }
  function decorateVip(section) {
    const firstSetup = section.dataset.inadviceReady !== "yes";
    section.dataset.inadviceReady = "yes";
    const paymentForm=section.querySelector("#vipPaymentForm");
    if (paymentForm && firstSetup) paymentForm.hidden=true;
    const cards=section.querySelectorAll(".vip-plan-card");
    cards.forEach(card => {
      if (card.querySelector(".inadvice-buy-button")) return;
      const button=make("button","inadvice-buy-button","ACHETER");
      button.type="button";
      button.addEventListener("click",()=>{
        const cards=[...section.querySelectorAll(".vip-plan-card")];
        const index=cards.indexOf(card);
        const select=section.querySelector("#vipPlanSelect");
        if(select && select.options[index]) select.value=select.options[index].value;
        if(paymentForm) {
          paymentForm.hidden=false;
          paymentForm.scrollIntoView({behavior:"smooth",block:"start"});
        }
      });
      card.append(button);
    });
    if (firstSetup) {
      const heading=section.querySelector("h3");
      if(heading) heading.textContent="Niveaux VIP";
      const plans=section.querySelector("#vipPlans");
      if(plans) plans.setAttribute("aria-label","Offres VIP disponibles");
    }
  }
  const observer = new MutationObserver(build);
  observer.observe(dashboard,{attributes:true,attributeFilter:["hidden"]});
  if (!dashboard.hidden) build();
  document.addEventListener("moraasa:profile-ready",(event)=>{
    const memberId = document.querySelector("#inadviceProfileMemberId");
    const memberName = document.querySelector("#inadviceProfileMemberName");
    if (memberId && event.detail?.memberId) memberId.textContent = event.detail.memberId;
    if (memberName && event.detail?.fullName) memberName.textContent = event.detail.fullName;
    advertiserActive = event.detail?.role === "advertiser" && event.detail?.accountStatus === "active";
    const campaign = document.querySelector("#advertiserCampaignSection");
    if (campaign && !advertiserActive) campaign.hidden = true;
  });
  document.addEventListener("moraasa:vip-ready",()=>{
    const vip=document.querySelector("#vipMemberSection");
    if(vip){const target=dashboard.querySelector('[data-member-page="VIP MoraAsa"]');if(target)target.append(vip);decorateVip(vip);}
  });
  dashboard.addEventListener("click",event=>{
    const signout=event.target.closest("#signOutButton");
    if(signout) return;
  });
})();