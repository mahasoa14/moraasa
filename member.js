(() => {
 const client=window.moraasaSupabase, dashboard=document.querySelector("#memberDashboard"), email=document.querySelector("#memberEmail"), status=document.querySelector("#accountStatusValue"), out=document.querySelector("#signOutButton"), lang=document.querySelector("#language");
 const application=document.querySelector("#advertiserApplication"), form=document.querySelector("#advertiserApplicationForm"), message=document.querySelector("#advertiserApplicationMessage"), submit=document.querySelector("#advertiserApplicationSubmit");
 const dict={
  mg:{memberLabel:"Kaontin’ny mpikambana",welcome:"Tongasoa eto MoraAsa",signOut:"Hivoaka",accountStatus:"Satan’ny kaonty",taskStatus:"Asa azo raisina",noTasks:"Mbola tsy misy",rewardStatus:"Valisoa voamarina",dashboardNote:"Haseho eto ny asa rehefa misy fampielezan-kevitra tena misy sy voavatsy vola. Tsy mila mandoa vola mialoha ianao.",active:"Mavitrika",applyTitle:"Mangataka ho Annonceur",applyIntro:"Fenoy ny mombamomba ny orinasa na asa ataonao. Ny Super Admin no handinika ny fangatahana.",businessName:"Anaran'ny orinasa na activité",ownerName:"Anarana feno",phone:"Laharana finday",activityType:"Karazana activité",description:"Fanazavana fohy",applyButton:"Alefa ny fangatahana",pending:"Efa voaray ny fangatahanao. Miandry ny fanapahan-kevitry ny Super Admin.",approved:"Nankatoavina ny fangatahanao. Hamarinin’ny fitantanana ny fampandehanana ny kaonty Annonceur.",rejected:"Nolavina ny fangatahanao. Afaka mandefa fangatahana vaovao ianao.",sent:"Voaray ny fangatahana. Miandry fanamarinana.",error:"Nisy olana: ",loading:"Andraso kely..."},
  fr:{memberLabel:"Espace membre",welcome:"Bienvenue sur MoraAsa",signOut:"Déconnexion",accountStatus:"État du compte",taskStatus:"Missions disponibles",noTasks:"Aucune pour le moment",rewardStatus:"Récompenses validées",dashboardNote:"Les missions apparaîtront ici lorsqu'une campagne réelle et financée sera disponible. Aucun paiement anticipé n'est demandé.",active:"Actif",applyTitle:"Devenir annonceur",applyIntro:"Renseignez les informations de votre activité. Le Super Admin examinera la demande.",businessName:"Nom de l'entreprise ou activité",ownerName:"Nom complet",phone:"Numéro de téléphone",activityType:"Type d'activité",description:"Brève description",applyButton:"Envoyer la demande",pending:"Votre demande a été reçue et attend l'examen du Super Admin.",approved:"Votre demande est approuvée. L’activation de votre espace annonceur doit encore être finalisée.",rejected:"Votre demande a été refusée. Vous pouvez en envoyer une nouvelle.",sent:"Demande reçue. En attente de vérification.",error:"Une erreur est survenue : ",loading:"Veuillez patienter..."},
  en:{memberLabel:"Member area",welcome:"Welcome to MoraAsa",signOut:"Sign out",accountStatus:"Account status",taskStatus:"Available tasks",noTasks:"None yet",rewardStatus:"Verified rewards",dashboardNote:"Tasks will appear here when a real, funded campaign is available. No upfront payment is required.",active:"Active",applyTitle:"Apply to become an advertiser",applyIntro:"Enter your business details. The Super Admin will review your application.",businessName:"Business or activity name",ownerName:"Full name",phone:"Phone number",activityType:"Activity type",description:"Short description",applyButton:"Submit application",pending:"Your application was received and is awaiting Super Admin review.",approved:"Your application is approved. Your advertiser access still needs to be activated.",rejected:"Your application was rejected. You may submit a new one.",sent:"Application received. Awaiting review.",error:"An error occurred: ",loading:"Please wait..."}
 };
 function words(){return dict[lang?.value]||dict.mg}
 function translate(){const d=words();document.querySelectorAll("[data-member-i18n]").forEach(n=>{if(d[n.dataset.memberI18n])n.textContent=d[n.dataset.memberI18n]});if(submit)submit.textContent=d.applyButton}
 function showMessage(text,isError=false){if(!message)return;message.textContent=text;message.classList.toggle("error",isError)}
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
 async function render(user){
  // Ny admin.js irery no mitantana ny fampisehoana ny pejy fidirana sy ny dashboard.
  if(!user)return;
  email.textContent=user.email||"";
  if(client){
   const {data,error}=await client.from("profiles").select("role,account_status").eq("id",user.id).maybeSingle();
   if(error){application.hidden=true;return}
   await loadApplication(user,data);
  }
 }
 lang?.addEventListener("change",translate);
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
 client.auth.getSession().then(({data,error})=>{if(error)console.error(error);render(data?.session?.user||null);translate()});
 client.auth.onAuthStateChange((_event,session)=>{render(session?.user||null);translate()});
})();