(() => {
  "use strict";
  const client = window.moraasaSupabase;
  if (!client) return;
  const table = "community_chat_messages";
  let currentUser = null;
  let currentRole = null;
  let channel = null;
  let loading = false;
  const escapeText = value => String(value ?? "");
  const labels = {idea:"Hevitra",question:"Fanontaniana",complaint:"Fitarainana",admin_reply:"Valin'ny Admin"};
  const make = (tag, cls, text) => {
    const el=document.createElement(tag);
    if(cls) el.className=cls;
    if(text!==undefined) el.textContent=text;
    return el;
  };
  function buildPanel(host, isAdmin) {
    if (!host || host.querySelector(".moraasa-community-chat")) return;
    const panel=make("section","moraasa-community-chat");
    panel.dataset.admin=isAdmin?"yes":"no";
    const heading=make("div","mcc-heading",isAdmin?"Chat iombonan'ny mpikambana":"Chat iombonana");
    const unread=make("span","mcc-unread",""); unread.hidden=true; unread.setAttribute("aria-live","polite");
    heading.append(unread); panel.append(heading);
    panel.append(make("p","mcc-intro","Asehoy eto ny hevitra, fanontaniana ary fitarainana. Hitan'ny mpikambana sy ny fitantanana ny hafatra rehetra."));
    const messages=make("div","mcc-messages");
    messages.setAttribute("aria-live","polite");
    const form=make("form","mcc-form");
    const category=make("select","mcc-category");
    category.setAttribute("aria-label","Karazana hafatra");
    (isAdmin?[["idea","Hevitra"],["question","Fanontaniana"],["complaint","Fitarainana"],["admin_reply","Valin'ny Admin"]]:[["idea","Hevitra"],["question","Fanontaniana"],["complaint","Fitarainana"]]).forEach(([v,l])=>{
      const option=make("option","",l); option.value=v; category.append(option);
    });
    const input=make("textarea","mcc-input");
    input.maxLength=2000; input.rows=3; input.required=true;
    input.placeholder="Soraty eto ny hafatrao (2 000 tarehintsoratra farafahabetsany)...";
    const controls=make("div","mcc-controls");
    const count=make("small","mcc-count","0 / 2000");
    const send=make("button","mcc-send","Alefa");
    send.type="submit";
    controls.append(count,send);
    form.append(category,input,controls);
    const status=make("p","mcc-status","");
    panel.append(messages,form,status);
    host.append(panel);
    input.addEventListener("input",()=>count.textContent=input.value.length+" / 2000");
    form.addEventListener("submit",async event=>{
      event.preventDefault();
      const body=input.value.trim();
      if(!body||!currentUser)return;
      send.disabled=true; status.textContent="Alefa...";
      const {error}=await client.from(table).insert({user_id:currentUser.id,category:category.value,body});
      send.disabled=false;
      if(error){status.textContent="Tsy voaray ny hafatra: "+error.message;status.classList.add("error");return;}
      input.value=""; count.textContent="0 / 2000"; status.textContent="Voaray ny hafatrao.";
      await loadMessages(messages,isAdmin);
    });
    panel._mcc={messages,status,isAdmin,unread};
    messages.addEventListener("click",markChatRead);
    loadMessages(messages,isAdmin);
  }
  function readKey(){return "moraasa-chat-read-"+(currentUser?.id||"guest");}
  function markChatRead(){if(!currentUser)return;localStorage.setItem(readKey(),new Date().toISOString());document.querySelectorAll(".mcc-unread").forEach(node=>{node.hidden=true;node.textContent="";});document.querySelectorAll(".inadvice-bell").forEach(node=>node.classList.remove("has-unread"));}
  async function loadMessages(target,isAdmin) {
    if(!target||loading)return;
    loading=true;
    const {data,error}=await client.from(table)
      .select("id,user_id,sender_name,sender_role,category,body,created_at")
      .order("created_at",{ascending:true}).limit(150);
    loading=false;
    target.replaceChildren();
    if(error){target.append(make("p","mcc-error","Tsy afaka naka hafatra. Hamarino raha efa napetraka ny Chat ao amin'ny Supabase."));return;}
    const lastRead=localStorage.getItem(readKey());
    const unreadCount=(data||[]).filter(row=>row.user_id!==currentUser?.id&&row.created_at&&(!lastRead||row.created_at>lastRead)).length;
    const badge=target.closest(".moraasa-community-chat")?.querySelector(".mcc-unread");
    if(badge){badge.textContent=unreadCount>99?"99+":String(unreadCount);badge.hidden=unreadCount===0;}
    document.querySelectorAll(".inadvice-bell").forEach(node=>node.classList.toggle("has-unread",unreadCount>0));
    if(!data?.length){target.append(make("p","mcc-empty","Mbola tsy misy hafatra. Afaka manoratra voalohany ianao."));return;}
    data.forEach(row=>{
      const item=make("article","mcc-message");
      if(row.sender_role==="super_admin"||row.sender_role==="admin")item.classList.add("mcc-admin-message");
      const top=make("div","mcc-message-top");
      const name=make("strong","mcc-sender",row.sender_name||"Mpikambana");
      const role=make("span","mcc-role",(row.sender_role==="super_admin"||row.sender_role==="admin")?"ADMIN": "MPK");
      const kind=make("span","mcc-kind",labels[row.category]||"Hafatra");
      top.append(name,role,kind);
      const body=make("p","mcc-body",row.body);
      const date=make("small","mcc-date",row.created_at?new Date(row.created_at).toLocaleString():"");
      item.append(top,body,date);
      if(isAdmin){
        const remove=make("button","mcc-delete","Esory");
        remove.type="button";
        remove.addEventListener("click",async()=>{
          if(!window.confirm("Esorina amin'ny chat public ve ity hafatra ity?"))return;
          remove.disabled=true;
          const {error:deleteError}=await client.from(table).delete().eq("id",row.id);
          if(deleteError){remove.disabled=false;window.alert("Tsy afaka nanala hafatra: "+deleteError.message);return;}
          item.remove();
        });
        item.append(remove);
      }
      target.append(item);
    });
    target.scrollTop=target.scrollHeight;
  }
  async function setupForUser(user) {
    currentUser=user||null;
    currentRole=null;
    if(!user)return;
    if(!localStorage.getItem(readKey()))localStorage.setItem(readKey(),new Date().toISOString());
    const {data,error}=await client.from("profiles").select("role,account_status").eq("id",user.id).maybeSingle();
    if(error||!data)return;
    currentRole=data.role;
    const isAdmin=data.role==="super_admin"||data.role==="admin";
    if(data.account_status!=="active")return;
    if(isAdmin){
      const adminDashboard=document.querySelector("#adminDashboard");
      if(adminDashboard) {
        let host=adminDashboard.querySelector("#adminCommunityChat");
        if(!host){host=make("div","admin-community-chat");host.id="adminCommunityChat";adminDashboard.prepend(host);}
        buildPanel(host,true);
      }
    } else {
      const home=document.querySelector('#memberDashboard [data-member-page="Accueil"]');
      if(home){
        let host=home.querySelector("#memberCommunityChat");
        if(!host){host=make("div","member-community-chat");host.id="memberCommunityChat";home.append(host);}
        buildPanel(host,false);
        const bell=document.querySelector("#memberDashboard .inadvice-bell");
        if(bell&&!bell.dataset.chatBound){bell.dataset.chatBound="yes";bell.setAttribute("role","button");bell.setAttribute("tabindex","0");bell.setAttribute("title","Hafatra vaovao");bell.addEventListener("click",()=>host.scrollIntoView({behavior:"smooth",block:"start"}));}
      }
    }
    if(channel){await client.removeChannel(channel);channel=null;}
    channel=client.channel("moraasa-community-chat")
      .on("postgres_changes",{event:"*",schema:"public",table},payload=>{
        document.querySelectorAll(".moraasa-community-chat .mcc-messages").forEach(node=>{
          const admin=node.closest(".moraasa-community-chat")?.dataset.admin==="yes";
          loadMessages(node,admin);
        });
      }).subscribe();
  }
  if(client.auth?.onAuthStateChange){
    client.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>setupForUser(session?.user||null),0);});
  }
  client.auth.getSession().then(({data})=>setupForUser(data?.session?.user||null));
  const observer=new MutationObserver(()=>{
    if(!currentUser)return;
    if(currentRole==="super_admin"||currentRole==="admin"){
      const dash=document.querySelector("#adminDashboard");
      if(dash&&!dash.hidden&&!dash.querySelector("#adminCommunityChat"))setupForUser(currentUser);
    } else {
      const home=document.querySelector('#memberDashboard [data-member-page="Accueil"]');
      if(home&&!home.querySelector("#memberCommunityChat"))setupForUser(currentUser);
    }
  });
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
})();