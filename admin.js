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
  const deleteTestMembersButton = document.querySelector("#deleteTestMembers");
  let memberRows = [];
  let renderVersion = 0;
  let advertiserRows = [];
  let campaignRows = [];
  let activeAdminId = null;

  const copy = {
    mg: {
      label:"Foibe fitantanana",title:"Dashboard Super Admin",welcome:"Tongasoa, Super Administrateur",
      intro:"Eto no hitantanana ny MoraAsa manontolo. Ity no kinova voalohany amin'ny dashboard.",
      members:"Mpikambana",advertisers:"Annonceurs",tasks:"Asa",proofs:"Porofo miandry",statsLive:"Isan'ny voarakitra",statsApproved:"Nankatoavina",statsPending:"Miandry fanamarinana",
      pending:"Hamboarina amin'ny dingana manaraka",modules:"Sampana hotantanana",
      moduleMembers:"Fitantanana mpikambana",moduleAdvertisers:"Fitantanana annonceurs",
      moduleTasks:"Famoronana sy fanaraha-maso asa",moduleProofs:"Fanamarinana porofo",
      moduleRewards:"Valisoa sy retrait",note:"Ny lisitra sy ny antontan'isa eto ambany dia alaina avy amin'ny database. Raha mbola tsy misy zavatra aseho dia mety mbola tsy nisy angona voarakitra.",
      signOut:"Hivoaka",denied:"Tsy manana zo Super Admin ity kaonty ity.",
      loadError:"Tsy afaka nanamarina ny andraikitry ny kaonty. Hamarino ny fifandraisana sy ny fahazoan-dalana Supabase.",
      memberListTitle:"Lisitry ny mpikambana",memberListIntro:"Mpikambana voasoratra ao amin'ny MoraAsa.",
      refresh:"Havaozy",filterAll:"Sata rehetra",filterActive:"Mavitrika",filterInactive:"Tsy mavitrika",
      memberName:"Anarana",memberStatus:"Satan'ny kaonty",membersLoading:"Ampidirina ny lisitra...",
      memberLimit:"Mpikambana 100 farafahabetsany no aseho eto isaky ny fangatahana.",
      noMembers:"Mbola tsy misy mpikambana hita.",noMatch:"Tsy misy mifanaraka amin'ny fikarohana.",
      memberLoadError:"Tsy afaka naka ny lisitry ny mpikambana. Mety tsy ampy ny fahazoan-dalana mamaky profiles.",
      active:"Mavitrika",inactive:"Tsy mavitrika",unknown:"Tsy fantatra",unnamed:"Tsy misy anarana",advertiserListTitle:"Fangatahana ho Annonceur",advertiserListIntro:"Jereo sy diniho ny fangatahana nalefan'ny mpikambana.",appLoading:"Ampidirina ny fangatahana...",appNone:"Tsy mbola misy fangatahana.",appError:"Tsy afaka naka ny fangatahana.",approve:"Ankatoavy",reject:"Lavina",business:"Orinasa / activité",owner:"Tompon'andraikitra",phone:"Finday",activity:"Karazana activité",appStatus:"Sata",pendingApp:"Miandry",approvedApp:"Nankatoavina",rejectedApp:"Nolavina",reviewed:"Voatahiry ny fanapahan-kevitra.",rejectReason:"Antony fandavana (tsy voatery):",
      campaignTitle:"Fampielezan-kevitra",campaignIntro:"",campaignReviewTitle:"Fanamarinana fampielezan-kevitra",campaignReviewIntro:"Jereo ny vidéo sy ny fandoavana. Ny Super Admin no mankasitraka alohan’ny hampandehanana ny campagne.",campaignVideo:"Vidéo",campaignVideoView:"Jereo",campaignVideoMissing:"Tsy misy vidéo",campaignName:"Anaran'ny campagne",campaignDescription:"Fanazavana sy toromarika",campaignBudget:"Tetibola (Ar)",campaignReward:"Valisoa isaky ny asa (Ar)",campaignCreate:"Tehirizo ny campagne",campaignStatus:"Sata",campaignLoading:"Ampidirina ny campagnes...",campaignNone:"Tsy mbola misy campagne.",campaignSaved:"Voatahiry ny campagne ary miandry fanamarinana ny famatsiam-bola.",campaignError:"Tsy nahomby ny fitahirizana na famakiana campagne: ",campaignPending:"Miandry",campaignActive:"Mavitrika",campaignPaused:"Niato",campaignCompleted:"Vita",campaignRejected:"Nolavina",
      campaignAction:"Hetsika",campaignActivate:"Alefa",campaignPause:"Atsaharo",campaignResume:"Tohizo",campaignActivateConfirm:"Efa nohamarininao ivelan'ny MoraAsa ve fa voaray ny fandoavam-bola? Raha eny vao alefa ny campagne.",campaignUpdated:"Novaina ny satan'ny campagne.",campaignUpdateError:"Tsy afaka nanova ny sata: ",campaignFundingWarning:"Aza alefa raha tsy efa voamarina ny fandoavam-bola.",campaignDelete:"Fafao",campaignDeleteConfirm:"Hamafa ilay campagne Fitsapana MoraAsa manana tetibola 100 000 Ar ve ianao? Tsy azo averina ity hetsika ity.",campaignDeleteBlocked:"Tsy azo fafana ity campagne ity satria efa misy asa mifandray aminy.",campaignDeleteDone:"Voafafa ilay campagne 100 000 Ar.",campaignDeleteError:"Tsy afaka namafa ilay campagne: ",taskCampaign:"Campagne mavitrika",taskNoActiveCampaigns:"Tsy mbola misy campagne mavitrika. Alefaso aloha ny campagne rehefa voamarina ny famatsiam-bola.",taskAdminTitle:"Fanaraha-maso asa sy vidéo",taskAdminIntro:"Ny asa dia foronin’ny rafitra rehefa mamita vidéo sy mandefa réaction ny mpikambana.",taskTitle:"Lohatenin’ny asa",taskInstructions:"Toromarika momba ny asa",taskMember:"Mpikambana",taskEveryone:"Mpikambana rehetra",taskReward:"Valisoa (Ar)",taskCreate:"Avoahy ny asa",taskLoading:"Ampidirina ny asa...",taskNone:"Mbola tsy misy asa navoaka.",taskSaved:"Voatahiry ary navoaka ho an’ny mpikambana rehetra ny asa.",taskError:"Tsy nahomby ny fitahirizana na famakiana asa: ",taskMemberLoadError:"Tsy afaka naka ny lisitry ny mpikambana mavitrika: ",
      rewardTitle:"Fitantanana valisoa",rewardIntro:"Jereo ny valisoa voarakitra ao amin’ny kaontin’ny mpikambana.",rewardAmount:"Vola (Ar)",rewardLoading:"Ampidirina ny valisoa...",rewardNone:"Mbola tsy misy valisoa voarakitra.",rewardError:"Tsy afaka naka valisoa: ",rewardTotal:"Fitambaran’ny valisoa voarakitra",proofReviewTitle:"Fanamarinana porofo",proofReviewIntro:"Jereo ny porofo nalefan’ny mpikambana ary ankatoavy na lavina.",proofLoading:"Ampidirina ny porofo...",proofNone:"Mbola tsy misy porofo miandry.",proofError:"Tsy afaka naka porofo: ",proofTask:"ID asa",proofMember:"ID mpikambana",proofContent:"Porofo",proofDate:"Daty",proofStatus:"Sata",proofPending:"Miandry",proofApproved:"Nankatoavina",proofRejected:"Nolavina",proofApprove:"Ankatoavy",proofReject:"Lavina",proofUpdated:"Voatahiry ny fanapahan-kevitra.",proofUpdateError:"Tsy afaka nanova ny sata: ",proofConfirm:"Hamarino tsara ny porofo alohan’ny hanapahana hevitra.",proofRewardRetry:"Hamarino / avereno ny valisoa",withdrawAdminTitle:"Fangatahana retrait",withdrawAdminIntro:"Diniho ny fangatahana ary raketo ny fandoavana rehefa vita.",withdrawAdminLoading:"Ampidirina ny fangatahana retrait...",withdrawAdminNone:"Tsy mbola misy fangatahana retrait.",withdrawAdminError:"Tsy afaka naka fangatahana retrait: ",withdrawAdminStatus:"Sata",withdrawAdminApprove:"Ankatoavy",withdrawAdminReject:"Lavina",withdrawAdminPaid:"Mariho fa voaloa",withdrawAdminReference:"Référence de paiement (tsy maintsy fenoina): ",withdrawAdminReferenceRequired:"Ampidiro ny référence de paiement alohan’ny hanamarihana azy ho voaloa.",withdrawAdminReason:"Antony fandavana (tsy voatery): ",withdrawAdminUpdated:"Nohavaozina ny fangatahana retrait.",withdrawAdminUpdateError:"Tsy afaka nanova ny fangatahana: "
    },
    fr: {
      label:"Centre d'administration",title:"Tableau de bord Super Admin",welcome:"Bienvenue, Super Administrateur",
      intro:"Gérez ici l'ensemble de MoraAsa. Il s'agit de la première version du tableau de bord.",
      members:"Membres",advertisers:"Annonceurs",tasks:"Tâches",proofs:"Preuves en attente",statsLive:"Total enregistré",statsApproved:"Approuvés",statsPending:"En attente de vérification",
      pending:"À développer à l'étape suivante",modules:"Modules de gestion",
      moduleMembers:"Gestion des membres",moduleAdvertisers:"Gestion des annonceurs",
      moduleTasks:"Création et suivi des tâches",moduleProofs:"Vérification des preuves",
      moduleRewards:"Récompenses et retraits",note:"Les listes et statistiques ci-dessous proviennent de la base de données. Une liste vide signifie qu’aucune donnée correspondante n’est encore enregistrée.",
      signOut:"Déconnexion",denied:"Ce compte ne possède pas le rôle Super Admin.",
      loadError:"Impossible de vérifier le rôle du compte.",
      memberListTitle:"Liste des membres",memberListIntro:"Membres inscrits sur MoraAsa.",
      refresh:"Actualiser",filterAll:"Tous les statuts",filterActive:"Actif",filterInactive:"Inactif",
      memberName:"Nom",memberStatus:"Statut du compte",membersLoading:"Chargement de la liste...",
      memberLimit:"Jusqu'à 100 membres affichés par demande.",noMembers:"Aucun membre trouvé.",
      noMatch:"Aucun résultat correspondant.",memberLoadError:"Impossible de charger les membres. Vérifiez les autorisations de lecture des profils.",
      active:"Actif",inactive:"Inactif",unknown:"Inconnu",unnamed:"Sans nom",advertiserListTitle:"Demandes annonceur",advertiserListIntro:"Consultez et examinez les demandes envoyées par les membres.",appLoading:"Chargement des demandes...",appNone:"Aucune demande pour le moment.",appError:"Impossible de charger les demandes.",approve:"Approuver",reject:"Refuser",business:"Entreprise / activité",owner:"Responsable",phone:"Téléphone",activity:"Type d'activité",appStatus:"Statut",pendingApp:"En attente",approvedApp:"Approuvée",rejectedApp:"Refusée",reviewed:"Décision enregistrée.",rejectReason:"Motif du refus (facultatif) :",
      campaignTitle:"Campagnes",campaignIntro:"",campaignReviewTitle:"Vérification des campagnes",campaignReviewIntro:"Consultez la vidéo et le paiement. Le Super Admin valide avant l’activation.",campaignVideo:"Vidéo",campaignVideoView:"Voir",campaignVideoMissing:"Vidéo absente",campaignName:"Nom de la campagne",campaignDescription:"Description et consignes",campaignBudget:"Budget (Ar)",campaignReward:"Récompense par tâche (Ar)",campaignCreate:"Enregistrer la campagne",campaignStatus:"Statut",campaignLoading:"Chargement des campagnes...",campaignNone:"Aucune campagne pour le moment.",campaignSaved:"Campagne enregistrée, en attente de vérification du financement.",campaignError:"Impossible d’enregistrer ou de charger la campagne : ",campaignPending:"En attente",campaignActive:"Active",campaignPaused:"En pause",campaignCompleted:"Terminée",campaignRejected:"Refusée",
      campaignAction:"Action",campaignActivate:"Activer",campaignPause:"Mettre en pause",campaignResume:"Reprendre",campaignActivateConfirm:"Avez-vous vérifié en dehors de MoraAsa que le paiement a bien été reçu ? N'activez la campagne que si oui.",campaignUpdated:"Statut de la campagne mis à jour.",campaignUpdateError:"Impossible de modifier le statut : ",campaignFundingWarning:"N'activez pas avant d'avoir vérifié le paiement.",campaignDelete:"Supprimer",campaignDeleteConfirm:"Supprimer la campagne Fitsapana MoraAsa avec un budget de 100 000 Ar ? Cette action est irréversible.",campaignDeleteBlocked:"Cette campagne ne peut pas être supprimée car des tâches y sont déjà liées.",campaignDeleteDone:"La campagne de 100 000 Ar a été supprimée.",campaignDeleteError:"Impossible de supprimer la campagne : ",taskCampaign:"Campagne active",taskNoActiveCampaigns:"Aucune campagne active. Activez une campagne après vérification de son financement.",taskAdminTitle:"Suivi des tâches et vidéos",taskAdminIntro:"Les tâches sont créées automatiquement lorsqu’un membre termine une vidéo et envoie sa réaction.",taskTitle:"Titre de la tâche",taskInstructions:"Consignes de la tâche",taskMember:"Membre",taskEveryone:"Tous les membres",taskReward:"Récompense (Ar)",taskCreate:"Publier la tâche",taskLoading:"Chargement des tâches...",taskNone:"Aucune tâche publiée pour le moment.",taskSaved:"Tâche enregistrée et publiée pour tous les membres.",taskError:"Impossible d’enregistrer ou de charger les tâches : ",taskMemberLoadError:"Impossible de charger les membres actifs : ",
      rewardTitle:"Registre des récompenses",rewardIntro:"Consultez les récompenses enregistrées pour les membres.",rewardAmount:"Montant (Ar)",rewardLoading:"Chargement des récompenses...",rewardNone:"Aucune récompense enregistrée.",rewardError:"Impossible de charger les récompenses : ",rewardTotal:"Total des récompenses enregistrées",proofReviewTitle:"Vérification des preuves",proofReviewIntro:"Consultez les preuves envoyées et approuvez-les ou refusez-les.",proofLoading:"Chargement des preuves...",proofNone:"Aucune preuve en attente.",proofError:"Impossible de charger les preuves : ",proofTask:"ID tâche",proofMember:"ID membre",proofContent:"Preuve",proofDate:"Date",proofStatus:"Statut",proofPending:"En attente",proofApproved:"Approuvée",proofRejected:"Refusée",proofApprove:"Approuver",proofReject:"Refuser",proofUpdated:"Décision enregistrée.",proofUpdateError:"Impossible de modifier le statut : ",proofConfirm:"Vérifiez soigneusement la preuve avant de prendre une décision.",proofRewardRetry:"Vérifier / réessayer la récompense",withdrawAdminTitle:"Demandes de retrait",withdrawAdminIntro:"Examinez les demandes et enregistrez le paiement une fois effectué.",withdrawAdminLoading:"Chargement des demandes de retrait...",withdrawAdminNone:"Aucune demande de retrait.",withdrawAdminError:"Impossible de charger les retraits : ",withdrawAdminStatus:"Statut",withdrawAdminApprove:"Approuver",withdrawAdminReject:"Refuser",withdrawAdminPaid:"Marquer comme payé",withdrawAdminReference:"Référence de paiement (obligatoire) : ",withdrawAdminReferenceRequired:"Saisissez la référence de paiement avant de marquer le retrait comme payé.",withdrawAdminReason:"Motif du refus (facultatif) : ",withdrawAdminUpdated:"Demande de retrait mise à jour.",withdrawAdminUpdateError:"Impossible de modifier la demande : "
    },
    en: {
      label:"Administration",title:"Super Admin Dashboard",welcome:"Welcome, Super Administrator",
      intro:"Manage the MoraAsa platform here. This is the first version of the dashboard.",
      members:"Members",advertisers:"Advertisers",tasks:"Tasks",proofs:"Pending proofs",statsLive:"Recorded total",statsApproved:"Approved",statsPending:"Awaiting review",
      pending:"Coming in a later step",modules:"Management modules",
      moduleMembers:"Member management",moduleAdvertisers:"Advertiser management",
      moduleTasks:"Task creation and monitoring",moduleProofs:"Proof review",
      moduleRewards:"Rewards and withdrawals",note:"The lists and statistics below are loaded from the database. An empty list means no matching records have been saved yet.",
      signOut:"Sign out",denied:"This account does not have the Super Admin role.",
      loadError:"Could not verify this account's role.",
      memberListTitle:"Member list",memberListIntro:"Members registered on MoraAsa.",
      refresh:"Refresh",filterAll:"All statuses",filterActive:"Active",filterInactive:"Inactive",
      memberName:"Name",memberStatus:"Account status",membersLoading:"Loading members...",
      memberLimit:"Up to 100 members are shown per request.",noMembers:"No members found.",
      noMatch:"No matching results.",memberLoadError:"Could not load members. Check profile read permissions.",
      active:"Active",inactive:"Inactive",unknown:"Unknown",unnamed:"Unnamed",advertiserListTitle:"Advertiser applications",advertiserListIntro:"Review applications submitted by members.",appLoading:"Loading applications...",appNone:"No applications yet.",appError:"Could not load applications.",approve:"Approve",reject:"Reject",business:"Business / activity",owner:"Contact person",phone:"Phone",activity:"Activity type",appStatus:"Status",pendingApp:"Pending",approvedApp:"Approved",rejectedApp:"Rejected",reviewed:"Decision saved.",rejectReason:"Reason for rejection (optional):",
      campaignTitle:"Campaigns",campaignIntro:"",campaignReviewTitle:"Campaign review",campaignReviewIntro:"Review the video and payment. The Super Admin approves before activation.",campaignVideo:"Video",campaignVideoView:"Watch",campaignVideoMissing:"No video",campaignName:"Campaign name",campaignDescription:"Description and instructions",campaignBudget:"Budget (Ar)",campaignReward:"Reward per task (Ar)",campaignCreate:"Save campaign",campaignStatus:"Status",campaignLoading:"Loading campaigns...",campaignNone:"No campaigns yet.",campaignSaved:"Campaign saved and awaiting funding verification.",campaignError:"Could not save or load campaign: ",campaignPending:"Pending",campaignActive:"Active",campaignPaused:"Paused",campaignCompleted:"Completed",campaignRejected:"Rejected",
      campaignAction:"Action",campaignActivate:"Activate",campaignPause:"Pause",campaignResume:"Resume",campaignActivateConfirm:"Have you verified outside MoraAsa that payment has been received? Activate the campaign only if yes.",campaignUpdated:"Campaign status updated.",campaignUpdateError:"Could not update status: ",campaignFundingWarning:"Do not activate until payment has been verified.",campaignDelete:"Delete",campaignDeleteConfirm:"Delete the Fitsapana MoraAsa campaign with a 100,000 Ar budget? This action cannot be undone.",campaignDeleteBlocked:"This campaign cannot be deleted because tasks are already linked to it.",campaignDeleteDone:"The 100,000 Ar campaign was deleted.",campaignDeleteError:"Could not delete campaign: ",taskCampaign:"Active campaign",taskNoActiveCampaigns:"There is no active campaign. Activate a campaign after verifying its funding.",taskAdminTitle:"Task and video monitoring",taskAdminIntro:"Tasks are created automatically when a member finishes a video and submits a reaction.",taskTitle:"Task title",taskInstructions:"Task instructions",taskMember:"Member",taskEveryone:"All members",taskReward:"Reward (Ar)",taskCreate:"Publish task",taskLoading:"Loading tasks...",taskNone:"No tasks published yet.",taskSaved:"Task saved and published for all members.",taskError:"Could not save or load tasks: ",taskMemberLoadError:"Could not load active members: ",
      rewardTitle:"Rewards ledger",rewardIntro:"View rewards recorded for members.",rewardAmount:"Amount (Ar)",rewardLoading:"Loading rewards...",rewardNone:"No rewards recorded yet.",rewardError:"Could not load rewards: ",rewardTotal:"Total recorded rewards",proofReviewTitle:"Proof review",proofReviewIntro:"Review submitted proof and approve or reject it.",proofLoading:"Loading proofs...",proofNone:"No pending proofs.",proofError:"Could not load proofs: ",proofTask:"Task ID",proofMember:"Member ID",proofContent:"Proof",proofDate:"Date",proofStatus:"Status",proofPending:"Pending",proofApproved:"Approved",proofRejected:"Rejected",proofApprove:"Approve",proofReject:"Reject",proofUpdated:"Decision saved.",proofUpdateError:"Could not update status: ",proofConfirm:"Review the proof carefully before making a decision.",proofRewardRetry:"Check / retry reward credit",withdrawAdminTitle:"Withdrawal requests",withdrawAdminIntro:"Review requests and record payment after the transfer is completed.",withdrawAdminLoading:"Loading withdrawal requests...",withdrawAdminNone:"No withdrawal requests yet.",withdrawAdminError:"Could not load withdrawals: ",withdrawAdminStatus:"Status",withdrawAdminApprove:"Approve",withdrawAdminReject:"Reject",withdrawAdminPaid:"Mark as paid",withdrawAdminReference:"Payment reference (required): ",withdrawAdminReferenceRequired:"Enter the payment reference before marking the withdrawal as paid.",withdrawAdminReason:"Rejection reason (optional): ",withdrawAdminUpdated:"Withdrawal request updated.",withdrawAdminUpdateError:"Could not update request: "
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
  function setAdminStat(id,value){
    const node=document.querySelector("#"+id);
    if(node)node.textContent=String(value);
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
      state.append(pill);
      const actions=document.createElement("td");
      const remove=document.createElement("button");
      remove.type="button";remove.className="secondary-button";remove.textContent="Fafao";
      remove.addEventListener("click",()=>deleteManagedAccount({id:row.id,label:row.full_name||words.unnamed},remove));
      actions.append(remove);
      const reset=document.createElement("button");
      reset.type="button";reset.className="secondary-button";
      reset.textContent="Hanova tenimiafina";
      reset.addEventListener("click",()=>resetMemberPassword(row,reset));
      actions.append(reset);
      tr.append(name,id,state,actions);tableBody.append(tr);
    });
    if(memberRows.length===0) showListMessage(words.noMembers);
    else if(filtered.length===0) showListMessage(words.noMatch);
    else { listMessage.hidden=true; listMessage.classList.remove("error"); }
  }
  async function resetMemberPassword(row,button){
    if(!client||!activeAdminId)return;
    const label=row.full_name||"ity mpikambana ity";
    if(!window.confirm("Hanova ny tenimiafin'i "+label+" ve ianao? Hamarino aloha fa io olona io no nangataka fanampiana."))return;
    let newPassword=window.prompt("Ampidiro ny tenimiafina vonjimaika vaovao (8–72 tarehintsoratra). Aza ampiasaina amin'ny kaonty hafa.");
    if(newPassword===null)return;
    if(newPassword.length<8||newPassword.length>72){
      showListMessage("Tokony ho 8–72 tarehintsoratra ny tenimiafina vaovao.",true);return;
    }
    const confirmation=window.prompt("Ampidiro fanindroany ilay tenimiafina vaovao hanamarinana azy.");
    if(confirmation===null)return;
    if(newPassword!==confirmation){
      newPassword="";showListMessage("Tsy mitovy ny tenimiafina roa nampidirina.",true);return;
    }
    button.disabled=true;
    showListMessage("Ovaina ny tenimiafin'i "+label+"...");
    try{
      const {data,error}=await client.functions.invoke("admin-reset-member-password",{
        body:{user_id:row.id,new_password:newPassword}
      });
      if(error){
        let detail=error.message||"Hadisoana tsy fantatra.";
        try{const response=error.context;if(response&&typeof response.clone==="function"){const payload=await response.clone().json();detail=payload?.error||payload?.message||detail;}}catch(_){}
        throw new Error(detail);
      }
      if(data?.error)throw new Error(data.error);
      showListMessage("Vita ny fanovana tenimiafin'i "+label+". Ampitao amin'ny tompony amin'ny fomba azo antoka ilay tenimiafina vaovao; aza alefa amin'olona hafa.");
    }catch(error){
      showListMessage("Tsy nahomby ny fanovana tenimiafina: "+(error?.message||"Hadisoana tsy fantatra."),true);
    }finally{
      newPassword="";
      button.disabled=false;
    }
  }

  async function deleteManagedAccount(account,button){
    if(!client||!activeAdminId||!account?.id)return;
    if(!window.confirm("Hamafa tanteraka ny kaonty "+account.label+" ve ianao? Tsy azo averina ity hetsika ity."))return;
    const phrase=window.prompt("Soraty FAFAO mba hanamafisana ny famafana ny kaonty "+account.label+".");
    if(phrase!=="FAFAO"){showListMessage("Nofoanana ny famafana.",true);return;}
    if(button)button.disabled=true;
    showListMessage("Eo am-panamarinana sy famafana ny kaonty...");
    try{
      const {data,error}=await client.functions.invoke("admin-delete-account",{body:{user_id:account.id}});
      if(error){
        let detail=error.message||"Hadisoana tsy fantatra.";
        try{const response=error.context;if(response&&typeof response.clone==="function"){const payload=await response.clone().json();detail=payload?.error||payload?.message||detail;}}catch(_){}
        throw new Error(detail);
      }
      if(data?.error||data?.ok!==true)throw new Error(data?.error||"Tsy voamarina ny fahombiazan'ny famafana.");
      showListMessage(data.message||"Voafafa ny kaonty.");
      await Promise.all([loadMembers(),loadAdvertisers()]);
    }catch(error){
      showListMessage("Tsy nahomby ny famafana: "+(error?.message||"Hadisoana tsy fantatra."),true);
    }finally{if(button)button.disabled=false;}
  }

  async function invokeTestMemberCleanup(dryRun){
    const {data,error}=await client.functions.invoke("admin-delete-test-members",{
      body:{confirmation:"FAFAO_MPIKAMBANA_FITSAPANA",dry_run:dryRun}
    });
    if(error){
      let detail=error.message||"Hadisoana tsy fantatra.";
      try{
        const response=error.context;
        if(response&&typeof response.clone==="function"){
          const payload=await response.clone().json();
          detail=payload?.error||payload?.message||detail;
          if(payload?.diagnostic)detail+=" ("+JSON.stringify(payload.diagnostic)+")";
        }
      }catch(_){}
      throw new Error(detail);
    }
    if(data?.error)throw new Error(data.error);
    return data;
  }

  async function deleteAllTestMembers(){
    if(!client||!activeAdminId||!deleteTestMembersButton)return;
    const first=window.confirm("Hamafa ny kaonty MPikambana rehetra (role=member) ve ianao? Voafafa miaraka amin'izany ny mombamomba azy sy ny angona mifamatotra aminy. Tsy azo averina ity hetsika ity. Tsy voakitika ny Super Admin, Annonceurs, campagnes ary VIP.");
    if(!first)return;
    const phrase=window.prompt("Mba hanamafisana, soraty marina ity teny ity: FAFAO_MPIKAMBANA_FITSAPANA");
    if(phrase!=="FAFAO_MPIKAMBANA_FITSAPANA") {
      showListMessage("Nofoanana ny famafana: tsy nifanaraka ny fanamafisana.",true);
      return;
    }
    deleteTestMembersButton.disabled=true;
    showListMessage("Hamarinin'ny rafitra aloha ny zo Super Admin. Tsy mbola misy kaonty voafafa...");
    try{
      const check=await invokeTestMemberCleanup(true);
      if(check?.dry_run!==true||check?.ok!==true)throw new Error("Tsy nahomby ny fanamarinana mialoha. Tsy nisy kaonty voafafa.");
      const eligible=Number(check.eligible||0);
      if(!window.confirm("Voamarina ny zo Super Admin. Kaonty mpikambana "+eligible+" no ho voafafa. Tohizana ve?")) {
        showListMessage("Nofoanana ny famafana. Tsy nisy kaonty voafafa.");
        return;
      }
      showListMessage("Voamarina ny zo. Eo am-panatanterahana ny famafana...");
      const result=await invokeTestMemberCleanup(false);
      showListMessage((result?.message||"Vita.")+" Isany voafafa: "+(result?.deleted??0)+".");
      await loadMembers();
    }catch(error){
      showListMessage("Tsy nahomby ny fanamarinana/famafana: "+(error?.message||"Hadisoana tsy fantatra.")+". Tsy nisy famafana raha tsy nandalo ny fanamarinana mialoha.",true);
    }finally{
      deleteTestMembersButton.disabled=false;
    }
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
    setAdminStat("adminStatMembers",count??memberRows.length);
    renderMemberRows();
  }

  function showAdvertiserMessage(message,isError=false){const node=document.querySelector("#advertiserListMessage");if(!node)return;node.textContent=message;node.hidden=false;node.classList.toggle("error",isError);}
  function renderAdvertisers(){
    const body=document.querySelector("#advertiserTableBody");if(!body)return;body.replaceChildren();const w=t();
    advertiserRows.forEach(row=>{const tr=document.createElement("tr");
      [row.business_name,row.owner_name,row.phone].forEach(value=>{const td=document.createElement("td");td.textContent=value||"—";tr.append(td)});
      const status=document.createElement("td");status.textContent=row.status==="approved"?w.approvedApp:row.status==="rejected"?w.rejectedApp:w.pendingApp;tr.append(status);
      const actions=document.createElement("td");
      if(row.user_id){
        const remove=document.createElement("button");remove.type="button";remove.className="secondary-button";remove.textContent="Fafao";
        remove.addEventListener("click",()=>deleteManagedAccount({id:row.user_id,label:row.business_name||row.owner_name||"annonceur"},remove));
        actions.append(remove);
      }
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
    advertiserRows=data||[];setAdminStat("adminStatAdvertisers",advertiserRows.filter(row=>row.status==="approved").length);renderAdvertisers();
  }
  async function reviewAdvertiser(id,status){
    if(status!=="approved"&&status!=="rejected")return;
    let reason=null;
    if(status==="rejected"){
      reason=window.prompt(t().rejectReason);
      if(reason===null)return;
      reason=reason.trim();
    }
    const buttons=[...document.querySelectorAll("#advertiserTableBody button")];
    buttons.forEach(button=>button.disabled=true);
    const {error}=await client.rpc("review_advertiser_application",{
      p_application_id:id,
      p_decision:status,
      p_rejection_reason:reason
    });
    buttons.forEach(button=>button.disabled=false);
    if(error){
      showAdvertiserMessage(t().appError+" ("+error.message+")",true);
      return;
    }
    showAdvertiserMessage(t().reviewed);
    await loadAdvertisers();
    await loadMembers();
  }



  const proofBody=document.querySelector("#proofTableBody");
  const proofMessage=document.querySelector("#proofListMessage");
  let proofRows=[];
  function showProofMessage(message,isError=false){
    if(!proofMessage)return;
    proofMessage.textContent=message;proofMessage.hidden=false;proofMessage.classList.toggle("error",isError);
  }
  function renderProofs(){
    if(!proofBody)return;
    proofBody.replaceChildren();const w=t();
    proofRows.forEach(row=>{
      const tr=document.createElement("tr");
      const task=document.createElement("td");task.textContent=String(row.task_id||"").slice(0,8)+"…";task.title=row.task_id||"";tr.append(task);
      const member=document.createElement("td");member.textContent=String(row.member_id||"").slice(0,8)+"…";member.title=row.member_id||"";tr.append(member);
      const proof=document.createElement("td");proof.textContent=(row.proof_text||"")+(row.proof_url?" | "+row.proof_url:"");proof.style.maxWidth="260px";proof.style.overflowWrap="anywhere";tr.append(proof);
      const date=document.createElement("td");date.textContent=row.created_at?new Date(row.created_at).toLocaleString():"—";tr.append(date);
      const status=document.createElement("td");status.textContent=row.status==="approved"?w.proofApproved:row.status==="rejected"?w.proofRejected:w.proofPending;tr.append(status);
      const actions=document.createElement("td");
      if(row.status==="pending"){
        const yes=document.createElement("button");yes.type="button";yes.className="secondary-button";yes.textContent=w.proofApprove;yes.addEventListener("click",()=>reviewProof(row,"approved"));
        const no=document.createElement("button");no.type="button";no.className="secondary-button";no.textContent=w.proofReject;no.addEventListener("click",()=>reviewProof(row,"rejected"));
        actions.append(yes,no);
      }else if(row.status==="approved"){
        const retry=document.createElement("button");retry.type="button";retry.className="secondary-button";retry.textContent=w.proofRewardRetry;retry.addEventListener("click",()=>ensureProofReward(row,retry));actions.append(retry);
      }else actions.textContent="—";
      tr.append(actions);proofBody.append(tr);
    });
    if(!proofRows.length)showProofMessage(t().proofNone);else proofMessage.hidden=true;
  }
  async function loadProofs(){
    if(!client)return;
    const button=document.querySelector("#refreshProofs");if(button)button.disabled=true;
    showProofMessage(t().proofLoading);
    const {data,error}=await client.from("submissions").select("id,task_id,member_id,proof_text,proof_url,status,created_at,reviewed_by,reviewed_at").order("created_at",{ascending:false}).limit(100);
    if(button)button.disabled=false;
    if(error){proofRows=[];renderProofs();showProofMessage(t().proofError+error.message,true);return;}
    proofRows=data||[];setAdminStat("adminStatProofs",proofRows.filter(row=>row.status==="pending").length);renderProofs();
  }
  async function ensureProofReward(row,button){
    if(button)button.disabled=true;
    const {data:existing,error}=await client.from("rewards").select("id,status,amount")
      .eq("task_id",row.task_id).eq("member_id",row.member_id).limit(1);
    if(button)button.disabled=false;
    if(error){showProofMessage(t().proofUpdateError+error.message,true);return;}
    if(existing?.some(item=>item.status==="credited")){
      showProofMessage(t().proofUpdated);await loadRewards();await loadProofs();return;
    }
    // Tsy mamorona valisoa mivantana eto intsony: ny valisoa dia tsy maintsy
    // avoakan'ny RPC mifandray amin'ny budget an'ny campagne ao anaty transaction.
    showProofMessage("Tsy namorona valisoa: tsy hita ny valisoa efa voarakitra. Ny valisoa vaovao dia tsy maintsy avy amin'ny campagne vidéo voafatsy.",true);
    await loadRewards();await loadProofs();
  }
  async function reviewProof(row,status){
    if(!window.confirm(t().proofConfirm))return;
    const {data:updatedRows,error}=await client.from("submissions")
      .update({status,reviewed_by:activeAdminId,reviewed_at:new Date().toISOString()})
      .eq("id",row.id).eq("status","pending").select("id");
    if(error){showProofMessage(t().proofUpdateError+error.message,true);return;}
    if(!updatedRows?.length){showProofMessage(t().proofUpdateError+"Efa nohavaozina na tsy miandry intsony ity porofo ity.",true);await loadProofs();return;}
    if(status==="approved"){
      const {data:approvedRow,error:rowError}=await client.from("submissions").select("id,task_id,member_id").eq("id",row.id).maybeSingle();
      if(rowError||!approvedRow){showProofMessage(t().proofUpdated+" Tsy afaka naka ny antsipirian'ny porofo.",true);await loadProofs();return;}
      await ensureProofReward(approvedRow,null);
    }else{
      showProofMessage(t().proofUpdated);await loadProofs();
    }
  }


  const rewardBody=document.querySelector("#rewardTableBody");
  const rewardMessage=document.querySelector("#rewardListMessage");
  let rewardRows=[];
  function showRewardMessage(message,isError=false){
    if(!rewardMessage)return;
    rewardMessage.textContent=message;rewardMessage.hidden=false;rewardMessage.classList.toggle("error",isError);
  }
  function renderRewards(){
    if(!rewardBody)return;
    rewardBody.replaceChildren();
    rewardRows.forEach(row=>{
      const tr=document.createElement("tr");
      const member=document.createElement("td");member.textContent=String(row.member_id||"").slice(0,8)+"…";member.title=row.member_id||"";tr.append(member);
      const task=document.createElement("td");task.textContent=String(row.task_id||"").slice(0,8)+"…";task.title=row.task_id||"";tr.append(task);
      const amount=document.createElement("td");amount.textContent=Number(row.amount||0).toLocaleString()+" Ar";tr.append(amount);
      const status=document.createElement("td");status.textContent=row.status||"—";tr.append(status);
      const date=document.createElement("td");date.textContent=row.created_at?new Date(row.created_at).toLocaleString():"—";tr.append(date);
      rewardBody.append(tr);
    });
    if(!rewardRows.length)showRewardMessage(t().rewardNone);else{
      const total=rewardRows.filter(r=>r.status==="credited").reduce((sum,r)=>sum+Number(r.amount||0),0);
      showRewardMessage(t().rewardTotal+": "+total.toLocaleString()+" Ar");
    }
  }
  async function loadRewards(){
    if(!client)return;
    const button=document.querySelector("#refreshRewards");if(button)button.disabled=true;
    showRewardMessage(t().rewardLoading);
    const {data,error}=await client.from("rewards").select("id,task_id,member_id,amount,status,created_at").order("created_at",{ascending:false}).limit(100);
    if(button)button.disabled=false;
    if(error){rewardRows=[];renderRewards();showRewardMessage(t().rewardError+error.message,true);return;}
    rewardRows=data||[];renderRewards();
  }


  const withdrawalBody=document.querySelector("#withdrawAdminBody");
  const withdrawalMessage=document.querySelector("#withdrawAdminMessage");
  let withdrawalRows=[];
  function showWithdrawalAdminMessage(message,isError=false){
    if(!withdrawalMessage)return;
    withdrawalMessage.textContent=message;withdrawalMessage.hidden=false;withdrawalMessage.classList.toggle("error",isError);
  }
  function renderWithdrawalRequests(){
    if(!withdrawalBody)return;
    withdrawalBody.replaceChildren();const w=t();
    const locale=language?.value||"mg";
    const statusLabels={mg:{pending:"Miandry",approved:"Nankatoavina",rejected:"Nolavina",paid:"Voaloa"},fr:{pending:"En attente",approved:"Approuvé",rejected:"Refusé",paid:"Payé"},en:{pending:"Pending",approved:"Approved",rejected:"Rejected",paid:"Paid"}}[locale]||{};
    withdrawalRows.forEach(row=>{
      const tr=document.createElement("tr");
      const member=document.createElement("td");member.textContent=String(row.member_id||"").slice(0,8)+"…";member.title=row.member_id||"";tr.append(member);
      const method=document.createElement("td");method.textContent=(row.method==="mvola"?"MVola":"Airtel Money")+" / "+row.phone;
      if(row.payment_reference)method.textContent+=" · Réf: "+row.payment_reference;
      if(row.rejection_reason)method.textContent+=" · Antony: "+row.rejection_reason;
      tr.append(method);
      const amount=document.createElement("td");amount.textContent=Number(row.amount||0).toLocaleString()+" Ar";tr.append(amount);
      const state=document.createElement("td");state.textContent=statusLabels[row.status]||row.status;tr.append(state);
      const date=document.createElement("td");date.textContent=row.created_at?new Date(row.created_at).toLocaleString():"—";
      if(row.paid_at)date.textContent+=" · Voaloa: "+new Date(row.paid_at).toLocaleString();tr.append(date);
      const actions=document.createElement("td");
      if(row.status==="pending"){
        const yes=document.createElement("button");yes.type="button";yes.className="secondary-button";yes.textContent=w.withdrawAdminApprove;yes.addEventListener("click",()=>updateWithdrawal(row,"approved"));actions.append(yes);
        const no=document.createElement("button");no.type="button";no.className="secondary-button";no.textContent=w.withdrawAdminReject;no.addEventListener("click",()=>updateWithdrawal(row,"rejected"));actions.append(no);
      } else if(row.status==="approved"){
        const paid=document.createElement("button");paid.type="button";paid.className="secondary-button";paid.textContent=w.withdrawAdminPaid;paid.addEventListener("click",()=>updateWithdrawal(row,"paid"));actions.append(paid);
      } else actions.textContent="—";
      tr.append(actions);withdrawalBody.append(tr);
    });
    if(!withdrawalRows.length)showWithdrawalAdminMessage(w.withdrawAdminNone);else withdrawalMessage.hidden=true;
  }
  async function loadWithdrawalRequests(){
    if(!client)return;
    const button=document.querySelector("#refreshWithdrawals");if(button)button.disabled=true;
    showWithdrawalAdminMessage(t().withdrawAdminLoading);
    const {data,error}=await client.from("withdrawal_requests").select("id,member_id,method,phone,amount,status,rejection_reason,payment_reference,created_at,paid_at").order("created_at",{ascending:false}).limit(100);
    if(button)button.disabled=false;
    if(error){withdrawalRows=[];renderWithdrawalRequests();showWithdrawalAdminMessage(t().withdrawAdminError+error.message,true);return;}
    withdrawalRows=data||[];renderWithdrawalRequests();
  }
  async function updateWithdrawal(row,status){
    let updates={status,reviewed_by:activeAdminId,reviewed_at:new Date().toISOString()};
    if(status==="rejected"){
      const reason=window.prompt(t().withdrawAdminReason);
      if(reason===null)return;
      updates.rejection_reason=reason.trim()||null;
    }
    if(status==="paid"){
      const reference=window.prompt(t().withdrawAdminReference);
      if(reference===null)return;
      if(!reference.trim()){showWithdrawalAdminMessage(t().withdrawAdminReferenceRequired,true);return;}
      updates.payment_reference=reference.trim();
      updates.paid_at=new Date().toISOString();
    }
    if(!window.confirm(t().withdrawAdminUpdated+" ?"))return;
    const {data:updatedRows,error}=await client.from("withdrawal_requests").update(updates)
      .eq("id",row.id).eq("status",row.status).select("id");
    if(error){showWithdrawalAdminMessage(t().withdrawAdminUpdateError+error.message,true);return;}
    if(!updatedRows?.length){
      showWithdrawalAdminMessage("Tsy niova ny fangatahana: mety efa nohavaozina na tsy miandry intsony.",true);
      await loadWithdrawalRequests();return;
    }
    showWithdrawalAdminMessage(t().withdrawAdminUpdated);await loadWithdrawalRequests();
  }

  const taskAdminBody=document.querySelector("#adminTaskTableBody");
  const taskAdminMessage=document.querySelector("#adminTaskMessage");
  async function loadAdminTasks(){
    if(!client||!taskAdminBody)return;
    const button=document.querySelector("#refreshAdminTasks");
    if(button)button.disabled=true;
    taskAdminMessage.textContent="Ampidirina ny lisitry ny asa...";
    taskAdminMessage.classList.remove("error");
    const {data,error}=await client.from("tasks")
      .select("id,title,member_id,reward_amount,status,assigned_at")
      .order("assigned_at",{ascending:false}).limit(100);
    if(button)button.disabled=false;
    if(error){
      taskAdminBody.replaceChildren();
      taskAdminMessage.textContent="Tsy afaka naka ny asa: "+error.message;
      taskAdminMessage.classList.add("error");
      return;
    }
    taskAdminBody.replaceChildren();
    (data||[]).forEach(row=>{
      const tr=document.createElement("tr");
      const title=document.createElement("td");title.textContent=row.title||"—";tr.append(title);
      const member=document.createElement("td");member.textContent=String(row.member_id||"").slice(0,8)+"…";member.title=row.member_id||"";tr.append(member);
      const reward=document.createElement("td");reward.textContent=Number(row.reward_amount||0).toLocaleString()+" Ar";tr.append(reward);
      const status=document.createElement("td");status.textContent=row.status||"—";tr.append(status);
      const date=document.createElement("td");date.textContent=row.assigned_at?new Date(row.assigned_at).toLocaleString():"—";tr.append(date);
      taskAdminBody.append(tr);
    });
    taskAdminMessage.textContent=(data||[]).length?"":"Mbola tsy misy asa voarakitra.";
  }
  const taskAdminForm=document.querySelector("#adminTaskForm");
  const campaignForm=document.querySelector("#campaignForm");
  const campaignMessage=document.querySelector("#campaignMessage");
  const campaignBody=document.querySelector("#campaignTableBody");
  function showCampaignMessage(message,isError=false){
    if(!campaignMessage)return;
    campaignMessage.textContent=message;campaignMessage.hidden=false;campaignMessage.classList.toggle("error",isError);
  }
  function renderCampaigns(){
    if(!campaignBody)return;
    campaignBody.replaceChildren();const w=t();
    campaignRows.forEach(row=>{
      const tr=document.createElement("tr");
      const name=document.createElement("td");name.textContent=row.title;tr.append(name);
      const budget=document.createElement("td");budget.textContent=Number(row.budget_total).toLocaleString()+" Ar";tr.append(budget);
      const reward=document.createElement("td");reward.textContent=Number(row.reward_per_task).toLocaleString()+" Ar";tr.append(reward);
      const status=document.createElement("td");
      const labels={pending:w.campaignPending,active:w.campaignActive,paused:w.campaignPaused,completed:w.campaignCompleted,rejected:w.campaignRejected};
      status.textContent=labels[row.status]||row.status;tr.append(status);
      const videoCell=document.createElement("td");
      if(row.video_path){
        const preview=document.createElement("button");preview.type="button";preview.className="secondary-button";
        preview.textContent=t().campaignVideoView;
        preview.addEventListener("click",async()=>{
          const popup=window.open("about:blank","_blank");
          if(!popup){showCampaignMessage("Avelao ny navigateur hanokatra onglet vaovao hijerena vidéo.",true);return;}
          preview.disabled=true;
          const {data,error}=await client.storage.from("campaign-videos").createSignedUrl(row.video_path,600);
          preview.disabled=false;
          if(error||!data?.signedUrl){popup.close();showCampaignMessage("Tsy afaka nanokatra ny vidéo: "+(error?.message||"URL tsy azo."),true);return;}
          popup.location.href=data.signedUrl;
        });
        videoCell.append(preview);
      }else videoCell.textContent=t().campaignVideoMissing;
      tr.append(videoCell);
      const actions=document.createElement("td");
      if(row.status==="pending"||row.status==="paused"||row.status==="active"){
        const action=document.createElement("button");action.type="button";action.className="secondary-button";
        action.textContent=row.status==="pending"?w.campaignActivate:row.status==="paused"?w.campaignResume:w.campaignPause;
        action.addEventListener("click",()=>changeCampaignStatus(row));
        actions.append(action);
      }
      if(!actions.childElementCount)actions.textContent="—";
      tr.append(actions);campaignBody.append(tr);
    });
    if(!campaignRows.length)showCampaignMessage(w.campaignNone);else campaignMessage.hidden=true;
  }
  async function changeCampaignStatus(row){
    let nextStatus=row.status==="pending"?"active":row.status==="active"?"paused":"active";
    if(nextStatus==="active"){
      if(!row.video_path||Number(row.video_duration_seconds)!==15){
        showCampaignMessage("Tsy azo alefa: tsy mbola misy vidéo 15 segondra voatahiry.",true);return;
      }
      const {data:payments,error:paymentError}=await client.from("campaign_payments").select("amount").eq("campaign_id",row.id).eq("status","confirmed");
      if(paymentError){showCampaignMessage(t().campaignUpdateError+paymentError.message,true);return;}
      const confirmed=(payments||[]).reduce((sum,p)=>sum+Number(p.amount||0),0);
      if(confirmed<Number(row.budget_total||0)){
        showCampaignMessage("Tsy azo alefa: mbola tsy voamarina ny fandoavana feno. Voamarina: "+confirmed.toLocaleString()+" Ar / "+Number(row.budget_total||0).toLocaleString()+" Ar.",true);return;
      }
      if(!window.confirm(t().campaignActivateConfirm+"\\n"+t().campaignFundingWarning))return;
    }
    const {error}=await client.from("campaigns").update({status:nextStatus}).eq("id",row.id);
    if(error){showCampaignMessage(t().campaignUpdateError+error.message,true);return;}
    showCampaignMessage(t().campaignUpdated);await loadCampaigns();
  }
  async function loadCampaigns(){
    if(!client)return;
    const button=document.querySelector("#refreshCampaigns");if(button)button.disabled=true;
    showCampaignMessage(t().campaignLoading);
    const {data,error}=await client.from("campaigns").select("id,title,budget_total,budget_remaining,reward_per_task,status,created_at,video_path,video_duration_seconds").order("created_at",{ascending:false}).limit(100);
    if(button)button.disabled=false;
    if(error){campaignRows=[];renderCampaigns();showCampaignMessage(t().campaignError+error.message,true);return;}
    campaignRows=data||[];renderCampaigns();
  }
  campaignForm?.addEventListener("submit",async event=>{
    event.preventDefault();if(!client||!activeAdminId)return;
    const title=document.querySelector("#campaignName").value.trim();
    const description=document.querySelector("#campaignDescription").value.trim();
    const budget=Number(document.querySelector("#campaignBudget").value);
    const reward=Number(document.querySelector("#campaignReward").value);
    if(!title||!description||!Number.isSafeInteger(budget)||!Number.isSafeInteger(reward)||budget<=0||reward<=0||reward>budget){
      showCampaignMessage(t().campaignError+"Hamarino ny saha sy ny vola nampidirina.",true);return;
    }
    const button=document.querySelector("#campaignSubmit");button.disabled=true;
    const {error}=await client.from("campaigns").insert({advertiser_id:activeAdminId,title,description,budget_total:budget,budget_remaining:budget,reward_per_task:reward,status:"pending"});
    button.disabled=false;
    if(error){showCampaignMessage(t().campaignError+error.message,true);return;}
    campaignForm.reset();showCampaignMessage(t().campaignSaved);await loadCampaigns();
  });

  function showAdminDashboard(user, accessNote="") {
    if(memberDashboard) memberDashboard.hidden=true;
    if(authSection) authSection.hidden=true;
    if(dashboard) {
      dashboard.hidden=false;
      const emailNode=dashboard.querySelector("#adminEmail");
      if(emailNode) emailNode.textContent=user.email||user.phone||"";
      const accessMessage=dashboard.querySelector("#adminAccessMessage");
      if(accessMessage) {
        accessMessage.textContent=accessNote;
        accessMessage.hidden=!accessNote;
      }
    }
    activeAdminId=user.id;
    translate();
    loadMembers();
    loadAdvertisers();
    loadCampaigns();
    loadAdminTasks();
    loadProofs();
    loadRewards();
    loadWithdrawalRequests();
  }

  async function render(user) {
    const currentRender = ++renderVersion;
    if(!dashboard) return;
    dashboard.hidden=true;
    if(memberDashboard) memberDashboard.hidden=!user;
    if(authSection) authSection.hidden=!!user;
    if(!user||!client) return;

    activeAdminId=user.id;
    const {data,error}=await client.from("profiles")
      .select("role, account_status")
      .eq("id",user.id)
      .maybeSingle();
    if(currentRender !== renderVersion) return;

    if(!error && data?.role==="super_admin" && data?.account_status==="active") {
      showAdminDashboard(user);
      return;
    }

    // Fallback to the existing database authorization function if profile SELECT is blocked.
    // This does not assign or modify roles; it only verifies the current authenticated user.
    if(error || !data) {
      const {data:isAdmin,error:checkError}=await client.rpc("is_admin");
      if(currentRender !== renderVersion) return;
      if(!checkError && isAdmin===true) {
        showAdminDashboard(user);
        return;
      }
      const message=document.querySelector("#memberTasksMessage");
      if(message) {
        message.textContent=checkError
          ? t().loadError+" ("+(error?.code||checkError.code||"")+" "+(error?.message||checkError.message)+")"
          : t().loadError+" Tsy voamarina tamin'ny profiles na is_admin() ny zo.";
        message.hidden=false;
        message.classList.add("error");
      }
      return;
    }

    if(memberDashboard) memberDashboard.hidden=false;
    if(authSection) authSection.hidden=true;
  }
  language?.addEventListener("change",translate);
  searchInput?.addEventListener("input",renderMemberRows);
  statusFilter?.addEventListener("change",renderMemberRows);
  refreshButton?.addEventListener("click",loadMembers);
  deleteTestMembersButton?.addEventListener("click",deleteAllTestMembers);
  document.querySelector("#refreshAdvertisers")?.addEventListener("click",loadAdvertisers);
  document.querySelector("#refreshCampaigns")?.addEventListener("click",loadCampaigns);
  document.querySelector("#refreshAdminTasks")?.addEventListener("click",loadAdminTasks);
  document.querySelector("#refreshProofs")?.addEventListener("click",loadProofs);
  document.querySelector("#refreshRewards")?.addEventListener("click",loadRewards);
  document.querySelector("#refreshWithdrawals")?.addEventListener("click",loadWithdrawalRequests);
  signOut?.addEventListener("click",async()=>{
    if(!client)return;
    signOut.disabled=true;
    const {error}=await client.auth.signOut();
    signOut.disabled=false;
    if(error) {const message=dashboard.querySelector("#adminAccessMessage");message.textContent=error.message;message.hidden=false;}
  });
  if(client) {
    // INITIAL_SESSION sy SIGNED_IN no mitantana ny routing; ialana ny getSession() faharoa izay mety hamerina state taloha.
    client.auth.onAuthStateChange((_event,session)=>{const user=session?.user||null;setTimeout(()=>render(user),0)});
  }
})();