(() => {
  const client = window.moraasaSupabase;
  const dashboard = document.querySelector("#adminDashboard");
  const memberDashboard = document.querySelector("#memberDashboard");
  const authSection = document.querySelector(".auth-section");
  const signOut = document.querySelector("#adminSignOut");
  const language = document.querySelector("#language");
  const tableBody = document.querySelector("#memberTableBody");
  const listMessage = document.querySelector("#memberListMessage");
  const searchInput = document.querySelector("#memberSearch");
  const statusFilter = document.querySelector("#memberStatusFilter");
  const refreshButton = document.querySelector("#refreshMembers");
  let memberRows = [];
  let renderVersion = 0;
  let advertiserRows = [];

  const copy = {
    mg: {
      label:"Foibe fitantanana",title:"Dashboard Super Admin",welcome:"Tongasoa, Super Administrateur",
      intro:"Eto no hitantanana ny MoraAsa manontolo. Ity no kinova voalohany amin'ny dashboard.",
      members:"Mpikambana",advertisers:"Annonceurs",tasks:"Asa",proofs:"Porofo miandry",
      pending:"Hamboarina amin'ny dingana manaraka",modules:"Sampana hotantanana",
      moduleMembers:"Fitantanana mpikambana",moduleAdvertisers:"Fitantanana annonceurs",
      moduleTasks:"Famoronana sy fanaraha-maso asa",moduleProofs:"Fanamarinana porofo",
      moduleRewards:"Valisoa sy retrait",note:"Tsy mbola misy asa na valisoa azo tantanana eto. Hampifandraisina tsikelikely amin'ny database ireo sampana ireo.",
      signOut:"Hivoaka",denied:"Tsy manana zo Super Admin ity kaonty ity.",
      loadError:"Tsy afaka nanamarina ny andraikitry ny kaonty. Hamarino ny fifandraisana sy ny fahazoan-dalana Supabase.",
      memberListTitle:"Lisitry ny mpikambana",memberListIntro:"Mpikambana voasoratra ao amin'ny MoraAsa.",
      refresh:"Havaozy",filterAll:"Sata rehetra",filterActive:"Mavitrika",filterInactive:"Tsy mavitrika",
      memberName:"Anarana",memberStatus:"Satan'ny kaonty",membersLoading:"Ampidirina ny lisitra...",
      memberLimit:"Mpikambana 100 farafahabetsany no aseho eto isaky ny fangatahana.",
      noMembers:"Mbola tsy misy mpikambana hita.",noMatch:"Tsy misy mifanaraka amin'ny fikarohana.",
      memberLoadError:"Tsy afaka naka ny lisitry ny mpikambana. Mety tsy ampy ny fahazoan-dalana mamaky profiles.",
      active:"Mavitrika",inactive:"Tsy mavitrika",unknown:"Tsy fantatra",unnamed:"Tsy misy anarana",advertiserListTitle:"Fangatahana ho Annonceur",advertiserListIntro:"Jereo sy diniho ny fangatahana nalefan'ny mpikambana.",appLoading:"Ampidirina ny fangatahana...",appNone:"Tsy mbola misy fangatahana.",appError:"Tsy afaka naka ny fangatahana.",approve:"Ankatoavy",reject:"Lavina",business:"Orinasa / activité",owner:"Tompon'andraikitra",phone:"Finday",activity:"Karazana activité",appStatus:"Sata",pendingApp:"Miandry",approvedApp:"Nankatoavina",rejectedApp:"Nolavina",reviewed:"Voatahiry ny fanapahan-kevitra.",rejectReason:"Antony fandavana (tsy voatery):"
    },
    fr: {
      label:"Centre d'administration",title:"Tableau de bord Super Admin",welcome:"Bienvenue, Super Administrateur",
      intro:"Gérez ici l'ensemble de MoraAsa. Il s'agit de la première version du tableau de bord.",
      members:"Membres",advertisers:"Annonceurs",tasks:"Tâches",proofs:"Preuves en attente",
      pending:"À développer à l'étape suivante",modules:"Modules de gestion",
      moduleMembers:"Gestion des membres",moduleAdvertisers:"Gestion des annonceurs",
      moduleTasks:"Création et suivi des tâches",moduleProofs:"Vérification des preuves",
      moduleRewards:"Récompenses et retraits",note:"Les tâches et récompenses ne sont pas encore gérables ici.",
      signOut:"Déconnexion",denied:"Ce compte ne possède pas le rôle Super Admin.",
      loadError:"Impossible de vérifier le rôle du compte.",
      memberListTitle:"Liste des membres",memberListIntro:"Membres inscrits sur MoraAsa.",
      refresh:"Actualiser",filterAll:"Tous les statuts",filterActive:"Actif",filterInactive:"Inactif",
      memberName:"Nom",memberStatus:"Statut du compte",membersLoading:"Chargement de la liste...",
      memberLimit:"Jusqu'à 100 membres affichés par demande.",noMembers:"Aucun membre trouvé.",
      noMatch:"Aucun résultat correspondant.",memberLoadError:"Impossible de charger les membres. Vérifiez les autorisations de lecture des profils.",
      active:"Actif",inactive:"Inactif",unknown:"Inconnu",unnamed:"Sans nom",advertiserListTitle:"Demandes annonceur",advertiserListIntro:"Consultez et examinez les demandes envoyées par les membres.",appLoading:"Chargement des demandes...",appNone:"Aucune demande pour le moment.",appError:"Impossible de charger les demandes.",approve:"Approuver",reject:"Refuser",business:"Entreprise / activité",owner:"Responsable",phone:"Téléphone",activity:"Type d'activité",appStatus:"Statut",pendingApp:"En attente",approvedApp:"Approuvée",rejectedApp:"Refusée",reviewed:"Décision enregistrée.",rejectReason:"Motif du refus (facultatif) :"
    },
    en: {
      label:"Administration",title:"Super Admin Dashboard",welcome:"Welcome, Super Administrator",
      intro:"Manage the MoraAsa platform here. This is the first version of the dashboard.",
      members:"Members",advertisers:"Advertisers",tasks:"Tasks",proofs:"Pending proofs",
      pending:"Coming in a later step",modules:"Management modules",
      moduleMembers:"Member management",moduleAdvertisers:"Advertiser management",
      moduleTasks:"Task creation and monitoring",moduleProofs:"Proof review",
      moduleRewards:"Rewards and withdrawals",note:"Tasks and rewards cannot be managed here yet.",
      signOut:"Sign out",denied:"This account does not have the Super Admin role.",
      loadError:"Could not verify this account's role.",
      memberListTitle:"Member list",memberListIntro:"Members registered on MoraAsa.",
      refresh:"Refresh",filterAll:"All statuses",filterActive:"Active",filterInactive:"Inactive",
      memberName:"Name",memberStatus:"Account status",membersLoading:"Loading members...",
      memberLimit:"Up to 100 members are shown per request.",noMembers:"No members found.",
      noMatch:"No matching results.",memberLoadError:"Could not load members. Check profile read permissions.",
      active:"Active",inactive:"Inactive",unknown:"Unknown",unnamed:"Unnamed",advertiserListTitle:"Advertiser applications",advertiserListIntro:"Review applications submitted by members.",appLoading:"Loading applications...",appNone:"No applications yet.",appError:"Could not load applications.",approve:"Approve",reject:"Reject",business:"Business / activity",owner:"Contact person",phone:"Phone",activity:"Activity type",appStatus:"Status",pendingApp:"Pending",approvedApp:"Approved",rejectedApp:"Rejected",reviewed:"Decision saved.",rejectReason:"Reason for rejection (optional):"
    }
  };
  const t = () => copy[language?.value] || copy.mg;
  function translate() {
    const words=t();
    dashboard?.querySelectorAll("[data-admin-i18n]").forEach(node => {
      const key=node.dataset.adminI18n;
      if(words[key]) node.textContent=words[key];
    });
    if(searchInput) searchInput.placeholder=language?.value==="fr"?"Rechercher par nom ou ID":language?.value==="en"?"Search by name or ID":"Karohy amin'ny anarana na ID";
    renderMemberRows();
  }
  function showListMessage(message,isError=false) {
    if(!listMessage) return;
    listMessage.textContent=message;
    listMessage.hidden=false;
    listMessage.classList.toggle("error",isError);
  }
  function renderMemberRows() {
    if(!tableBody) return;
    const words=t();
    const term=(searchInput?.value||"").trim().toLowerCase();
    const status=statusFilter?.value||"all";
    const filtered=memberRows.filter(row=>{
      const active=row.account_status==="active";
      const matchesStatus=status==="all"||(status==="active"&&active)||(status==="inactive"&&!active);
      const name=(row.full_name||"").toLowerCase();
      return matchesStatus&&(name.includes(term)||row.id.toLowerCase().includes(term));
    });
    tableBody.replaceChildren();
    filtered.forEach(row=>{
      const tr=document.createElement("tr");
      const name=document.createElement("td");
      name.textContent=row.full_name||words.unnamed;
      const id=document.createElement("td");
      id.textContent=row.id.slice(0,8)+"…";
      id.className="member-id";
      id.title=row.id;
      const state=document.createElement("td");
      const pill=document.createElement("span");
      const active=row.account_status==="active";
      pill.className="admin-status"+(active?"":" inactive");
      pill.textContent=row.account_status==="active"?words.active:row.account_status==="inactive"?words.inactive:words.unknown;
      state.append(pill);tr.append(name,id,state);tableBody.append(tr);
    });
    if(memberRows.length===0) showListMessage(words.noMembers);
    else if(filtered.length===0) showListMessage(words.noMatch);
    else { listMessage.hidden=true; listMessage.classList.remove("error"); }
  }
  async function loadMembers() {
    if(!client||!listMessage) return;
    if(refreshButton) refreshButton.disabled=true;
    showListMessage(t().membersLoading);
    const {data,error,count}=await client.from("profiles")
      .select("id, full_name, role, account_status",{count:"exact"})
      .eq("role","member")
      .order("full_name",{ascending:true})
      .limit(100);
    if(refreshButton) refreshButton.disabled=false;
    if(error) {
      memberRows=[];
      tableBody?.replaceChildren();
      showListMessage(t().memberLoadError+" ("+error.message+")",true);
      return;
    }
    memberRows=data||[];
    const countNode=dashboard?.querySelector(".admin-stats article:first-child strong");
    if(countNode) countNode.textContent=String(count??memberRows.length);
    renderMemberRows();
  }

  function showAdvertiserMessage(message,isError=false){const node=document.querySelector("#advertiserListMessage");if(!node)return;node.textContent=message;node.hidden=false;node.classList.toggle("error",isError);}
  function renderAdvertisers(){
    const body=document.querySelector("#advertiserTableBody");if(!body)return;body.replaceChildren();const w=t();
    advertiserRows.forEach(row=>{const tr=document.createElement("tr");
      [row.business_name,row.owner_name,row.phone].forEach(value=>{const td=document.createElement("td");td.textContent=value||"—";tr.append(td)});
      const status=document.createElement("td");status.textContent=row.status==="approved"?w.approvedApp:row.status==="rejected"?w.rejectedApp:w.pendingApp;tr.append(status);
      const actions=document.createElement("td");
      if(row.status==="pending"){
        const yes=document.createElement("button");yes.type="button";yes.className="secondary-button";yes.textContent=w.approve;yes.addEventListener("click",()=>reviewAdvertiser(row.id,"approved"));
        const no=document.createElement("button");no.type="button";no.className="secondary-button";no.textContent=w.reject;no.addEventListener("click",()=>reviewAdvertiser(row.id,"rejected"));
        actions.append(yes,no);
      } else actions.textContent="—";
      tr.append(actions);body.append(tr);
    });
    if(!advertiserRows.length)showAdvertiserMessage(w.appNone);else{const n=document.querySelector("#advertiserListMessage");n.hidden=true;}
  }
  async function loadAdvertisers(){
    const button=document.querySelector("#refreshAdvertisers");if(button)button.disabled=true;showAdvertiserMessage(t().appLoading);
    const {data,error}=await client.from("advertiser_applications").select("id,user_id,business_name,owner_name,phone,activity_type,status,rejection_reason,created_at").order("created_at",{ascending:false}).limit(100);
    if(button)button.disabled=false;
    if(error){advertiserRows=[];renderAdvertisers();showAdvertiserMessage(t().appError+" ("+error.message+")",true);return;}
    advertiserRows=data||[];renderAdvertisers();
  }
  async function reviewAdvertiser(id,status){
    let reason=null;if(status==="rejected"){reason=window.prompt(t().rejectReason)||"";}
    const {error}=await client.from("advertiser_applications").update({status,rejection_reason:status==="rejected"?reason:null}).eq("id",id);
    if(error){showAdvertiserMessage(t().appError+" ("+error.message+")",true);return;}
    showAdvertiserMessage(t().reviewed);await loadAdvertisers();
  }

  async function render(user) {
    const currentRender = ++renderVersion;
    if(!dashboard) return;
    dashboard.hidden=true;
    if(memberDashboard) memberDashboard.hidden=!user;
    if(authSection) authSection.hidden=!!user;
    if(!user||!client) return;
    const {data,error}=await client.from("profiles").select("role, account_status").eq("id",user.id).maybeSingle();
    if(currentRender !== renderVersion) return;
    if(error) {
      if(memberDashboard) memberDashboard.hidden=true;
      if(authSection) authSection.hidden=false;
      const message=dashboard.querySelector("#adminAccessMessage");
      message.textContent=t().loadError;message.hidden=false;return;
    }
    if(data?.role==="super_admin"&&data?.account_status==="active") {
      if(memberDashboard) memberDashboard.hidden=true;
      if(authSection) authSection.hidden=true;
      dashboard.hidden=false;
      dashboard.querySelector("#adminEmail").textContent=user.email||"";
      dashboard.querySelector("#adminAccessMessage").hidden=true;
      translate();
      loadMembers();
      loadAdvertisers();
    } else {
      dashboard.hidden=true;
      if(memberDashboard) memberDashboard.hidden=false;
      if(authSection) authSection.hidden=true;
    }
  }
  language?.addEventListener("change",translate);
  searchInput?.addEventListener("input",renderMemberRows);
  statusFilter?.addEventListener("change",renderMemberRows);
  refreshButton?.addEventListener("click",loadMembers);
  document.querySelector("#refreshAdvertisers")?.addEventListener("click",loadAdvertisers);
  signOut?.addEventListener("click",async()=>{
    if(!client)return;
    signOut.disabled=true;
    const {error}=await client.auth.signOut();
    signOut.disabled=false;
    if(error) {const message=dashboard.querySelector("#adminAccessMessage");message.textContent=error.message;message.hidden=false;}
  });
  if(client) {
    // INITIAL_SESSION sy SIGNED_IN no mitantana ny routing; ialana ny getSession() faharoa izay mety hamerina state taloha.
    client.auth.onAuthStateChange((_event,session)=>render(session?.user||null));
  }
})();