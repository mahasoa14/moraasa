(() => {
 const client=window.moraasaSupabase, dashboard=document.querySelector("#memberDashboard"), email=document.querySelector("#memberEmail"), status=document.querySelector("#accountStatusValue"), out=document.querySelector("#signOutButton"), lang=document.querySelector("#language");
 const application=document.querySelector("#advertiserApplication"), form=document.querySelector("#advertiserApplicationForm"), message=document.querySelector("#advertiserApplicationMessage"), submit=document.querySelector("#advertiserApplicationSubmit");
 const taskList=document.querySelector("#memberTasksList"), taskMessage=document.querySelector("#memberTasksMessage"), pendingTaskCount=document.querySelector("#memberPendingTaskCount"), completedTaskCount=document.querySelector("#memberCompletedTaskCount");
 const rewardsList=document.querySelector("#memberRewardsList"), rewardsMessage=document.querySelector("#memberRewardsMessage"), rewardTotal=document.querySelector("#memberRewardTotal");
 const dict={
  mg:{memberLabel:"Kaontin’ny mpikambana",profileTitle:"Profil",welcome:"Tongasoa eto MoraAsa",signOut:"Hivoaka",accountStatus:"Satan’ny kaonty",taskStatus:"Asa mbola tsy vita",noTasks:"Mbola tsy misy",rewardStatus:"Vola azo",pendingTasksTitle:"Asa mbola tsy vita",completedTasksTitle:"Asa vita",myRewardsTitle:"Asa vita",rewardsLoading:"Ampidirina ny valisoa...",rewardsNone:"Mbola tsy misy valisoa voamarina.",rewardsError:"Tsy afaka naka valisoa: ",dashboardNote:"Haseho eto ny asa rehefa misy fampielezan-kevitra tena misy sy voavatsy vola. Tsy mila mandoa vola mialoha ianao.",active:"Mavitrika",inactive:"Tsy mavitrika",applyTitle:"Mangataka ho Annonceur",applyIntro:"Fenoy ny mombamomba ny orinasa na asa ataonao. Ny Super Admin no handinika ny fangatahana.",businessName:"Anaran'ny orinasa na activité",ownerName:"Anarana feno",phone:"Laharana finday",activityType:"Karazana activité",description:"Fanazavana fohy",applyButton:"Alefa ny fangatahana",pending:"Efa voaray ny fangatahanao. Miandry ny fanapahan-kevitry ny Super Admin.",approved:"Nankatoavina ny fangatahanao. Hamarinin’ny fitantanana ny fampandehanana ny kaonty Annonceur.",rejected:"Nolavina ny fangatahanao. Afaka mandefa fangatahana vaovao ianao.",sent:"Voaray ny fangatahana. Miandry fanamarinana.",error:"Nisy olana: ",loading:"Andraso kely...",availableTasksTitle:"Asa azonao raisina",availableTasksIntro:"Hiseho eto ny asa navoakan’ny Super Admin ho an’ny mpikambana rehetra.",tasksLoading:"Ampidirina ny asa...",tasksNone:"Mbola tsy misy asa navoaka amin’izao fotoana izao.",tasksError:"Tsy afaka naka ny asa. Mety mbola tsy napetraka ny fahazoan-dalana.",taskAvailable:"Azo jerena",taskAssigned:"Natokana ho anao",proofLabel:"Porofo na fanazavana momba ny asa vita",proofUrlLabel:"Rohy mankany amin’ny porofo (raha misy)",proofSend:"Alefa ny porofo",proofSent:"Voaray ny porofo. Miandry fanamarinana.",proofRequired:"Ampidiro ny porofo na fanazavana.",withdrawTitle:"Fisintonam-bola",withdrawIntro:"Ampidiro ny fomba sy ny laharana handraisana ny valisoa. Ny fangatahana dia hojerena.",withdrawMethod:"Fomba handraisana vola",withdrawMvola:"MVola",withdrawAirtel:"Airtel Money",withdrawPhone:"Laharana handraisana vola",withdrawSavedHint:"Voatahiry amin’ity fitaovana ity ny fomba sy laharana mba tsy hampiditra azy indray.",withdrawAmount:"Vola alaina (Ar)",withdrawSend:"Mangataka retrait",withdrawHistory:"Tantaran’ny retrait",withdrawLoading:"Ampidirina ny tantara...",withdrawNone:"Mbola tsy nisy fangatahana retrait.",withdrawSent:"Voaray ny fangatahana retrait. Miandry fanamarinana.",withdrawError:"Tsy afaka nanao retrait: ",withdrawPending:"Miandry",withdrawApproved:"Nankatoavina",withdrawRejected:"Nolavina",withdrawPaid:"Voaloa",advertiserSpace:"Espace Annonceur",advertiserSpaceIntro:"Mamoròna fampielezan-kevitra. Miandry fanamarinana ny famatsiam-bola ny campagne vaovao.",campaignName:"Anaran’ny campagne",campaignDescription:"Fanazavana sy toromarika",campaignBudget:"Tetibola (Ar)",campaignReward:"Valisoa isaky ny asa (Ar)",campaignSubmit:"Alefa ny campagne",campaignLoading:"Ampidirina ny campagnes...",campaignNone:"Mbola tsy manana campagne ianao.",campaignSaved:"Voaray ny campagne. Miandry fanamarinana ny fitantanana.",campaignError:"Tsy afaka nitahiry na naka campagne: ",campaignPending:"Miandry",campaignActive:"Mavitrika",campaignPaused:"Niato",campaignCompleted:"Vita",campaignRejected:"Nolavina"},
  fr:{memberLabel:"Espace membre",profileTitle:"Profil",welcome:"Bienvenue sur MoraAsa",signOut:"Déconnexion",accountStatus:"État du compte",taskStatus:"Missions en cours",noTasks:"Aucune pour le moment",rewardStatus:"Argent gagné",pendingTasksTitle:"Missions non terminées",completedTasksTitle:"Missions terminées",myRewardsTitle:"Missions terminées",rewardsLoading:"Chargement des récompenses...",rewardsNone:"Aucune récompense validée pour le moment.",rewardsError:"Impossible de charger les récompenses : ",dashboardNote:"Les missions apparaîtront ici lorsqu'une campagne réelle et financée sera disponible. Aucun paiement anticipé n'est demandé.",active:"Actif",inactive:"Inactif",applyTitle:"Devenir annonceur",applyIntro:"Renseignez les informations de votre activité. Le Super Admin examinera la demande.",businessName:"Nom de l'entreprise ou activité",ownerName:"Nom complet",phone:"Numéro de téléphone",activityType:"Type d'activité",description:"Brève description",applyButton:"Envoyer la demande",pending:"Votre demande a été reçue et attend l'examen du Super Admin.",approved:"Votre demande est approuvée. L’activation de votre espace annonceur doit encore être finalisée.",rejected:"Votre demande a été refusée. Vous pouvez en envoyer une nouvelle.",sent:"Demande reçue. En attente de vérification.",error:"Une erreur est survenue : ",loading:"Veuillez patienter...",availableTasksTitle:"Missions qui vous sont attribuées",availableTasksIntro:"Les tâches publiées par le Super Admin pour tous les membres apparaîtront ici.",tasksLoading:"Chargement des tâches...",tasksNone:"Aucune tâche publiée pour le moment.",tasksError:"Impossible de charger les tâches. Les autorisations peuvent ne pas être configurées.",taskAvailable:"Disponible",taskAssigned:"Attribuée",proofLabel:"Preuve ou description du travail effectué",proofUrlLabel:"Lien vers la preuve (facultatif)",proofSend:"Envoyer la preuve",proofSent:"Preuve reçue. En attente de vérification.",proofRequired:"Veuillez saisir une preuve ou une description.",withdrawTitle:"Retrait",withdrawIntro:"Choisissez le moyen et le numéro de réception. La demande sera examinée.",withdrawMethod:"Moyen de paiement",withdrawMvola:"MVola",withdrawAirtel:"Airtel Money",withdrawPhone:"Numéro de réception",withdrawSavedHint:"Le moyen et le numéro sont mémorisés sur cet appareil pour éviter de les ressaisir.",withdrawAmount:"Montant à retirer (Ar)",withdrawSend:"Demander un retrait",withdrawHistory:"Historique des retraits",withdrawLoading:"Chargement de l’historique...",withdrawNone:"Aucune demande de retrait.",withdrawSent:"Demande reçue. En attente de vérification.",withdrawError:"Retrait impossible : ",withdrawPending:"En attente",withdrawApproved:"Approuvé",withdrawRejected:"Refusé",withdrawPaid:"Payé",advertiserSpace:"Espace annonceur",advertiserSpaceIntro:"Créez une campagne. Toute nouvelle campagne attend la vérification du financement.",campaignName:"Nom de la campagne",campaignDescription:"Description et consignes",campaignBudget:"Budget (Ar)",campaignReward:"Récompense par tâche (Ar)",campaignSubmit:"Envoyer la campagne",campaignLoading:"Chargement des campagnes...",campaignNone:"Vous n’avez pas encore de campagne.",campaignSaved:"Campagne reçue. En attente de vérification par l’administration.",campaignError:"Impossible d’enregistrer ou charger la campagne : ",campaignPending:"En attente",campaignActive:"Active",campaignPaused:"En pause",campaignCompleted:"Terminée",campaignRejected:"Refusée"},
  en:{memberLabel:"Member area",profileTitle:"Profile",welcome:"Welcome to MoraAsa",signOut:"Sign out",accountStatus:"Account status",taskStatus:"Unfinished tasks",noTasks:"None yet",rewardStatus:"Money earned",pendingTasksTitle:"Unfinished tasks",completedTasksTitle:"Completed tasks",myRewardsTitle:"Completed tasks",rewardsLoading:"Loading rewards...",rewardsNone:"No verified rewards yet.",rewardsError:"Could not load rewards: ",dashboardNote:"Tasks will appear here when a real, funded campaign is available. No upfront payment is required.",active:"Active",inactive:"Inactive",applyTitle:"Apply to become an advertiser",applyIntro:"Enter your business details. The Super Admin will review your application.",businessName:"Business or activity name",ownerName:"Full name",phone:"Phone number",activityType:"Activity type",description:"Short description",applyButton:"Submit application",pending:"Your application was received and is awaiting Super Admin review.",approved:"Your application is approved. Your advertiser access still needs to be activated.",rejected:"Your application was rejected. You may submit a new one.",sent:"Application received. Awaiting review.",error:"An error occurred: ",loading:"Please wait...",availableTasksTitle:"Your assigned tasks",availableTasksIntro:"Tasks published by the Super Admin for all members will appear here.",tasksLoading:"Loading tasks...",tasksNone:"No tasks have been published yet.",tasksError:"Could not load tasks. Permissions may not be configured yet.",taskAvailable:"Available",taskAssigned:"Assigned to you",proofLabel:"Proof or description of completed work",proofUrlLabel:"Link to proof (optional)",proofSend:"Submit proof",proofSent:"Proof received. Awaiting review.",proofRequired:"Please enter proof or a description.",withdrawTitle:"Withdrawals",withdrawIntro:"Choose how and where to receive your rewards. Requests are reviewed by the team.",withdrawMethod:"Payment method",withdrawMvola:"MVola",withdrawAirtel:"Airtel Money",withdrawPhone:"Receiving phone number",withdrawSavedHint:"Your method and number are saved on this device so you do not need to enter them again.",withdrawAmount:"Withdrawal amount (Ar)",withdrawSend:"Request withdrawal",withdrawHistory:"Withdrawal history",withdrawLoading:"Loading history...",withdrawNone:"No withdrawal requests yet.",withdrawSent:"Withdrawal request received. Awaiting review.",withdrawError:"Withdrawal failed: ",withdrawPending:"Pending",withdrawApproved:"Approved",withdrawRejected:"Rejected",withdrawPaid:"Paid",advertiserSpace:"Advertiser area",advertiserSpaceIntro:"Create a campaign. New campaigns await funding verification.",campaignName:"Campaign name",campaignDescription:"Description and instructions",campaignBudget:"Budget (Ar)",campaignReward:"Reward per task (Ar)",campaignSubmit:"Submit campaign",campaignLoading:"Loading campaigns...",campaignNone:"You do not have any campaigns yet.",campaignSaved:"Campaign submitted. Awaiting administration review.",campaignError:"Could not save or load campaign: ",campaignPending:"Pending",campaignActive:"Active",campaignPaused:"Paused",campaignCompleted:"Completed",campaignRejected:"Rejected"}
 };
 function words(){return dict[lang?.value]||dict.mg}
 function translate(){const d=words();document.querySelectorAll("[data-member-i18n]").forEach(n=>{if(!d[n.dataset.memberI18n])return;if(n.id==="myRewardsTitle"){const count=n.querySelector("#memberCompletedTaskCount");n.textContent=d[n.dataset.memberI18n];if(count)n.append(" ",count)}else n.textContent=d[n.dataset.memberI18n]});if(submit)submit.textContent=d.applyButton}
 function showMessage(text,isError=false){if(!message)return;message.textContent=text;message.classList.toggle("error",isError)}

 let memberAccessState={allowed:false,profile:null,vip:null};
 async function updateStageVipStatus(user,profile){
  const panel=document.querySelector("#memberStageStatus");
  const button=document.querySelector("#withdrawSubmit");
  if(!panel||!client)return;
  panel.replaceChildren();
  const langCode=lang?.value||"mg";
  const labels={
   mg:{title:"Dingana Stage sy VIP",loading:"Hamarininay ny satan'ny Stage sy VIP...",stage:"Ao anatin'ny Stage 5 andro ianao.",until:"Hifarana amin'ny: ",remaining:"Mbola afaka manao asa sy manangona valisoa ianao. Tsy mbola azo atao ny retrait.",vip:"Tapitra ny Stage 5 andro. Mila misafidy VIP ianao ary miandry ny fankatoavan'ny Super Admin vao afaka mangataka retrait.",active:"VIP mavitrika. Afaka mangataka retrait ianao raha ampy ny solde.",expired:"Tapitra na tsy mavitrika intsony ny VIP. Mila havaozina sy ankatoavin'ny Super Admin.",error:"Tsy afaka nanamarina ny satan'ny Stage/VIP. Voasakana vonjimaika ny retrait mba hiarovana ny kaontinao.",goVip:"Jereo ny tolotra VIP"},
   fr:{title:"Période Stage et VIP",loading:"Vérification du statut Stage et VIP...",stage:"Vous êtes dans votre période Stage de 5 jours.",until:"Fin de la période : ",remaining:"Vous pouvez effectuer des tâches et cumuler des récompenses. Les retraits ne sont pas encore autorisés.",vip:"La période Stage est terminée. Choisissez un VIP et attendez l'approbation du Super Admin avant de demander un retrait.",active:"VIP actif. Vous pouvez demander un retrait si votre solde est suffisant.",expired:"Votre VIP est expiré ou inactif. Il doit être renouvelé et approuvé par le Super Admin.",error:"Impossible de vérifier le statut Stage/VIP. Les retraits sont temporairement bloqués pour protéger votre compte.",goVip:"Voir les offres VIP"},
   en:{title:"Stage and VIP status",loading:"Checking your Stage and VIP status...",stage:"You are in your 5-day Stage period.",until:"Stage ends: ",remaining:"You can complete tasks and accumulate rewards. Withdrawals are not available yet.",vip:"Your 5-day Stage has ended. Choose a VIP plan and wait for Super Admin approval before requesting a withdrawal.",active:"Active VIP. You may request a withdrawal if your balance is sufficient.",expired:"Your VIP has expired or is inactive. It must be renewed and approved by the Super Admin.",error:"Could not verify Stage/VIP status. Withdrawals are temporarily blocked to protect your account.",goVip:"View VIP plans"}
  };
  const d=labels[langCode]||labels.mg;
  const heading=document.createElement("strong");heading.textContent=d.title;panel.append(heading);
  const body=document.createElement("p");body.textContent=d.loading;panel.append(body);
  panel.hidden=false;
  memberAccessState={allowed:false,profile,vip:null};
  if(button)button.disabled=true;
  if(!profile?.created_at){body.textContent=d.error;return;}
  const createdAt=new Date(profile.created_at);
  if(Number.isNaN(createdAt.getTime())){body.textContent=d.error;return;}
  const stageEnd=new Date(createdAt.getTime()+5*24*60*60*1000);
  const now=new Date();
  const inStage=now<stageEnd;
  const vipResult=await client.from("member_vips").select("status,expires_at").eq("member_id",user.id).maybeSingle();
  if(vipResult.error){body.textContent=d.error;return;}
  const vip=vipResult.data;
  const vipActive=Boolean(vip&&vip.status==="active"&&vip.expires_at&&new Date(vip.expires_at)>now);
  memberAccessState={allowed:!inStage&&vipActive,profile,vip};
  if(inStage){
   body.textContent=d.stage+" "+d.until+stageEnd.toLocaleString();
   const detail=document.createElement("p");detail.textContent=d.remaining;panel.append(detail);
  }else if(vipActive){
   body.textContent=d.active;
  }else{
   body.textContent=vip?d.expired:d.vip;
   const link=document.createElement("a");link.href="#vipMemberSection";link.className="stage-vip-link";link.textContent=d.goVip;panel.append(link);
  }
  if(button)button.disabled=!memberAccessState.allowed;
 }

 async function loadApplication(user,profile){
  if(!application||!client)return;
  if(profile?.role!=="member"||profile?.account_status!=="active"){application.hidden=true;return}
  application.hidden=false;
  const {data,error}=await client.from("advertiser_applications").select("status,rejection_reason").eq("user_id",user.id).order("created_at",{ascending:false}).limit(1).maybeSingle();
  if(error){showMessage(words().error+error.message,true);return}
  if(data?.status==="pending"||data?.status==="approved"){form.hidden=true;showMessage(data.status==="pending"?words().pending:words().approved)}
  else if(data?.status==="rejected"){form.hidden=false;showMessage(words().rejected+(data.rejection_reason?" "+data.rejection_reason:""))}
  else{form.hidden=false;showMessage("")}
 }

 async function loadTasks(user){
  if(!taskList||!client)return;
  taskList.replaceChildren();
  taskMessage.textContent=words().tasksLoading;
  let taskQuery=await client.from("tasks")
   .select("id,title,instructions,reward_amount,status,member_id,assigned_at,video_reactions(id)")
   .or(`and(member_id.eq.${user.id},status.eq.assigned),and(status.eq.available,member_id.is.null)`)
   .order("assigned_at",{ascending:false}).limit(50);
  if(taskQuery.error && /relationship|video_reactions/i.test(taskQuery.error.message)){
   taskQuery=await client.from("tasks")
    .select("id,title,instructions,reward_amount,status,member_id,assigned_at")
    .or(`and(member_id.eq.${user.id},status.eq.assigned),and(status.eq.available,member_id.is.null)`)
    .order("assigned_at",{ascending:false}).limit(50);
  }
  const {data,error}=taskQuery;
  if(error){taskMessage.textContent=words().tasksError+" "+error.message;taskMessage.classList.add("error");return}
  taskMessage.classList.remove("error");
  const visibleTasks=(data||[]).filter(task=>!task.video_reactions?.length);
  if(pendingTaskCount)pendingTaskCount.textContent=String(visibleTasks.length);
  if(!visibleTasks.length){taskMessage.textContent=words().tasksNone;return}
  taskMessage.textContent="";
  visibleTasks.forEach(task=>{
   const card=document.createElement("article");card.className="member-task-card";
   const title=document.createElement("h4");title.textContent=task.title||"MoraAsa task";card.append(title);
   const desc=document.createElement("p");desc.textContent=task.instructions||"";card.append(desc);
   const reward=document.createElement("strong");reward.textContent=Number(task.reward_amount||0).toLocaleString()+" Ar";card.append(reward);
   if(task.status==="available"){
    const status=document.createElement("p");status.textContent=words().taskAvailable;card.append(status);
   }else{
    const status=document.createElement("p");status.textContent=words().taskAssigned;card.append(status);
    const proofForm=document.createElement("form");proofForm.className="member-proof-form";proofForm.dataset.taskId=task.id;
    const proofLabel=document.createElement("label");proofLabel.textContent=words().proofLabel;
    const proof=document.createElement("textarea");proof.name="proof_text";proof.required=true;proof.maxLength=3000;proof.rows=3;proofForm.append(proofLabel,proof);
    const urlLabel=document.createElement("label");urlLabel.textContent=words().proofUrlLabel;
    const url=document.createElement("input");url.type="url";url.name="proof_url";url.maxLength=1000;url.placeholder="https://";proofForm.append(urlLabel,url);
    const button=document.createElement("button");button.type="submit";button.className="primary-button";button.textContent=words().proofSend;proofForm.append(button);
    card.append(proofForm);
   }
   taskList.append(card);
  });
 }

  window.moraasaRefreshRewardTotal=async function(memberId){
   if(!client||!memberId)throw new Error("Kaonty tsy fantatra.");
   let total=0,offset=0;
   const pageSize=500;
   while(true){
    const {data,error}=await client.from("rewards").select("amount")
      .eq("member_id",memberId).eq("status","credited")
      .order("created_at",{ascending:false}).range(offset,offset+pageSize-1);
    if(error)throw error;
    const rows=data||[];
    total+=rows.reduce((sum,row)=>sum+Number(row.amount||0),0);
    if(rows.length<pageSize)break;
    offset+=pageSize;
   }
   if(rewardTotal)rewardTotal.textContent=total.toLocaleString()+" Ar";
   return total;
  };
    async function loadRewards(user){
if(!rewardsList||!client)return;
   rewardsList.replaceChildren();rewardsMessage.textContent=words().rewardsLoading;
   const {data,error}=await client.from("rewards").select("id,task_id,amount,status,created_at")
     .eq("member_id",user.id).eq("status","credited")
     .order("created_at",{ascending:false}).limit(100);
   if(error){rewardsMessage.textContent=words().rewardsError+error.message;rewardsMessage.classList.add("error");return}
   rewardsMessage.classList.remove("error");
   try{await window.moraasaRefreshRewardTotal(user.id);}
   catch(totalError){rewardsMessage.textContent=words().rewardsError+totalError.message;rewardsMessage.classList.add("error");return;}
   const rows=data||[];
   const completedCount=new Set(rows.map(row=>row.task_id).filter(Boolean)).size;
   if(completedTaskCount)completedTaskCount.textContent=String(completedCount);
   if(!rows.length){rewardsMessage.textContent=words().rewardsNone;return}
   rewardsMessage.textContent="";
   rows.forEach(row=>{
    const item=document.createElement("article");item.className="member-task-card";
    const amount=document.createElement("strong");amount.textContent=Number(row.amount||0).toLocaleString()+" Ar";
    const detail=document.createElement("p");detail.textContent="ID asa: "+String(row.task_id||"").slice(0,8)+"…";
    const date=document.createElement("small");date.textContent=row.created_at?new Date(row.created_at).toLocaleDateString():"";
    item.append(amount,detail,date);rewardsList.append(item);
   });
  }
  
async function loadAdvertiserCampaigns(user){
  const list=document.querySelector("#advertiserCampaignList"),msg=document.querySelector("#advertiserCampaignMessage");if(!list||!client)return;
  list.replaceChildren();msg.textContent=words().campaignLoading;msg.classList.remove("error");
  const {data,error}=await client.from("campaigns").select("id,title,budget_total,reward_per_task,status,created_at").eq("advertiser_id",user.id).order("created_at",{ascending:false}).limit(50);
  if(error){msg.textContent=words().campaignError+error.message;msg.classList.add("error");return;}
  const labels={pending:words().campaignPending,active:words().campaignActive,paused:words().campaignPaused,completed:words().campaignCompleted,rejected:words().campaignRejected};
  if(!data?.length){msg.textContent=words().campaignNone;return;}msg.textContent="";
  data.forEach(row=>{const card=document.createElement("article");card.className="member-task-card";const title=document.createElement("h4");title.textContent=row.title;const budget=document.createElement("p");budget.textContent=words().campaignBudget+": "+Number(row.budget_total||0).toLocaleString()+" Ar";const reward=document.createElement("p");reward.textContent=words().campaignReward+": "+Number(row.reward_per_task||0).toLocaleString()+" Ar";const status=document.createElement("strong");status.textContent=labels[row.status]||row.status;card.append(title,budget,reward,status);list.append(card);});
 }
 const advertiserCampaignForm=document.querySelector("#advertiserCampaignForm");
 advertiserCampaignForm?.addEventListener("submit",async event=>{
  event.preventDefault();if(!client)return;
  const userResult=await client.auth.getUser();const user=userResult.data?.user;if(!user)return;
  const values=Object.fromEntries(new FormData(advertiserCampaignForm).entries());
  const title=String(values.title||"").trim(),description=String(values.description||"").trim(),budget=Number(values.budget),reward=Number(values.reward);
  const msg=document.querySelector("#advertiserCampaignMessage"),button=document.querySelector("#advertiserCampaignSubmit");
  if(!title||!description||!Number.isSafeInteger(budget)||!Number.isSafeInteger(reward)||budget<=0||reward<=0||reward>budget){msg.textContent=words().campaignError+"Hamarino ny saha sy ny vola.";msg.classList.add("error");return;}
  button.disabled=true;msg.textContent=words().loading;msg.classList.remove("error");
  const {error}=await client.from("campaigns").insert({advertiser_id:user.id,title,description,budget_total:budget,budget_remaining:budget,reward_per_task:reward,status:"pending"});
  button.disabled=false;if(error){msg.textContent=words().campaignError+error.message;msg.classList.add("error");return;}
  advertiserCampaignForm.reset();msg.textContent=words().campaignSaved;await loadAdvertiserCampaigns(user);
 });
 async function loadWithdrawals(user){
  const history=document.querySelector("#withdrawalHistory"),msg=document.querySelector("#withdrawalMessage");
  if(!history||!client)return;
  history.replaceChildren();msg.textContent=words().withdrawLoading;msg.classList.remove("error");
  const {data,error}=await client.from("withdrawal_requests").select("id,method,phone,amount,status,rejection_reason,payment_reference,created_at,paid_at").eq("member_id",user.id).order("created_at",{ascending:false}).limit(50);
  if(error){msg.textContent=words().withdrawError+error.message;msg.classList.add("error");return}
  msg.textContent="";
  if(!data?.length){msg.textContent=words().withdrawNone;return}
  data.forEach(row=>{
   const item=document.createElement("article");item.className="member-task-card";
   const amount=document.createElement("strong");amount.textContent=Number(row.amount).toLocaleString()+" Ar";
   const method=document.createElement("p");method.textContent=(row.method==="mvola"?"MVola":"Airtel Money")+" — "+row.phone;
   const state=document.createElement("p");state.textContent=({pending:words().withdrawPending,approved:words().withdrawApproved,rejected:words().withdrawRejected,paid:words().withdrawPaid})[row.status]||row.status;
   const date=document.createElement("small");date.textContent=row.created_at?new Date(row.created_at).toLocaleString():"";
   if(row.paid_at)date.textContent+=" · Voaloa: "+new Date(row.paid_at).toLocaleString();
   item.append(amount,method,state,date);
   if(row.rejection_reason){const reason=document.createElement("p");reason.textContent=row.rejection_reason;item.append(reason)}
   if(row.payment_reference){const ref=document.createElement("small");ref.textContent="Référence: "+row.payment_reference;item.append(ref)}
   history.append(item);
  });
 }
 let memberRenderVersion=0;
 async function render(user){
  const renderVersion=++memberRenderVersion;
  // Ny admin.js irery no mitantana ny fampisehoana ny pejy fidirana sy ny dashboard.
  if(!user)return;
  email.textContent=user.user_metadata?.full_name||user.email||"";
  restoreWithdrawalDetails(user);
  if(client){
   const {data,error}=await client.from("profiles").select("role,account_status,created_at").eq("id",user.id).maybeSingle();
   if(renderVersion!==memberRenderVersion)return;
   if(error){application.hidden=true;return}
   if(status)status.textContent=data?.account_status==="active"?words().active:words().inactive;
   await loadApplication(user,data);
   if(renderVersion!==memberRenderVersion)return;
   const isActiveMember=data?.role==="member"&&data?.account_status==="active";
   if(isActiveMember){await updateStageVipStatus(user,data);if(renderVersion!==memberRenderVersion)return;}
   ["#memberTasksSection","#memberRewardsSection","#memberWithdrawalSection"].forEach(selector=>{
    const section=document.querySelector(selector);if(section)section.hidden=!isActiveMember;
   });
   const advertiserSection=document.querySelector("#advertiserCampaignSection");
   const advertiserActive=data?.role==="advertiser"&&data?.account_status==="active";
   if(advertiserSection)advertiserSection.hidden=!advertiserActive;
   document.dispatchEvent(new CustomEvent("moraasa:profile-ready",{detail:{role:data?.role||null,accountStatus:data?.account_status||null}}));
   // Ny video-tasks.js no mitantana ny lisitry ny campagnes Annonceur, anisan'izany ny fampidirana vidéo.
   if(isActiveMember){
    await loadTasks(user);
    if(renderVersion!==memberRenderVersion)return;
    await loadRewards(user);
    if(renderVersion!==memberRenderVersion)return;
    await loadWithdrawals(user);
    if(renderVersion!==memberRenderVersion)return;
   }
  }
 }

 
 const withdrawalForm=document.querySelector("#withdrawalForm");
 const withdrawalMethod=document.querySelector("#withdrawMethod");
 const withdrawalPhone=document.querySelector("#withdrawPhone");
 let withdrawalStorageKey="";
 function restoreWithdrawalDetails(user){
  withdrawalStorageKey=user?.id?"moraasa.withdrawal."+user.id:"";
  if(!withdrawalStorageKey)return;
  try{
   const saved=JSON.parse(localStorage.getItem(withdrawalStorageKey)||"null");
   if(saved&&typeof saved==="object"){
    if(["mvola","airtel_money"].includes(saved.method)&&withdrawalMethod)withdrawalMethod.value=saved.method;
    if(typeof saved.phone==="string"&&withdrawalPhone)withdrawalPhone.value=saved.phone;
   }
  }catch(_error){}
 }
 function saveWithdrawalDetails(){
  if(!withdrawalStorageKey)return;
  try{localStorage.setItem(withdrawalStorageKey,JSON.stringify({method:withdrawalMethod?.value||"mvola",phone:withdrawalPhone?.value||""}));}catch(_error){}
 }
 withdrawalMethod?.addEventListener("change",saveWithdrawalDetails);
 withdrawalPhone?.addEventListener("input",saveWithdrawalDetails);
 withdrawalForm?.addEventListener("submit",async(event)=>{
  event.preventDefault();if(!client)return;
  const {data:{user}}=await client.auth.getUser();
  if(user)restoreWithdrawalDetails(user);
  if(!user){const msg=document.querySelector("#withdrawalMessage");msg.textContent=words().withdrawError+"Tsy tafiditra ny kaonty.";msg.classList.add("error");return}
  const values=Object.fromEntries(new FormData(withdrawalForm).entries());
  const amount=Number(values.amount),phone=String(values.phone||"").trim(),method=String(values.method||"");
  const msg=document.querySelector("#withdrawalMessage"),button=document.querySelector("#withdrawSubmit");
  if(!Number.isSafeInteger(amount)||amount<=0||!phone){msg.textContent=words().withdrawError+"Hamarino ny vola sy ny laharana.";msg.classList.add("error");return}
  button.disabled=true;msg.textContent=words().loading;msg.classList.remove("error");
  const {data,error}=await client.rpc("request_withdrawal",{p_amount:amount,p_method:method,p_phone:phone});
  button.disabled=false;
  if(error){msg.textContent=words().withdrawError+error.message;msg.classList.add("error");return}
  saveWithdrawalDetails();msg.textContent=words().withdrawSent;await loadWithdrawals(user);
 });
 taskList?.addEventListener("submit",async(event)=>{
  const proofForm=event.target.closest(".member-proof-form");if(!proofForm)return;
  event.preventDefault();const userResult=await client.auth.getUser();const user=userResult.data?.user;
  if(!user){taskMessage.textContent=words().error+"Tsy tafiditra ny kaonty.";taskMessage.classList.add("error");return}
  const values=Object.fromEntries(new FormData(proofForm).entries());const proofText=String(values.proof_text||"").trim();const proofUrl=String(values.proof_url||"").trim();
  if(!proofText){taskMessage.textContent=words().proofRequired;return}
  const button=proofForm.querySelector("button");button.disabled=true;
  const {error}=await client.from("submissions").insert({task_id:proofForm.dataset.taskId,member_id:user.id,proof_text:proofText,proof_url:proofUrl||null,status:"pending"});
  button.disabled=false;
  if(error){taskMessage.textContent=words().error+error.message;taskMessage.classList.add("error");return}
  taskMessage.textContent=words().proofSent;proofForm.remove();
 });
 document.addEventListener("moraasa:vip-ready",async()=>{
  if(!client)return;
  const {data:{user}}=await client.auth.getUser();
  if(!user)return;
  const {data:profile,error}=await client.from("profiles").select("role,account_status,created_at").eq("id",user.id).maybeSingle();
  if(!error&&profile?.role==="member"&&profile?.account_status==="active")await updateStageVipStatus(user,profile);
 });
 lang?.addEventListener("change",()=>{translate();client.auth.getUser().then(({data})=>{if(data?.user)updateStageVipStatus(data.user,memberAccessState.profile);});});
 out?.addEventListener("click",async()=>{if(!client)return;out.disabled=true;const {error}=await client.auth.signOut();out.disabled=false;if(error)alert(error.message)});
 form?.addEventListener("submit",async(event)=>{
  event.preventDefault();if(!client)return;
  const {data:{user}}=await client.auth.getUser();
  if(!user){showMessage(words().error+"Tsy tafiditra ny kaonty.",true);return}
  const values=Object.fromEntries(new FormData(form).entries());
  submit.disabled=true;showMessage(words().loading);
  const {error}=await client.from("advertiser_applications").insert({user_id:user.id,business_name:values.business_name.trim(),owner_name:values.owner_name.trim(),phone:values.phone.trim(),activity_type:values.activity_type.trim(),description:values.description.trim()});
  submit.disabled=false;
  if(error){showMessage(words().error+error.message,true);return}
  form.reset();await loadApplication(user,{role:"member",account_status:"active"});
 });
 if(!client)return;
 // INITIAL_SESSION no SIGNED_IN ihany no mitantana ny fanombohana; ialana ny fifanosehan’ny getSession() sy ny listener.
 client.auth.onAuthStateChange((_event,session)=>{const user=session?.user||null;setTimeout(()=>{render(user);translate()},0)});
})();