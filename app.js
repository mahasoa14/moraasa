const translations = {
  mg: {navHow:"Fomba fiasany",navAbout:"Momba anay",eyebrow:"Sehatra asa an-tserasera",headline:"Mitadiava asa madinika, mandrosoa tsikelikely.",intro:"MoraAsa dia sehatra kasaina hanampy ny olona hahita asa tsotra azo atao amin'ny finday na solosaina, araka ny fahafahana misy.",cta:"Fantaro ny fomba fiasany",notice:"Mbola amboarina ny sehatra. Ny asa sy ny fisintonam-bola dia miankina amin’ny asa voamarina sy ny valisoa voarakitra.",sampleTask:"Asa vita",sampleDesc:"Dingana iray isaky ny mandeha",accountLabel:"Kaontinao",accountTitle:"Mamorona kaonty na midira",accountIntro:"Fenoy ny anaranao, mailaka ary tenimiafinao. Tsy mila mandoa vola ianao.",fullNameLabel:"Anarana feno",fullNameRequired:"Ampidiro ny anaranao feno.",signupTab:"Misoratra anarana",loginTab:"Hiditra",emailLabel:"Adiresy mailaka",passwordLabel:"Tenimiafina (8 tarehintsoratra farafahakeliny)",signupButton:"Mamorona kaonty",loginButton:"Hiditra",forgotPassword:"Adino ny tenimiafina?",authReady:"Hampiasa mailaka hanamarinana ny kaonty izahay.",stepsLabel:"Dingana tsotra",stepsTitle:"Ahoana no fiasany?",step1Title:"Mamorona kaonty",step1Text:"Hisoratra anarana rehefa misokatra ny fisoratana.",step2Title:"Misafidy asa",step2Text:"Hijery ireo asa tena misy sy ny fepetra takiana.",step3Title:"Mandefa porofo",step3Text:"Hanao ny asa ary handefa porofo hohamarinina.",aboutLabel:"Ny tanjonay",aboutTitle:"Asa mazava. Fitsipika mazava.",aboutText:"Ny tanjon'ny MoraAsa dia ny hanolotra sehatra tsotra sy mangarahara. Tsy tokony handoa vola mialoha ny mpikambana vao mahazo mijery asa. Haseho mazava foana ny fepetra sy ny valisoa raha misy.",footer:"© 2026 MoraAsa. Dika fanombohana.",msgCheckEmail:"Jereo ny mailakao ary tsindrio ny rohy fanamarinana.",msgLoginOk:"Tafiditra soa aman-tsara ianao.",msgResetSent:"Nalefa ny rohy fanovana tenimiafina raha misy io mailaka io.",msgError:"Nisy olana: ",msgWorking:"Andraso kely..." },
  fr: {navHow:"Fonctionnement",navAbout:"À propos",eyebrow:"Plateforme de travail en ligne",headline:"Trouvez de petites missions, avancez étape par étape.",intro:"MoraAsa est une plateforme en préparation pour aider chacun à trouver des tâches simples réalisables sur téléphone ou ordinateur, selon les disponibilités.",cta:"Découvrir le fonctionnement",notice:"La plateforme est en cours de préparation. Les missions et retraits dépendent des tâches validées et des récompenses enregistrées.",sampleTask:"Tâche terminée",sampleDesc:"Une étape à la fois",accountLabel:"Votre compte",accountTitle:"Créer un compte ou se connecter",accountIntro:"Saisissez votre nom complet, votre e-mail et votre mot de passe. Aucun paiement n'est demandé.",fullNameLabel:"Nom complet",fullNameRequired:"Veuillez saisir votre nom complet.",signupTab:"Créer un compte",loginTab:"Connexion",emailLabel:"Adresse e-mail",passwordLabel:"Mot de passe (8 caractères minimum)",signupButton:"Créer mon compte",loginButton:"Se connecter",forgotPassword:"Mot de passe oublié ?",authReady:"Nous utiliserons votre e-mail pour vérifier votre compte.",stepsLabel:"Étapes simples",stepsTitle:"Comment ça marche ?",step1Title:"Créer un compte",step1Text:"L'inscription sera ouverte lorsque le service sera prêt.",step2Title:"Choisir une tâche",step2Text:"Consulter les tâches réellement disponibles et leurs conditions.",step3Title:"Envoyer une preuve",step3Text:"Effectuer la tâche et envoyer une preuve pour vérification.",aboutLabel:"Notre objectif",aboutTitle:"Des tâches claires. Des règles claires.",aboutText:"MoraAsa vise à proposer une plateforme simple et transparente. Aucun membre ne devrait payer à l'avance pour consulter les tâches. Les conditions et les récompenses éventuelles seront toujours clairement indiquées.",footer:"© 2026 MoraAsa. Version de démarrage.",msgCheckEmail:"Consultez votre e-mail et cliquez sur le lien de confirmation.",msgLoginOk:"Connexion réussie.",msgResetSent:"Si cette adresse existe, un lien de réinitialisation a été envoyé.",msgError:"Une erreur est survenue : ",msgWorking:"Veuillez patienter..." },
  en: {navHow:"How it works",navAbout:"About",eyebrow:"Online work platform",headline:"Find small tasks and move forward one step at a time.",intro:"MoraAsa is a platform in development to help people find simple tasks they can do on a phone or computer, depending on availability.",cta:"See how it works",notice:"The platform is being prepared. Tasks and withdrawals depend on verified assignments and recorded rewards.",sampleTask:"Task completed",sampleDesc:"One step at a time",accountLabel:"Your account",accountTitle:"Create an account or sign in",accountIntro:"Enter your full name, email and password. No payment is required.",fullNameLabel:"Full name",fullNameRequired:"Please enter your full name.",signupTab:"Sign up",loginTab:"Sign in",emailLabel:"Email address",passwordLabel:"Password (at least 8 characters)",signupButton:"Create account",loginButton:"Sign in",forgotPassword:"Forgot password?",authReady:"We will use your email to verify your account.",stepsLabel:"Simple steps",stepsTitle:"How does it work?",step1Title:"Create an account",step1Text:"Registration will open when the service is ready.",step2Title:"Choose a task",step2Text:"Browse tasks that are actually available and review their conditions.",step3Title:"Submit proof",step3Text:"Complete the task and submit proof for review.",aboutLabel:"Our goal",aboutTitle:"Clear tasks. Clear rules.",aboutText:"MoraAsa aims to offer a simple and transparent platform. Members should not have to pay upfront just to view tasks. Conditions and any rewards will always be clearly stated.",footer:"© 2026 MoraAsa. Starter version.",msgCheckEmail:"Check your email and click the confirmation link.",msgLoginOk:"You are signed in.",msgResetSent:"If this email exists, a password reset link has been sent.",msgError:"Something went wrong: ",msgWorking:"Please wait..." }
};
let currentLanguage = "mg";
let authMode = "signup";
const languageSelect = document.querySelector("#language");
function setLanguage(language) {
  currentLanguage = translations[language] ? language : "mg";
  const dictionary = translations[currentLanguage];
  document.documentElement.lang = currentLanguage;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (dictionary[key]) element.textContent = dictionary[key];
  });
  updateAuthMode();
}
function showAuthMessage(message, isError = false) {
  const node = document.querySelector("#authMessage");
  node.textContent = message;
  node.classList.toggle("error", isError);
}
function updateAuthMode() {
  const t = translations[currentLanguage];
  document.querySelector("#signupTab").classList.toggle("active", authMode === "signup");
  document.querySelector("#loginTab").classList.toggle("active", authMode === "login");
  document.querySelector("#authSubmit").textContent = authMode === "signup" ? t.signupButton : t.loginButton;
  const nameField = document.querySelector("#signupNameField");
  const fullNameInput = document.querySelector("#authFullName");
  nameField.hidden = authMode !== "signup";
  fullNameInput.required = authMode === "signup";
  document.querySelector("#authPassword").autocomplete = authMode === "signup" ? "new-password" : "current-password";
}
languageSelect.addEventListener("change", (event) => setLanguage(event.target.value));
document.querySelector("#signupTab").addEventListener("click", () => { authMode = "signup"; updateAuthMode(); showAuthMessage(translations[currentLanguage].authReady); });
document.querySelector("#loginTab").addEventListener("click", () => { authMode = "login"; updateAuthMode(); showAuthMessage(translations[currentLanguage].authReady); });
const supabaseReady = Boolean(window.supabase && window.MORAASA_SUPABASE_URL && window.MORAASA_SUPABASE_PUBLISHABLE_KEY);
const supabaseClient = supabaseReady ? window.supabase.createClient(window.MORAASA_SUPABASE_URL, window.MORAASA_SUPABASE_PUBLISHABLE_KEY) : null;
window.moraasaSupabase = supabaseClient;
document.querySelector("#authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) { showAuthMessage("Tsy tafapetraka ny fifandraisana amin'ny Supabase. Hamarino ny internet sy ny config.", true); return; }
  const email = document.querySelector("#authEmail").value.trim();
  const password = document.querySelector("#authPassword").value;
  const fullName = document.querySelector("#authFullName").value.trim();
  if (authMode === "signup" && !fullName) {
    showAuthMessage(translations[currentLanguage].fullNameRequired, true);
    return;
  }
  const button = document.querySelector("#authSubmit");
  button.disabled = true;
  showAuthMessage(translations[currentLanguage].msgWorking);
  try {
    if (authMode === "signup") {
      const { error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: window.location.href.split("#")[0]
        }
      });
      if (error) throw error;
      showAuthMessage(translations[currentLanguage].msgCheckEmail);
    } else {
      const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      showAuthMessage(translations[currentLanguage].msgLoginOk);
    }
  } catch (error) {
    showAuthMessage(translations[currentLanguage].msgError + error.message, true);
  } finally {
    button.disabled = false;
  }
});
document.querySelector("#resetPassword").addEventListener("click", async () => {
  if (!supabaseClient) { showAuthMessage("Tsy tafapetraka ny fifandraisana amin'ny Supabase.", true); return; }
  const email = document.querySelector("#authEmail").value.trim();
  if (!email) { showAuthMessage("Ampidiro aloha ny adiresy mailaka.", true); return; }
  try {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo: window.location.href.split("#")[0] });
    if (error) throw error;
    showAuthMessage(translations[currentLanguage].msgResetSent);
  } catch (error) {
    showAuthMessage(translations[currentLanguage].msgError + error.message, true);
  }
});
setLanguage("mg");
