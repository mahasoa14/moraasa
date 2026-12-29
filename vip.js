(() => {
  "use strict";
  const client = window.moraasaSupabase;
  if (!client) return;
  const makeUuid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==="x"?r:(r&3|8)).toString(16);});
  const lang = () => document.querySelector("#language")?.value || "mg";
  const words = {
    mg: {title:"VIP MoraAsa",intro:"Safidio ny tolotra VIP 120 andro. Tsy mandeha raha tsy voamarina ny fandoavana.",active:"VIP mavitrika",none:"Tsy mbola manana VIP mavitrika ianao.",plans:"Tolotra VIP",method:"Fomba fandoavana",mvola:"MVola",airtel:"Airtel Money",sender:"Anaran’ny nandefa vola",phone:"Laharana nandefa vola",ref:"Référence de transaction",proof:"Porofo fandoavana (sary/PDF)",send:"Alefa hohamarinina",pending:"Miandry fanamarinana ny fangatahanao.",history:"Tantaran’ny fangatahana",adminTitle:"Fitantanana VIP",planName:"Anaran’ny tolotra",price:"Vidiny (Ar)",addPlan:"Ampidiro ny tolotra VIP",payments:"Fandoavana VIP miandry",approve:"Ankatoavy",reject:"Lavina",noPlans:"Mbola tsy nametraka vidin’ny VIP ny Super Admin.",noPayments:"Tsy misy fangatahana miandry.",days:"120 andro",number:"Laharana handefasana vola",owner:"Tompony",required:"Fenoy daholo ny saha ary ampidiro ny porofo.",saved:"Voaray ny fangatahana. Miandry fanamarinana.",error:"Nisy olana: ",disabled:"Atsahatra",enable:"Alefa",expiry:"Mifarana",status:"Sata",dailyLimit:"Vidéo azo atao isan’andro"},
    fr: {title:"VIP MoraAsa",intro:"Choisissez une offre VIP de 120 jours. L’activation attend la vérification du paiement.",active:"VIP actif",none:"Vous n’avez pas encore de VIP actif.",plans:"Offres VIP",method:"Moyen de paiement",mvola:"MVola",airtel:"Airtel Money",sender:"Nom de l’expéditeur",phone:"Téléphone de l’expéditeur",ref:"Référence de transaction",proof:"Preuve de paiement (image/PDF)",send:"Envoyer pour vérification",pending:"Votre demande attend la vérification.",history:"Historique des demandes",adminTitle:"Gestion VIP",planName:"Nom de l’offre",price:"Prix (Ar)",addPlan:"Ajouter l’offre VIP",payments:"Paiements VIP en attente",approve:"Approuver",reject:"Refuser",noPlans:"Le Super Admin n’a pas encore configuré les prix VIP.",noPayments:"Aucune demande en attente.",days:"120 jours",number:"Numéro de paiement",owner:"Titulaire",required:"Remplissez tous les champs et joignez la preuve.",saved:"Demande reçue. En attente de vérification.",error:"Erreur : ",disabled:"Désactiver",enable:"Activer",expiry:"Expire",status:"Statut",dailyLimit:"Vidéos autorisées par jour"},
    en: {title:"MoraAsa VIP",intro:"Choose a 120-day VIP offer. Activation only follows payment verification.",active:"Active VIP",none:"You do not have an active VIP yet.",plans:"VIP offers",method:"Payment method",mvola:"MVola",airtel:"Airtel Money",sender:"Sender name",phone:"Sender phone",ref:"Transaction reference",proof:"Payment proof (image/PDF)",send:"Submit for review",pending:"Your request is awaiting verification.",history:"Request history",adminTitle:"VIP management",planName:"Offer name",price:"Price (Ar)",addPlan:"Add VIP offer",payments:"Pending VIP payments",approve:"Approve",reject:"Reject",noPlans:"The Super Admin has not configured VIP prices yet.",noPayments:"No pending requests.",days:"120 days",number:"Payment number",owner:"Account holder",required:"Complete every field and attach proof.",saved:"Request received. Awaiting verification.",error:"Error: ",disabled:"Disable",enable:"Enable",expiry:"Expires",status:"Status",dailyLimit:"Videos allowed per day"}
  };
  const t = () => words[lang()] || words.mg;
  const el = (tag, text, cls) => { const n=document.createElement(tag); if(text!==undefined)n.textContent=text; if(cls)n.className=cls; return n; };
  const field = (labelText, control) => { const wrap=el("label",undefined,"vip-field"); wrap.append(el("span",labelText),control); return wrap; };
  const message = (node, text, bad=false) => { node.textContent=text; node.hidden=false; node.classList.toggle("error",bad); };
  let currentUser=null, currentRole=null, memberRoot=null, adminRoot=null, planCache=[];
  const methods = {mvola:{number:"034 19 001 82",owner:"Hanitriniaina"},airtel_money:{number:"033 79 384 49",owner:"Mandimbisoa Jean"}};

  function buildMember(){
    const dashboard=document.querySelector("#memberDashboard");
    if(!dashboard)return;
    memberRoot=document.querySelector("#vipMemberSection");
    if(memberRoot)return;
    memberRoot=el("section",undefined,"member-tasks"); memberRoot.id="vipMemberSection";
    memberRoot.append(el("h3",t().title),el("p",t().intro));
    const state=el("p","", "application-message");state.id="vipMemberState";memberRoot.append(state);
    const stagePanel=el("div",undefined,"member-stage-status");stagePanel.id="memberStageStatus";stagePanel.setAttribute("role","status");stagePanel.setAttribute("aria-live","polite");memberRoot.append(stagePanel);
    const plans=el("div");plans.id="vipPlans";memberRoot.append(el("h4",t().plans),plans);
    const form=el("form",undefined,"member-proof-form");form.id="vipPaymentForm";
    const planSelect=el("select");planSelect.required=true;planSelect.id="vipPlanSelect";
    form.append(field(t().plans,planSelect));
    const method=el("select");method.id="vipMethod";method.innerHTML='<option value="mvola">MVola</option><option value="airtel_money">Airtel Money</option>';
    form.append(field(t().method,method));
    const receiver=el("p","", "vip-receiver");receiver.id="vipReceiver";form.append(receiver);
    const sender=el("input");sender.required=true;sender.maxLength=120;form.append(field(t().sender,sender));
    const phone=el("input");phone.required=true;phone.type="tel";phone.maxLength=25;form.append(field(t().phone,phone));
    const reference=el("input");reference.required=true;reference.maxLength=120;form.append(field(t().ref,reference));
    const proof=el("input");proof.required=true;proof.type="file";proof.accept="image/jpeg,image/png,image/webp,application/pdf";form.append(field(t().proof,proof));
    const submit=el("button",t().send,"primary-button");submit.type="submit";form.append(submit);
    const note=el("p","", "application-message");note.id="vipMemberMessage";form.append(note);
    memberRoot.append(form,el("h4",t().history));
    const history=el("div");history.id="vipMemberHistory";memberRoot.append(history);
    const tasks=document.querySelector("#memberTasksSection");
    if(tasks?.parentNode)tasks.parentNode.insertBefore(memberRoot,tasks);else dashboard.append(memberRoot);
    document.dispatchEvent(new CustomEvent("moraasa:vip-ready"));
    method.addEventListener("change",()=>renderReceiver());
    form.addEventListener("submit",async e=>{
      e.preventDefault();if(!currentUser)return;
      const chosen=planSelect.value, file=proof.files?.[0];
      if(!chosen||!sender.value.trim()||!phone.value.trim()||!reference.value.trim()||!file){message(note,t().required,true);return;}
      if(file.size>5*1024*1024){message(note,"5 MB no fetra ambony amin’ny porofo.",true);return;}
      submit.disabled=true;message(note,"Ampidirina ny porofo...");
      const ext=(file.name.split(".").pop()||"file").toLowerCase().replace(/[^a-z0-9]/g,"");
      const path=currentUser.id+"/"+makeUuid()+"."+ext;
      const uploaded=await client.storage.from("vip-payment-proofs").upload(path,file,{upsert:false,contentType:file.type});
      if(uploaded.error){submit.disabled=false;message(note,t().error+uploaded.error.message,true);return;}
      const result=await client.rpc("submit_vip_payment",{p_plan_id:chosen,p_payment_method:method.value,p_sender_name:sender.value.trim(),p_sender_phone:phone.value.trim(),p_transaction_reference:reference.value.trim(),p_proof_path:path});
      submit.disabled=false;
      if(result.error){message(note,t().error+result.error.message,true);return;}
      form.reset();renderReceiver();message(note,t().saved);await loadMember();
    });
    renderReceiver();
  }
  function renderReceiver(){
    const method=document.querySelector("#vipMethod")?.value||"mvola", info=methods[method];
    const node=document.querySelector("#vipReceiver");if(node)node.textContent=t().number+": "+info.number+" — "+t().owner+": "+info.owner;
  }
  async function loadMember(){
    if(!currentUser||currentRole!=="member")return;
    const state=document.querySelector("#vipMemberState"), plansNode=document.querySelector("#vipPlans"), select=document.querySelector("#vipPlanSelect"), history=document.querySelector("#vipMemberHistory");
    const [plans,payments,subscription]=await Promise.all([
      client.from("vip_plans").select("id,name,price_ariary,duration_days,daily_video_limit,reward_per_task").eq("is_active",true).order("price_ariary"),
      client.from("vip_payments").select("id,amount,status,created_at,admin_notes").eq("member_id",currentUser.id).order("created_at",{ascending:false}).limit(10),
      client.from("member_vips").select("started_at,expires_at,status").eq("member_id",currentUser.id).maybeSingle()
    ]);
    if(plans.error){message(state,t().error+plans.error.message,true);return;}
    planCache=plans.data||[];plansNode.replaceChildren();select.replaceChildren();
    if(!planCache.length){plansNode.append(el("p",t().noPlans));}
    planCache.forEach(p=>{
      const card=el("article",undefined,"vip-plan-card");
      card.append(el("strong",p.name),el("p",Number(p.price_ariary).toLocaleString()+" Ar · "+t().days+" · "+Number(p.duration_days||120)+" andro · "+Number(p.daily_video_limit||5)+" asa/andro · "+Number(p.reward_per_task||0).toLocaleString()+" Ar/asa"));
      plansNode.append(card);
      const option=el("option",p.name+" — "+Number(p.price_ariary).toLocaleString()+" Ar");option.value=p.id;select.append(option);
    });
    if(subscription.data&&new Date(subscription.data.expires_at)>new Date()){
      message(state,t().active+" — "+t().expiry+": "+new Date(subscription.data.expires_at).toLocaleDateString());
    }else message(state,t().none);
    history.replaceChildren();
    (payments.data||[]).forEach(p=>history.append(el("p",new Date(p.created_at).toLocaleDateString()+" · "+Number(p.amount).toLocaleString()+" Ar · "+p.status+(p.admin_notes?" · "+p.admin_notes:""))));
    if(payments.error)history.append(el("p",t().error+payments.error.message));
  }

  function buildAdmin(){
    const dashboard=document.querySelector("#adminDashboard");if(!dashboard)return;
    adminRoot=document.querySelector("#vipAdminSection");if(adminRoot)return;
    adminRoot=el("section",undefined,"admin-members");adminRoot.id="vipAdminSection";
    adminRoot.append(el("h3",t().adminTitle),el("p","Ny tolotra rehetra dia maharitra 120 andro. Ampidiro eto ny vidiny efa napetrakao taloha."));
    const planForm=el("form",undefined,"vip-admin-form");
    const name=el("input");name.required=true;name.maxLength=80;
    const price=el("input");price.type="number";price.min="1";price.step="1";price.required=true;
    const dailyLimit=el("input");dailyLimit.type="number";dailyLimit.min="1";dailyLimit.max="100";dailyLimit.step="1";dailyLimit.value="5";dailyLimit.required=true;
    const add=el("button",t().addPlan,"primary-button");add.type="submit";
    const reward=el("input");reward.type="number";reward.min="1";reward.step="1";reward.required=true;reward.value="80";\n    planForm.append(field(t().planName,name),field(t().price,price),field("Valisoa isaky ny asa (Ar)",reward),field("Asa azo atao isan’andro",dailyLimit),add);
    const planMessage=el("p");planMessage.id="vipAdminPlanMessage";planForm.append(planMessage);
    adminRoot.append(planForm);
    const planList=el("div");planList.id="vipAdminPlans";adminRoot.append(planList);
    adminRoot.append(el("h4",t().payments));
    const payMessage=el("p");payMessage.id="vipAdminPaymentMessage";adminRoot.append(payMessage);
    const tableWrap=el("div",undefined,"admin-member-table-wrap"),table=el("table",undefined,"admin-member-table");
    const head=el("thead"),row=el("tr");["Mpikambana","Tolotra","Vola","Fomba / Référence","Porofo","Sata","Hetsika"].forEach(v=>row.append(el("th",v)));head.append(row);
    const body=el("tbody");body.id="vipAdminPaymentRows";table.append(head,body);tableWrap.append(table);adminRoot.append(tableWrap);
    dashboard.querySelector(".admin-panel")?.append(adminRoot);
    planForm.addEventListener("submit",async e=>{
      e.preventDefault();add.disabled=true;
      const {error}=await client.from("vip_plans").insert({name:name.value.trim(),price_ariary:Number(price.value),duration_days:120,daily_video_limit:Number(dailyLimit.value),reward_per_task:Number(reward.value),is_active:true});
      add.disabled=false;
      if(error){message(planMessage,t().error+error.message,true);return;}
      planForm.reset();message(planMessage,"Voatahiry ny tolotra VIP.");await loadAdmin();
    });
  }
  async function loadAdmin(){
    if(currentRole!=="super_admin")return;
    const plansNode=document.querySelector("#vipAdminPlans"),body=document.querySelector("#vipAdminPaymentRows"),payMessage=document.querySelector("#vipAdminPaymentMessage");
    if(!plansNode||!body)return;
    const [plans,payments]=await Promise.all([
      client.from("vip_plans").select("id,name,price_ariary,duration_days,daily_video_limit,reward_per_task,is_active").order("created_at",{ascending:false}),
      client.from("vip_payments").select("id,member_id,amount,payment_method,sender_name,sender_phone,transaction_reference,proof_path,status,created_at,vip_plans(name)").eq("status","pending").order("created_at")
    ]);
    plansNode.replaceChildren();
    (plans.data||[]).slice().sort((a,b)=>{
      const tierA=Number((String(a.name).match(/^V(\d+)/i)||[])[1]||0);
      const tierB=Number((String(b.name).match(/^V(\d+)/i)||[])[1]||0);
      if(tierA&&tierB&&tierA!==tierB)return tierA-tierB;
      if(tierA!==tierB)return tierB-tierA;
      return Number(a.price_ariary)-Number(b.price_ariary);
    }).forEach(p=>{
      const line=el("div",undefined,"vip-admin-plan");
      line.append(el("span",p.name+" — "+Number(p.price_ariary).toLocaleString()+" Ar / "+Number(p.duration_days||120)+" andro · "+Number(p.daily_video_limit||5)+" asa/andro · "+Number(p.reward_per_task||0).toLocaleString()+" Ar/asa"));
      const toggle=el("button",p.is_active?t().disabled:t().enable,"secondary-button");toggle.type="button";
      toggle.addEventListener("click",async()=>{toggle.disabled=true;const {error}=await client.from("vip_plans").update({is_active:!p.is_active,updated_at:new Date().toISOString()}).eq("id",p.id);if(error)message(payMessage,t().error+error.message,true);await loadAdmin();});
      line.append(toggle);plansNode.append(line);
    });
    body.replaceChildren();
    if(payments.error){message(payMessage,t().error+payments.error.message,true);return;}
    if(!(payments.data||[]).length)message(payMessage,t().noPayments);
    for(const p of payments.data||[]){
      const tr=el("tr");
      [p.member_id,p.vip_plans?.name||"VIP",Number(p.amount).toLocaleString()+" Ar",((p.payment_method==="mvola"?"MVola":"Airtel Money")+" · "+p.sender_name+" · "+p.sender_phone+" · "+p.transaction_reference)].forEach(v=>tr.append(el("td",v)));
      const proofCell=el("td"),open=el("button","Jereo","secondary-button");open.type="button";
      open.addEventListener("click",async()=>{const {data,error}=await client.storage.from("vip-payment-proofs").createSignedUrl(p.proof_path,300);if(error){message(payMessage,t().error+error.message,true);return;}window.open(data.signedUrl,"_blank","noopener");});proofCell.append(open);tr.append(proofCell);
      tr.append(el("td",p.status));
      const actions=el("td");
      for(const [decision,label] of [["approved",t().approve],["rejected",t().reject]]){
        const btn=el("button",label,"secondary-button");btn.type="button";
        btn.addEventListener("click",async()=>{let notes=null;if(decision==="rejected"){notes=window.prompt("Antony fandavana (tsy voatery):");if(notes===null)return;}if(!window.confirm("Hamarino ny fanapahan-kevitra?"))return;btn.disabled=true;const {error}=await client.rpc("review_vip_payment",{p_payment_id:p.id,p_decision:decision,p_admin_notes:notes});if(error){message(payMessage,t().error+error.message,true);btn.disabled=false;return;}message(payMessage,"Voarakitra ny fanapahan-kevitra.");await loadAdmin();});
        actions.append(btn);
      }
      tr.append(actions);body.append(tr);
    }
  }
  async function onSession(user){
    currentUser=user;currentRole=null;
    if(!user)return;
    const {data,error}=await client.from("profiles").select("role,account_status").eq("id",user.id).maybeSingle();
    if(error||!data||data.account_status!=="active")return;
    currentRole=data.role;
    if(currentRole==="member"){buildMember();await loadMember();}
    if(currentRole==="super_admin"){buildAdmin();await loadAdmin();}
  }
  client.auth.onAuthStateChange((_event,session)=>{const user=session?.user||null;setTimeout(()=>onSession(user),0);});
  document.querySelector("#language")?.addEventListener("change",()=>{if(currentRole==="member"){const old=memberRoot;memberRoot=null;old?.remove();buildMember();loadMember();}if(currentRole==="super_admin"){const old=adminRoot;adminRoot=null;old?.remove();buildAdmin();loadAdmin();}});
})();