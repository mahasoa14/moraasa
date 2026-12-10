(() => {
  const client = window.moraasaSupabase;
  const dashboard = document.querySelector("#adminDashboard");
  const memberDashboard = document.querySelector("#memberDashboard");
  const authSection = document.querySelector(".auth-section");
  const signOut = document.querySelector("#adminSignOut");
  const language = document.querySelector("#language");

  const copy = {
    mg: {
      label: "Foibe fitantanana", title: "Dashboard Super Admin",
      welcome: "Tongasoa, Super Administrateur",
      intro: "Eto no hitantanana ny MoraAsa manontolo. Ity no kinova voalohany amin'ny dashboard.",
      members: "Mpikambana", advertisers: "Annonceurs", tasks: "Asa", proofs: "Porofo miandry",
      pending: "Hamboarina amin'ny dingana manaraka",
      modules: "Sampana hotantanana",
      moduleMembers: "Fitantanana mpikambana",
      moduleAdvertisers: "Fitantanana annonceurs",
      moduleTasks: "Famoronana sy fanaraha-maso asa",
      moduleProofs: "Fanamarinana porofo",
      moduleRewards: "Valisoa sy retrait",
      note: "Tsy mbola misy asa na valisoa azo tantanana eto. Hampifandraisina tsikelikely amin'ny database ireo sampana ireo.",
      signOut: "Hivoaka",
      denied: "Tsy manana zo Super Admin ity kaonty ity.",
      loadError: "Tsy afaka nanamarina ny andraikitry ny kaonty. Hamarino ny fifandraisana sy ny fahazoan-dalana Supabase."
    },
    fr: {
      label: "Centre d'administration", title: "Tableau de bord Super Admin",
      welcome: "Bienvenue, Super Administrateur",
      intro: "Gérez ici l'ensemble de MoraAsa. Il s'agit de la première version du tableau de bord.",
      members: "Membres", advertisers: "Annonceurs", tasks: "Tâches", proofs: "Preuves en attente",
      pending: "À développer à l'étape suivante",
      modules: "Modules de gestion",
      moduleMembers: "Gestion des membres",
      moduleAdvertisers: "Gestion des annonceurs",
      moduleTasks: "Création et suivi des tâches",
      moduleProofs: "Vérification des preuves",
      moduleRewards: "Récompenses et retraits",
      note: "Aucune tâche ni récompense ne peut encore être gérée ici. Ces modules seront reliés progressivement à la base de données.",
      signOut: "Déconnexion",
      denied: "Ce compte ne possède pas le rôle Super Admin.",
      loadError: "Impossible de vérifier le rôle du compte. Vérifiez la connexion et les autorisations Supabase."
    },
    en: {
      label: "Administration", title: "Super Admin Dashboard",
      welcome: "Welcome, Super Administrator",
      intro: "Manage the MoraAsa platform here. This is the first version of the dashboard.",
      members: "Members", advertisers: "Advertisers", tasks: "Tasks", proofs: "Pending proofs",
      pending: "Coming in a later step",
      modules: "Management modules",
      moduleMembers: "Member management",
      moduleAdvertisers: "Advertiser management",
      moduleTasks: "Task creation and monitoring",
      moduleProofs: "Proof review",
      moduleRewards: "Rewards and withdrawals",
      note: "Tasks and rewards cannot be managed here yet. These modules will be connected to the database step by step.",
      signOut: "Sign out",
      denied: "This account does not have the Super Admin role.",
      loadError: "Could not verify this account's role. Check the connection and Supabase permissions."
    }
  };

  function translate() {
    const t = copy[language?.value] || copy.mg;
    dashboard?.querySelectorAll("[data-admin-i18n]").forEach((node) => {
      const key = node.dataset.adminI18n;
      if (t[key]) node.textContent = t[key];
    });
  }

  async function render(user) {
    if (!dashboard) return;
    dashboard.hidden = true;
    if (memberDashboard) memberDashboard.hidden = !user;
    if (authSection) authSection.hidden = !!user;
    if (!user || !client) return;

    const { data, error } = await client
      .from("profiles")
      .select("role, account_status")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      if (memberDashboard) memberDashboard.hidden = true;
      if (authSection) authSection.hidden = false;
      const message = dashboard.querySelector("#adminAccessMessage");
      message.textContent = copy[language?.value || "mg"].loadError;
      message.hidden = false;
      return;
    }

    if (data?.role === "super_admin" && data?.account_status === "active") {
      if (memberDashboard) memberDashboard.hidden = true;
      if (authSection) authSection.hidden = true;
      dashboard.hidden = false;
      dashboard.querySelector("#adminEmail").textContent = user.email || "";
      dashboard.querySelector("#adminAccessMessage").hidden = true;
      translate();
    } else {
      if (memberDashboard) memberDashboard.hidden = true;
      if (authSection) authSection.hidden = false;
      const message = dashboard.querySelector("#adminAccessMessage");
      message.textContent = copy[language?.value || "mg"].denied;
      message.hidden = false;
    }
  }

  language?.addEventListener("change", translate);
  signOut?.addEventListener("click", async () => {
    if (!client) return;
    signOut.disabled = true;
    const { error } = await client.auth.signOut();
    signOut.disabled = false;
    if (error) {
      const message = dashboard.querySelector("#adminAccessMessage");
      message.textContent = error.message;
      message.hidden = false;
    }
  });

  if (client) {
    client.auth.getSession().then(({ data }) => render(data?.session?.user || null));
    client.auth.onAuthStateChange((_event, session) => render(session?.user || null));
  }
})();