(() => {
  "use strict";
  const client = window.moraasaSupabase;
  const dashboard = document.querySelector("#adminDashboard");
  const root = document.querySelector("#adminRequestsInbox");
  if (!client || !dashboard || !root) return;

  const language = () => document.querySelector("#language")?.value || "mg";
  const words = {
    mg: {
      title:"Fangatahana rehetra", intro:"Eto amin'ny toerana iray no ahitanao ireo fangatahana mbola miandry fanapahan-kevitra.",
      refresh:"Havaozy", loading:"Ampidirina ny fangatahana...", empty:"Tsy misy fangatahana miandry amin'izao fotoana izao.",
      error:"Tsy afaka naka ny fangatahana", approve:"Ankatoavy", reject:"Lavina", confirm:"Hamarino ny fanapahan-kevitra?",
      reason:"Antony fandavana (tsy voatery):", saved:"Voatahiry ny fanapahan-kevitra.", stale:"Efa nohavaozina na tsy miandry intsony ity fangatahana ity.",
      advertiser:"Fisoratana annonceur", campaign:"Fandoavana campagne", campaignActivation:"Fanekena campagne", vip:"Fividianana VIP", withdrawal:"Fangatahana retrait", proof:"Porofo asa",
      sender:"Mpandefa", phone:"Finday", amount:"Vola", reference:"Référence", plan:"Tolotra", business:"Orinasa", owner:"Tompon'andraikitra",
      member:"Mpikambana", task:"Asa", date:"Daty", status:"Sata", proofLink:"Jereo ny porofo",
      paymentWarning:"Hamarino aloha amin'ny kaonty mpandray fa tena tafiditra ny vola. Hanamarina ny fandoavana ve?",
      count:"Miandry", paid:"Tsy mbola voaloa", missing:"Tsy misy antsipiriany"
    },
    fr: {
      title:"Toutes les demandes", intro:"Toutes les demandes en attente sont regroupées ici pour décision.",
      refresh:"Actualiser", loading:"Chargement des demandes...", empty:"Aucune demande en attente.",
      error:"Impossible de charger les demandes", approve:"Approuver", reject:"Refuser", confirm:"Confirmer cette décision ?",
      reason:"Motif du refus (facultatif) :", saved:"Décision enregistrée.", stale:"Cette demande a déjà été traitée ou n'est plus en attente.",
      advertiser:"Inscription annonceur", campaign:"Paiement de campagne", campaignActivation:"Validation de campagne", vip:"Achat VIP", withdrawal:"Demande de retrait", proof:"Preuve de tâche",
      sender:"Expéditeur", phone:"Téléphone", amount:"Montant", reference:"Référence", plan:"Offre", business:"Entreprise", owner:"Responsable",
      member:"Membre", task:"Tâche", date:"Date", status:"Statut", proofLink:"Voir la preuve",
      paymentWarning:"Vérifiez sur le compte destinataire que les fonds sont réellement reçus. Confirmer le paiement ?",
      count:"En attente", paid:"Non payé", missing:"Détails indisponibles"
    },
    en: {
      title:"All requests", intro:"All requests awaiting a decision are collected in one place.",
      refresh:"Refresh", loading:"Loading requests...", empty:"No requests are currently waiting.",
      error:"Could not load requests", approve:"Approve", reject:"Reject", confirm:"Confirm this decision?",
      reason:"Reason for rejection (optional):", saved:"Decision saved.", stale:"This request has already been handled or is no longer pending.",
      advertiser:"Advertiser application", campaign:"Campaign payment", campaignActivation:"Campaign approval", vip:"VIP purchase", withdrawal:"Withdrawal request", proof:"Task proof",
      sender:"Sender", phone:"Phone", amount:"Amount", reference:"Reference", plan:"Plan", business:"Business", owner:"Contact",
      member:"Member", task:"Task", date:"Date", status:"Status", proofLink:"View proof",
      paymentWarning:"Verify that the funds were actually received in the recipient account. Confirm payment?",
      count:"Pending", paid:"Not paid", missing:"Details unavailable"
    }
  };
  const t = () => words[language()] || words.mg;
  const el = (tag, value, cls) => {
    const node = document.createElement(tag);
    if (value !== undefined && value !== null) node.textContent = String(value);
    if (cls) node.className = cls;
    return node;
  };
  const money = value => Number(value || 0).toLocaleString() + " Ar";
  const shortId = value => value ? String(value).slice(0, 8) + "…" : "—";
  let adminId = null;
  let requests = [];
  let activeType = "all";
  let busy = false;

  const message = root.querySelector("#adminRequestsMessage");
  const list = root.querySelector("#adminRequestsList");
  const counter = root.querySelector("#adminRequestsCount");
  const refresh = root.querySelector("#refreshAdminRequests");
  const categories = root.querySelector("#adminRequestCategories");

  function setMessage(value, isError = false) {
    message.textContent = value || "";
    message.hidden = !value;
    message.classList.toggle("error", isError);
  }

  function addAction(actions, label, handler, className = "secondary-button") {
    const button = el("button", label, className);
    button.type = "button";
    button.addEventListener("click", async () => {
      if (busy) return;
      busy = true;
      button.disabled = true;
      try { await handler(); }
      finally { busy = false; button.disabled = false; }
    });
    actions.append(button);
  }

  function render() {
    list.replaceChildren();
    const types = [["all","Rehetra"],["advertiser",t().advertiser],["campaign",t().campaign],["campaignActivation",t().campaignActivation],["vip",t().vip],["withdrawal",t().withdrawal],["proof",t().proof]];
    categories.replaceChildren();
    types.forEach(([type,label]) => {
      const count = type === "all" ? requests.length : requests.filter(item => item.type === type).length;
      const button = el("button", label + " (" + count + ")", "admin-request-category" + (activeType === type ? " is-active" : ""));
      button.type = "button"; button.setAttribute("aria-pressed", String(activeType === type));
      button.addEventListener("click", () => { activeType = type; render(); }); categories.append(button);
    });
    const visible = activeType === "all" ? requests : requests.filter(item => item.type === activeType);
    counter.textContent = String(visible.length);
    if (!visible.length) { setMessage(requests.length ? "Tsy misy fangatahana amin'ity sokajy ity." : t().empty); return; }
    setMessage("");
    visible.sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    visible.forEach(item => {
      const card=el("article",undefined,"member-task-card"); card.style.marginBottom="12px";
      const top=el("div",undefined,"admin-members-heading");
      top.append(el("strong",item.label),el("small",item.created_at?new Date(item.created_at).toLocaleString():"—")); card.append(top);
      const details=el("div"); details.style.display="grid"; details.style.gap="5px";
      item.details.forEach(line=>details.append(el("p",line))); card.append(details);
      if(item.videoPath){
        const videoButton=el("button","Jereo ny vidéo","secondary-button");videoButton.type="button";
        videoButton.addEventListener("click",async()=>{
          const popup=window.open("about:blank","_blank");
          if(!popup){setMessage("Avelao ny navigateur hanokatra onglet vaovao hijerena vidéo.",true);return;}
          videoButton.disabled=true;const {data,error}=await client.storage.from("campaign-videos").createSignedUrl(item.videoPath,600);videoButton.disabled=false;
          if(error||!data?.signedUrl){popup.close();setMessage(t().error+": "+(error?.message||"Tsy afaka nanokatra ny vidéo."),true);return;}popup.location.href=data.signedUrl;
        });card.append(videoButton);
      }
      if(item.proofUrl){const link=el("a",t().proofLink);link.href=item.proofUrl;link.target="_blank";link.rel="noopener noreferrer";card.append(link);}
      else if(item.proofPath){
        const proofButton=el("button",t().proofLink,"secondary-button");proofButton.type="button";
        proofButton.addEventListener("click",async()=>{
          proofButton.disabled=true;const {data,error}=await client.storage.from("vip-payment-proofs").createSignedUrl(item.proofPath,300);proofButton.disabled=false;
          if(error||!data?.signedUrl){setMessage(t().error+": "+(error?.message||"Tsy afaka nanokatra ny porofo."),true);return;}window.open(data.signedUrl,"_blank","noopener");
        });card.append(proofButton);
      }
      card.append(el("p","Sata: "+(item.status||"pending")));
      const actions=el("div",undefined,"admin-members-actions");
      addAction(actions,t().approve,()=>decide(item,"approved"));addAction(actions,t().reject,()=>decide(item,"rejected"));card.append(actions);list.append(card);
    });
  }

  async function fetchAllPending(table, columns) {
    const rows = [];
    for (let offset = 0; ; offset += 500) {
      const result = await client.from(table).select(columns)
        .eq("status", "pending")
        .order("created_at", {ascending:false})
        .range(offset, offset + 499);
      if (result.error) return {data:null,error:result.error};
      const page = result.data || [];
      rows.push(...page);
      if (page.length < 500) return {data:rows,error:null};
    }
  }

  async function load() {
    if (!adminId) return;
    refresh.disabled = true;
    root.querySelector("#adminRequestsInboxTitle").textContent = t().title;
    root.querySelector(".admin-members-heading p").textContent = t().intro;
    refresh.textContent = t().refresh;
    setMessage(t().loading);
    list.replaceChildren();
    const queries = await Promise.all([
      fetchAllPending("advertiser_applications","id,user_id,business_name,owner_name,phone,activity_type,status,created_at"),
      fetchAllPending("campaign_payments","id,campaign_id,advertiser_id,payment_method,sender_name,sender_phone,amount,transaction_reference,proof_url,status,admin_notes,created_at"),
      fetchAllPending("campaigns","id,title,budget_total,budget_remaining,reward_per_task,status,video_path,video_duration_seconds,created_at"),
      fetchAllPending("vip_payments","id,member_id,amount,payment_method,sender_name,sender_phone,transaction_reference,proof_path,status,created_at,vip_plans(name)"),
      fetchAllPending("withdrawal_requests","id,member_id,method,phone,amount,status,created_at"),
      fetchAllPending("submissions","id,task_id,member_id,proof_text,proof_url,status,created_at")
    ]);
    refresh.disabled = false;
    const categories = [
      ["advertiser", queries[0]], ["campaign", queries[1]], ["campaignActivation", queries[2]], ["vip", queries[3]],
      ["withdrawal", queries[4]], ["proof", queries[5]]
    ];
    const failures = [];
    const next = [];
    for (const [type, result] of categories) {
      if (result.error) {
        failures.push(type + ": " + result.error.message);
        continue;
      }
      (result.data || []).forEach(row => {
        const base = {type, id:row.id, status:row.status, created_at:row.created_at};
        if (type === "advertiser") next.push({...base, label:t().advertiser, row,
          details:[t().business+": "+(row.business_name||"—"),t().owner+": "+(row.owner_name||"—"),t().phone+": "+(row.phone||"—"),"Activité: "+(row.activity_type||"—")]});
        if (type === "campaign") next.push({...base, label:t().campaign, row,
          details:[t().sender+": "+(row.sender_name||"—"),t().phone+": "+(row.sender_phone||"—"),t().amount+": "+money(row.amount),t().reference+": "+(row.transaction_reference||"—"),"Fomba: "+(row.payment_method||"—")],proofUrl:row.proof_url||null});
        if (type === "campaignActivation") next.push({...base, label:t().campaignActivation, row, videoPath:row.video_path||null,
          details:["Campagne: "+(row.title||"—"),"Tetibola: "+money(row.budget_total),"Valisoa: "+money(row.reward_per_task),"Vidéo: "+(row.video_duration_seconds||0)+"s"]});
        if (type === "vip") next.push({...base, label:t().vip, row,
          details:[t().member+": "+shortId(row.member_id),t().plan+": "+(row.vip_plans?.name||"VIP"),t().amount+": "+money(row.amount),t().sender+": "+(row.sender_name||"—"),t().phone+": "+(row.sender_phone||"—"),t().reference+": "+(row.transaction_reference||"—")],
          proofPath:row.proof_path||null});
        if (type === "withdrawal") next.push({...base, label:t().withdrawal, row,
          details:[t().member+": "+shortId(row.member_id),"Fomba: "+(row.method||"—"),t().phone+": "+(row.phone||"—"),t().amount+": "+money(row.amount)]});
        if (type === "proof") next.push({...base, label:t().proof, row,
          details:[t().member+": "+shortId(row.member_id),t().task+": "+shortId(row.task_id),row.proof_text||t().missing],proofUrl:row.proof_url||null});
      });
    }
    requests = next;
    render();
    if (failures.length) setMessage(t().error+": "+failures.join(" | "), true);
  }

  async function decide(item, decision) {
    if (!["approved","rejected"].includes(decision)) return;
    const reject = decision === "rejected";
    let reason = null;
    if (reject) {
      reason = window.prompt(t().reason);
      if (reason === null) return;
      reason = reason.trim() || null;
    }
    let ok = window.confirm(item.type === "campaign" && !reject
      ? t().paymentWarning
      : t().confirm);
    if (!ok) return;

    let error = null;
    if (item.type === "advertiser") {
      const result = await client.rpc("review_advertiser_application", {
        p_application_id:item.id, p_decision:decision, p_rejection_reason:reason
      });
      error = result.error;
    } else if (item.type === "campaignActivation") {
      if (!reject) {
        if (!item.row.video_path || Number(item.row.video_duration_seconds) !== 10) {
          setMessage("Tsy azo alefa: tsy mbola misy vidéo 10 segondra voatahiry.", true);
          return;
        }
        const funding = await client.from("campaign_payments").select("amount")
          .eq("campaign_id", item.row.id).eq("status", "confirmed");
        if (funding.error) { setMessage(t().error + ": " + funding.error.message, true); return; }
        const confirmed = (funding.data || []).reduce((sum, p) => sum + Number(p.amount || 0), 0);
        if (confirmed < Number(item.row.budget_total || 0)) {
          setMessage("Tsy azo alefa: mbola tsy voamarina ny fandoavana feno (" +
            money(confirmed) + " / " + money(item.row.budget_total) + ").", true);
          return;
        }
      }
      const result = await client.from("campaigns").update({status:reject?"rejected":"active"})
        .eq("id",item.id).eq("status","pending").select("id");
      error = result.error;
      if (!error && !result.data?.length) {
        setMessage(t().stale, true);
        await load();
        return;
      }
    } else if (item.type === "vip") {
      const result = await client.rpc("review_vip_payment", {
        p_payment_id:item.id, p_decision:decision, p_admin_notes:reason
      });
      error = result.error;
    } else if (item.type === "campaign") {
      const result = await client.from("campaign_payments").update({
        status:reject?"rejected":"confirmed",
        admin_notes:reason,
        reviewed_by:adminId,
        reviewed_at:new Date().toISOString(),
        updated_at:new Date().toISOString()
      }).eq("id",item.id).eq("status","pending").select("id");
      error = result.error;
      if (!error && !result.data?.length) {
        setMessage(t().stale, true);
        await load();
        return;
      }
    } else if (item.type === "withdrawal") {
      const result = await client.from("withdrawal_requests").update({
        status:decision,
        reviewed_by:adminId,
        reviewed_at:new Date().toISOString(),
        rejection_reason:reason
      }).eq("id",item.id).eq("status","pending").select("id");
      error = result.error;
      if (!error && !result.data?.length) {
        setMessage(t().stale, true);
        await load();
        return;
      }
    } else if (item.type === "proof") {
      const result = await client.from("submissions").update({
        status:decision,
        reviewed_by:adminId,
        reviewed_at:new Date().toISOString()
      }).eq("id",item.id).eq("status","pending").select("id");
      error = result.error;
      if (!error && !result.data?.length) {
        setMessage(t().stale, true);
        await load();
        return;
      }
      if (!error && decision === "approved") {
        // Proof approval does not mint rewards. Video rewards are created only
        // by submit_video_reaction inside the campaign-budget transaction.
        const rewardCheck = await client.from("rewards").select("id,status,amount")
          .eq("task_id", item.row.task_id).eq("member_id", item.row.member_id);
        if (rewardCheck.error) {
          setMessage("Nankatoavina ny porofo, saingy tsy voamarina ny valisoa: " + rewardCheck.error.message, true);
          await load();
          return;
        }
        const credited = (rewardCheck.data || []).filter(reward => reward.status === "credited");
        if (!credited.length) {
          setMessage("Nankatoavina ny porofo. Tsy namorona valisoa ny fanamarinana porofo; ny valisoa vidéo dia avy amin'ny réaction voarakitra ao amin'ny campagne.", true);
          await load();
          return;
        }
      }
    }

    if (error) {
      setMessage(t().error+": "+error.message, true);
      return;
    }
    setMessage(t().saved);
    await load();
  }

  async function route(user) {
    if (!user) { adminId = null; return; }
    const {data,error} = await client.from("profiles")
      .select("role,account_status").eq("id",user.id).maybeSingle();
    if (error || !data) return;
    if (data.role === "super_admin" && data.account_status === "active") {
      adminId = user.id;
      if (!root.dataset.ready) {
        root.dataset.ready = "true";
        refresh.addEventListener("click", load);
      }
      await load();
    } else {
      adminId = null;
    }
  }

  client.auth.onAuthStateChange((_event, session) => {
    const user = session?.user || null;
    setTimeout(() => route(user), 0);
  });
  client.auth.getSession().then(({data}) => route(data?.session?.user || null));
  document.querySelector("#language")?.addEventListener("change", () => {
    if (adminId) load();
  });
})();
