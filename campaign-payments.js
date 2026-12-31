(() => {
  "use strict";
  const client = window.moraasaSupabase;
  if (!client) return;
  const lang = () => document.querySelector("#language")?.value || "mg";
  const text = {
    mg: {
      heading:"Famatsiam-bola ny campagne", intro:"Alefaso amin'ny iray amin'ireto laharana ofisialin'ny MoraAsa ireto ny vola. Tsy mandeha ho azy ny fanamarinana.", walletOwner:"Tompony: Hanitriniaina Mialisoa", copyNumber:"Adikao ny laharana", copied:"Voadika ny laharana!",
      mvola:"MVola", airtel:"Airtel Money", campaign:"Campagne miandry fandoavana", chooseCampaigns:"Afaka misafidy campagne maromaro miaraka ianao. Ampidiro ny fitambaran’ny tetibola asehon’izy ireo.", sender:"Anaran'ny nandefa vola", phone:"Laharana nandefa vola",
      amount:"Vola nalefa (Ar)", reference:"Référence / laharan'ny transaction", proof:"Rohy porofo (tsy voatery)", send:"Handefa porofo fandoavana",
      history:"Tantaran'ny fandoavana", loading:"Ampidirina...", none:"Mbola tsy misy fandoavana voarakitra.", sent:"Voaray ny porofo. Miandry fanamarinana ny Super Admin.",
      err:"Nisy olana: ", choose:"Safidio ny campagne", status:{pending:"Miandry fanamarinana",confirmed:"Voamarina",rejected:"Nolavina"},
      adminTitle:"Fanamarinana famatsiam-bola campagne", adminIntro:"Hamarino amin'ny kaonty MVola na Airtel Money fa tena voaray ny vola alohan'ny hanamarihana azy ho voamarina.",
      adminNone:"Tsy misy fandoavana miandry.", approve:"Hamarino fa voaray", reject:"Lavina", notes:"Fanamarihana (tsy voatery):",
      saved:"Voatahiry ny fanapahan-kevitra.", wallet:"Alefaso eto ny vola", warning:"Tsy porofo ampy ny sary na référence irery. Hamarino amin'ny kaonty mpandray ny tena fidiran'ny vola.",
      headers:["Campagne","Mpandefa / finday","Fomba","Vola","Référence","Porofo","Sata","Hetsika"],refresh:"Havaozy",methodLabel:"Fomba fandoavana"
    },
    fr: {
      heading:"Financement de campagne", intro:"Effectuez le transfert vers l'un des numéros officiels MoraAsa. La vérification n'est pas automatique.", walletOwner:"Titulaire : Hanitriniaina Mialisoa", copyNumber:"Copier le numéro", copied:"Numéro copié !",
      mvola:"MVola", airtel:"Airtel Money", campaign:"Campagnes en attente de paiement", chooseCampaigns:"Vous pouvez sélectionner plusieurs campagnes. Saisissez le total exact de leurs budgets.", sender:"Nom de l'expéditeur", phone:"Téléphone de l'expéditeur",
      amount:"Montant envoyé (Ar)", reference:"Référence / numéro de transaction", proof:"Lien de preuve (facultatif)", send:"Envoyer la preuve de paiement",
      history:"Historique des paiements", loading:"Chargement...", none:"Aucun paiement enregistré.", sent:"Preuve reçue. En attente de vérification du Super Admin.",
      err:"Une erreur est survenue : ", choose:"Choisir une campagne", status:{pending:"En attente",confirmed:"Confirmé",rejected:"Refusé"},
      adminTitle:"Vérification du financement", adminIntro:"Vérifiez sur le compte MVola ou Airtel Money que les fonds sont réellement reçus avant confirmation.",
      adminNone:"Aucun paiement en attente.", approve:"Confirmer la réception", reject:"Refuser", notes:"Note (facultative) :",
      saved:"Décision enregistrée.", wallet:"Envoyer le paiement à", warning:"Une capture ou une référence ne suffit pas. Vérifiez le crédit réel sur le compte destinataire.",
      headers:["Campagne","Expéditeur / téléphone","Moyen","Montant","Référence","Preuve","Statut","Action"],refresh:"Actualiser",methodLabel:"Moyen de paiement"
    },
    en: {
      heading:"Campaign funding", intro:"Transfer funds to one of these official MoraAsa numbers. Verification is manual, not automatic.", walletOwner:"Account holder: Hanitriniaina Mialisoa", copyNumber:"Copy number", copied:"Number copied!",
      mvola:"MVola", airtel:"Airtel Money", campaign:"Campaigns awaiting payment", chooseCampaigns:"You can select multiple campaigns. Enter the exact sum of their budgets.", sender:"Sender name", phone:"Sender phone number",
      amount:"Amount sent (Ar)", reference:"Transaction reference", proof:"Proof link (optional)", send:"Submit payment proof",
      history:"Payment history", loading:"Loading...", none:"No payments recorded yet.", sent:"Proof received. Awaiting Super Admin verification.",
      err:"An error occurred: ", choose:"Choose campaign", status:{pending:"Pending review",confirmed:"Confirmed",rejected:"Rejected"},
      adminTitle:"Campaign funding verification", adminIntro:"Check the receiving MVola or Airtel Money account and confirm funds were actually received.",
      adminNone:"No pending payments.", approve:"Confirm received", reject:"Reject", notes:"Notes (optional):",
      saved:"Decision saved.", wallet:"Send payment to", warning:"A screenshot or reference alone is not proof. Verify the actual incoming funds.",
      headers:["Campaign","Sender / phone","Method","Amount","Reference","Proof","Status","Action"],refresh:"Refresh",methodLabel:"Payment method"
    }
  };
  const tr = () => text[lang()] || text.mg;
  const el = (tag, value, cls) => { const n=document.createElement(tag); if(value!==undefined)n.textContent=value; if(cls)n.className=cls; return n; };
  const field = (label, control) => { const wrap=el("div"); wrap.append(el("label",label),control); return wrap; };
  const money = n => Number(n||0).toLocaleString()+" Ar";
  const statusLabel = s => tr().status[s] || s;
  let advertiserUserId = null;
  let adminUserId = null;

  function ensureAdvertiserUI(user) {
    const section=document.querySelector("#advertiserCampaignSection");
    const form=document.querySelector("#advertiserCampaignForm");
    if(!section||!form)return;
    if(document.querySelector("#campaignPaymentPanel")){translateAdvertiserUI();return;}
    const panel=el("section",undefined,"member-tasks"); panel.id="campaignPaymentPanel";
    panel.append(el("h3",tr().heading),el("p",tr().intro));
    const wallets=el("div",""); wallets.className="member-task-card";
    wallets.append(el("strong",tr().wallet),el("p","MVola : 0341900182"),el("p",tr().walletOwner),el("button",tr().copyNumber,"secondary-button"),el("p","Airtel Money : 033 793 8449"),el("p",tr().warning));
    const copyButton=wallets.querySelector("button");copyButton.type="button";
    copyButton.addEventListener("click",async()=>{
      const number="0341900182";
      try {
        if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(number);
        else { const input=el("textarea");input.value=number;input.setAttribute("readonly","");input.style.position="fixed";input.style.opacity="0";document.body.append(input);input.select();const ok=document.execCommand("copy");input.remove();if(!ok)throw new Error("copy"); }
        copyButton.textContent=tr().copied;
      } catch(_error) { copyButton.textContent=tr().copyNumber; }
    });
    panel.append(wallets);
    const paymentForm=el("form",undefined,"member-proof-form"); paymentForm.id="campaignPaymentForm";
    const campaignSelect=el("select");campaignSelect.name="campaign_id";campaignSelect.required=true;campaignSelect.multiple=true;campaignSelect.size=4;
    const method=el("select");method.name="payment_method";method.required=true;
    [["mvola","MVola"],["airtel_money","Airtel Money"]].forEach(([v,l])=>{const o=el("option",l);o.value=v;method.append(o)});
    const sender=el("input");sender.name="sender_name";sender.required=true;sender.maxLength=150;
    const phone=el("input");phone.name="sender_phone";phone.type="tel";phone.required=true;phone.maxLength=40;
    const amount=el("input");amount.name="amount";amount.type="number";amount.min="1";amount.step="1";amount.required=true;
    const reference=el("input");reference.name="transaction_reference";reference.required=true;reference.maxLength=180;
    const proof=el("input");proof.name="proof_url";proof.type="url";proof.placeholder="https://";proof.maxLength=1000;
    const submit=el("button",tr().send,"primary-button");submit.type="submit";
    paymentForm.append(field(tr().campaign,campaignSelect));
    const campaignHint=el("small",tr().chooseCampaigns);paymentForm.append(campaignHint);
    paymentForm.append(field(tr().mvola+" / "+tr().airtel,method),field(tr().sender,sender),field(tr().phone,phone),field(tr().amount,amount),field(tr().reference,reference),field(tr().proof,proof),submit);
    const message=el("p","","application-message");message.id="campaignPaymentMessage";message.setAttribute("role","status");
    const historyTitle=el("h4",tr().history),history=el("div");history.id="campaignPaymentHistory";
    panel.append(paymentForm,message,historyTitle,history);
    form.parentElement.insertBefore(panel,form.parentElement.querySelector("#advertiserCampaignList")?.nextSibling || null);
    paymentForm.addEventListener("submit",async ev=>{
      ev.preventDefault();
      const values=Object.fromEntries(new FormData(paymentForm).entries());
      const selectedOptions=Array.from(campaignSelect.selectedOptions).filter(option=>option.value);
      const selectedCampaigns=selectedOptions.map(option=>({id:option.value,budget:Number(option.dataset.budget||0)}));
      const amt=Number(values.amount);
      const expectedTotal=selectedCampaigns.reduce((sum,campaign)=>sum+campaign.budget,0);
      if(!selectedCampaigns.length||!values.sender_name.trim()||!values.sender_phone.trim()||!values.transaction_reference.trim()||
         !Number.isSafeInteger(amt)||amt<=0||!Number.isSafeInteger(expectedTotal)||amt!==expectedTotal){
        message.textContent=tr().err+"Safidio ny campagne rehetra tianao hovatsiana vola, ary ampidiro ny fitambaran’ny tetibolan’izy ireo marina.";
        message.classList.add("error");return;
      }
      if(values.proof_url.trim()){
        try{if(new URL(values.proof_url).protocol!=="https:")throw new Error("https");}
        catch(_e){message.textContent=tr().err+"Ampiasao rohy HTTPS azo antoka ho an'ny porofo.";message.classList.add("error");return;}
      }
      submit.disabled=true;message.textContent=tr().loading;message.classList.remove("error");
      const {data:duplicate,error:duplicateError}=await client.from("campaign_payments").select("id").eq("advertiser_id",user.id).eq("transaction_reference",values.transaction_reference.trim()).limit(1);
      if(duplicateError){submit.disabled=false;message.textContent=tr().err+duplicateError.message;message.classList.add("error");return;}
      if(duplicate?.length){submit.disabled=false;message.textContent=tr().err+"Efa nampiasaina tamin'ny fangatahana teo aloha io référence io.";message.classList.add("error");return;}
      const paymentRows=selectedCampaigns.map(campaign=>({
        campaign_id:campaign.id,advertiser_id:user.id,payment_method:values.payment_method,
        sender_name:values.sender_name.trim(),sender_phone:values.sender_phone.trim(),amount:campaign.budget,
        transaction_reference:values.transaction_reference.trim(),proof_url:values.proof_url.trim()||null,status:"pending"
      }));
      const {error}=await client.from("campaign_payments").insert(paymentRows);
      submit.disabled=false;
      if(error){message.textContent=tr().err+error.message;message.classList.add("error");return;}
      paymentForm.reset();message.textContent=tr().sent;await loadAdvertiser(user);
    });
  }

  function translateAdvertiserUI(){
    const panel=document.querySelector("#campaignPaymentPanel");if(!panel)return;
    const w=tr();
    const children=panel.children;
    if(children[0])children[0].textContent=w.heading;
    if(children[1])children[1].textContent=w.intro;
    const wallet=panel.querySelector(".member-task-card");
    if(wallet){
      if(wallet.children[0])wallet.children[0].textContent=w.wallet;
      if(wallet.children[2])wallet.children[2].textContent=w.walletOwner;
      if(wallet.children[3])wallet.children[3].textContent=w.copyNumber;
      if(wallet.children[5])wallet.children[5].textContent=w.warning;
    }
    const labels=[w.campaign,w.methodLabel,w.sender,w.phone,w.amount,w.reference,w.proof];
    panel.querySelectorAll("#campaignPaymentForm label").forEach((n,i)=>{if(labels[i])n.textContent=labels[i]});
    const campaignHint=panel.querySelector("#campaignPaymentForm small");if(campaignHint)campaignHint.textContent=w.chooseCampaigns;
    const submit=panel.querySelector("#campaignPaymentForm button[type=submit]");if(submit)submit.textContent=w.send;
    const historyTitle=panel.querySelector("#campaignPaymentHistory")?.previousElementSibling;if(historyTitle)historyTitle.textContent=w.history;
  }

  async function loadAdvertiser(user) {
    ensureAdvertiserUI(user);
    const select=document.querySelector("#campaignPaymentForm select[name=campaign_id]");
    const history=document.querySelector("#campaignPaymentHistory");
    const message=document.querySelector("#campaignPaymentMessage");
    if(!select||!history)return;
    const {data:campaigns,error:cError}=await client.from("campaigns").select("id,title,budget_total,status").eq("advertiser_id",user.id).order("created_at",{ascending:false});
    if(cError){message.textContent=tr().err+cError.message;message.classList.add("error");}
    select.replaceChildren();const placeholder=el("option",tr().choose);placeholder.value="";placeholder.disabled=true;placeholder.selected=true;select.append(placeholder);
    const pendingCampaigns=(campaigns||[]).filter(c=>c.status==="pending");
    pendingCampaigns.forEach(c=>{const o=el("option",c.title+" — "+money(c.budget_total));o.value=c.id;o.dataset.budget=String(Number(c.budget_total||0));select.append(o)});
    select.disabled=!pendingCampaigns.length;
    const submit=document.querySelector("#campaignPaymentForm button[type=submit]");if(submit)submit.disabled=!pendingCampaigns.length;
    history.replaceChildren(el("p",tr().loading));
    const {data,error}=await client.from("campaign_payments").select("id,campaign_id,payment_method,amount,transaction_reference,status,admin_notes,created_at").eq("advertiser_id",user.id).order("created_at",{ascending:false}).limit(100);
    history.replaceChildren();
    if(error){history.append(el("p",tr().err+error.message));return;}
    if(!data?.length){history.append(el("p",tr().none));return;}
    const campaignMap=Object.fromEntries((campaigns||[]).map(c=>[c.id,c.title]));
    data.forEach(row=>{
      const card=el("article",undefined,"member-task-card");
      card.append(el("strong",money(row.amount)),el("p",(row.payment_method==="mvola"?"MVola":"Airtel Money")+" · "+row.transaction_reference),
        el("p",campaignMap[row.campaign_id]||("Campagne "+String(row.campaign_id).slice(0,8))),
        el("p",statusLabel(row.status)),el("small",row.created_at?new Date(row.created_at).toLocaleString():""));
      if(row.admin_notes)card.append(el("p",row.admin_notes));
      history.append(card);
    });
  }

  function ensureAdminUI() {
    const panel=document.querySelector(".admin-panel");
    if(!panel||document.querySelector("#campaignPaymentAdmin"))return;
    const section=el("section",undefined,"admin-members");section.id="campaignPaymentAdmin";
    const heading=el("div",undefined,"admin-members-heading");
    const intro=el("div");intro.append(el("h3",tr().adminTitle),el("p",tr().adminIntro));
    const refresh=el("button","Havaozy","secondary-button");refresh.type="button";refresh.addEventListener("click",loadAdminPayments);
    heading.append(intro,refresh);
    const msg=el("p","","admin-list-message");msg.id="campaignPaymentAdminMessage";
    const wrap=el("div",undefined,"admin-member-table-wrap");
    const table=el("table",undefined,"admin-member-table");
    const thead=el("thead"),head=el("tr");
    tr().headers.forEach(v=>head.append(el("th",v)));
    thead.append(head);const tbody=el("tbody");tbody.id="campaignPaymentAdminBody";table.append(thead,tbody);wrap.append(table);
    section.append(heading,msg,wrap);
    const campaignSection=document.querySelector("#campaignManagementTitle")?.closest(".admin-members");
    if(campaignSection)campaignSection.after(section);else panel.append(section);
  }

  async function loadAdminPayments() {
    ensureAdminUI();
    const body=document.querySelector("#campaignPaymentAdminBody"),msg=document.querySelector("#campaignPaymentAdminMessage");
    if(!body||!msg)return;
    const section=document.querySelector("#campaignPaymentAdmin");
    if(section?.querySelector("h3"))section.querySelector("h3").textContent=tr().adminTitle;
    if(section?.querySelector(".admin-members-heading p"))section.querySelector(".admin-members-heading p").textContent=tr().adminIntro;
    document.querySelectorAll("#campaignPaymentAdmin thead th").forEach((th,i)=>{if(tr().headers[i])th.textContent=tr().headers[i]});
    const refresh=document.querySelector("#campaignPaymentAdmin button");if(refresh)refresh.textContent=tr().refresh;
    body.replaceChildren();msg.textContent=tr().loading;msg.classList.remove("error");
    const {data,error}=await client.from("campaign_payments").select("id,campaign_id,advertiser_id,payment_method,sender_name,sender_phone,amount,transaction_reference,proof_url,status,admin_notes,created_at").order("created_at",{ascending:false}).limit(200);
    if(error){msg.textContent=tr().err+error.message;msg.classList.add("error");return;}
    const ids=[...new Set((data||[]).map(r=>r.campaign_id))];
    let campaigns={};
    if(ids.length){const result=await client.from("campaigns").select("id,title,budget_total").in("id",ids);if(!result.error)(result.data||[]).forEach(c=>campaigns[c.id]=c);}
    const rows=data||[];
    rows.forEach(row=>{
      const c=campaigns[row.campaign_id]||{};
      const trNode=el("tr");
      const cells=[c.title||String(row.campaign_id).slice(0,8),row.sender_name+" / "+row.sender_phone,row.payment_method==="mvola"?"MVola":"Airtel Money",money(row.amount),row.transaction_reference,row.proof_url||"—",statusLabel(row.status)];
      cells.forEach((v,i)=>{const td=el("td",v);if(i===5&&row.proof_url){const link=el("a",row.proof_url);link.href=row.proof_url;link.target="_blank";link.rel="noopener noreferrer";td.replaceChildren(link);}trNode.append(td);});
      const actions=el("td");
      if(row.status==="pending"){
        const yes=el("button",tr().approve,"secondary-button");yes.type="button";
        yes.addEventListener("click",()=>reviewPayment(row,"confirmed"));
        const no=el("button",tr().reject,"secondary-button");no.type="button";
        no.addEventListener("click",()=>reviewPayment(row,"rejected"));
        actions.append(yes,no);
      } else actions.textContent=row.admin_notes||"—";
      trNode.append(actions);body.append(trNode);
    });
    if(!rows.length)msg.textContent=tr().adminNone;else msg.textContent=tr().warning;
  }

  async function reviewPayment(row,status) {
    const notes=window.prompt(tr().notes,row.admin_notes||"");
    if(notes===null)return;
    if(status==="confirmed"&&!window.confirm(tr().warning+"\n"+tr().approve+"?"))return;
    const {data:updatedRows,error}=await client.from("campaign_payments").update({
      status,admin_notes:notes.trim()||null,reviewed_by:adminUserId,reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()
    }).eq("id",row.id).eq("status","pending").select("id");
    const msg=document.querySelector("#campaignPaymentAdminMessage");
    if(error){msg.textContent=tr().err+error.message;msg.classList.add("error");return;}
    if(!updatedRows?.length){
      msg.textContent="Efa nohavaozina na tsy miandry intsony ity fandoavana ity. Havaozy ny lisitra.";
      msg.classList.add("error");await loadAdminPayments();return;
    }
    msg.textContent=tr().saved;await loadAdminPayments();
  }

  async function route(user) {
    if(!user)return;
    const {data,error}=await client.from("profiles").select("role,account_status").eq("id",user.id).maybeSingle();
    if(error||!data)return;
    if(data.role==="advertiser"&&data.account_status==="active"){advertiserUserId=user.id;loadAdvertiser(user);}
    if(data.role==="super_admin"&&data.account_status==="active"){adminUserId=user.id;loadAdminPayments();}
  }
  client.auth.onAuthStateChange((_event,session)=>{const user=session?.user||null;setTimeout(()=>route(user),0)});
  client.auth.getSession().then(({data})=>route(data?.session?.user||null));
  window.addEventListener("moraasa:campaign-updated",async()=>{
    const {data:{user}}=await client.auth.getUser();
    if(user){ensureAdvertiserUI(user);await loadAdvertiser(user);}
  });
  document.querySelector("#language")?.addEventListener("change",()=>{
    if(advertiserUserId)loadAdvertiser({id:advertiserUserId});
    if(adminUserId)loadAdminPayments();
  });
})();