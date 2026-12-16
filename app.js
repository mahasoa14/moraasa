const translations = {
  mg: {navHow:"Fomba fiasany",navAbout:"Momba anay",eyebrow:"Sehatra asa an-tserasera",headline:"Mitadiava asa madinika, mandrosoa tsikelikely.",intro:"MoraAsa dia sehatra mampifandray mpikambana sy orinasa eto Madagasikara. Afaka mijery vidéo dokam-barotra 15 segondra sy misafidy réaction ny mpikambana mba hahazoana valisoa rehefa misy campagne voavatsy vola.",cta:"Fantaro ny fomba fiasany",notice:"Ny vidéo dia miseho rehefa voamarina ny fandoavana sy nankatoavin’ny Super Admin ny campagne.",sampleTask:"Asa vita",sampleDesc:"Dingana iray isaky ny mandeha",accountLabel:"Kaontinao",accountTitle:"Mamorona kaonty na midira",accountIntro:"Ampidiro ny nomerao finday sy tenimiafinao.",fullNameLabel:"Anarana feno",fullNameRequired:"Ampidiro ny anaranao feno.",phoneLabel:"Nomerao finday",phoneRequired:"Ampidiro ny nomerao finday.",confirmPasswordLabel:"Confirme mot de passe",passwordMismatch:"Tsy mitovy ny tenimiafina sy ny fanamafisana azy.",signupTab:"Misoratra anarana",loginTab:"Hiditra",passwordLabel:"Mot de passe (8 tarehintsoratra farafahakeliny)",signupButton:"Mamorona kaonty",loginButton:"Hiditra",forgotPassword:"Adino ny tenimiafina?",authReady:"Ampidiro ny nomerao finday sy ny tenimiafinao.",stepsLabel:"Dingana tsotra",stepsTitle:"Ahoana no fiasany?",step1Title:"Mamorona kaonty",step1Text:"Misoratra amin’ny nomerao finday sy tenimiafinao.",step2Title:"Mijery vidéo",step2Text:"Mijery vidéo 15 segondra ary misafidy réaction iray.",step3Title:"Mahazo valisoa",step3Text:"Voarakitra ho azy ny valisoa ary afaka mangataka retrait amin’ny MVola na Airtel Money.",aboutLabel:"Ny tanjonay",aboutTitle:"Asa mazava. Fitsipika mazava.",aboutText:"Ny tanjon'ny MoraAsa dia ny hanolotra sehatra tsotra sy mangarahara. Haseho mazava foana ny fepetra sy ny valisoa amin’ny asa tsirairay.",footer:"© 2026 MoraAsa. Asa mazava, fitsipika mazava.",msgCheckEmail:"Voaforona ny kaonty. Afaka miditra amin’ny nomerao finday sy tenimiafinao ianao.",msgLoginOk:"Tafiditra soa aman-tsara ianao.",msgError:"Nisy olana: ",msgWorking:"Andraso kely..."},
  fr: {navHow:"Fonctionnement",navAbout:"À propos",eyebrow:"Plateforme de travail en ligne",headline:"Trouvez de petites missions, avancez étape par étape.",intro:"MoraAsa met en relation des membres et des entreprises à Madagascar. Les membres peuvent regarder des vidéos publicitaires de 15 secondes et choisir une réaction pour recevoir une récompense lorsqu’une campagne est financée.",cta:"Découvrir le fonctionnement",notice:"Les vidéos apparaissent après vérification du paiement et approbation de la campagne par le Super Admin.",sampleTask:"Tâche terminée",sampleDesc:"Une étape à la fois",accountLabel:"Votre compte",accountTitle:"Créer un compte ou se connecter",accountIntro:"Saisissez votre numéro de téléphone et votre mot de passe.",fullNameLabel:"Nom complet",fullNameRequired:"Veuillez saisir votre nom complet.",phoneLabel:"Numéro de téléphone",phoneRequired:"Veuillez saisir votre numéro de téléphone.",confirmPasswordLabel:"Confirmer le mot de passe",passwordMismatch:"Les mots de passe ne correspondent pas.",signupTab:"Créer un compte",loginTab:"Connexion",passwordLabel:"Mot de passe (8 caractères minimum)",signupButton:"Créer mon compte",loginButton:"Se connecter",forgotPassword:"Mot de passe oublié ?",authReady:"Saisissez votre numéro et votre mot de passe.",stepsLabel:"Étapes simples",stepsTitle:"Comment ça marche ?",step1Title:"Créer un compte",step1Text:"Créez un compte avec votre numéro et un mot de passe.",step2Title:"Regarder une vidéo",step2Text:"Regarder une vidéo de 15 secondes et choisir une réaction.",step3Title:"Recevoir une récompense",step3Text:"La récompense est enregistrée automatiquement; le retrait se demande par MVola ou Airtel Money.",aboutLabel:"Notre objectif",aboutTitle:"Des tâches claires. Des règles claires.",aboutText:"MoraAsa vise à proposer une plateforme simple et transparente. Les conditions et les récompenses éventuelles seront toujours clairement indiquées.",footer:"© 2026 MoraAsa. Des missions claires, des règles claires.",msgCheckEmail:"Compte créé. Vous pouvez vous connecter avec votre numéro et votre mot de passe.",msgLoginOk:"Connexion réussie.",msgError:"Une erreur est survenue : ",msgWorking:"Veuillez patienter..."},
  en: {navHow:"How it works",navAbout:"About",eyebrow:"Online work platform",headline:"Find small tasks and move forward one step at a time.",intro:"MoraAsa connects members and businesses in Madagascar. Members can watch 15-second advertising videos and choose a reaction to earn a reward when a campaign is funded.",cta:"See how it works",notice:"Videos appear after payment is verified and the Super Admin approves the campaign.",sampleTask:"Task completed",sampleDesc:"One step at a time",accountLabel:"Your account",accountTitle:"Create an account or sign in",accountIntro:"Enter your phone number and password.",fullNameLabel:"Full name",fullNameRequired:"Please enter your full name.",phoneLabel:"Phone number",phoneRequired:"Please enter your phone number.",confirmPasswordLabel:"Confirm password",passwordMismatch:"The passwords do not match.",signupTab:"Sign up",loginTab:"Sign in",passwordLabel:"Password (at least 8 characters)",signupButton:"Create account",loginButton:"Sign in",forgotPassword:"Forgot password?",authReady:"Enter your phone number and password.",stepsLabel:"Simple steps",stepsTitle:"How does it work?",step1Title:"Create an account",step1Text:"Create an account with your phone number and password.",step2Title:"Watch a video",step2Text:"Watch a 15-second video and choose one reaction.",step3Title:"Receive a reward",step3Text:"Rewards are recorded automatically; request withdrawals through MVola or Airtel Money.",aboutLabel:"Our goal",aboutTitle:"Clear tasks. Clear rules.",aboutText:"MoraAsa aims to offer a simple and transparent platform. Conditions and any rewards will always be clearly stated.",footer:"© 2026 MoraAsa. Clear tasks, clear rules.",msgCheckEmail:"Account created. Sign in with your phone number and password.",msgLoginOk:"You are signed in.",msgError:"Something went wrong: ",msgWorking:"Please wait..."}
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
  document.querySelector("#signupFullNameField").hidden = authMode !== "signup";
  document.querySelector("#authFullName").required = authMode === "signup";
  document.querySelector("#signupPhoneField").hidden = authMode !== "signup";
  document.querySelector("#authPhone").required = authMode === "signup";
  document.querySelector("#loginPhoneField").hidden = authMode !== "login";
  document.querySelector("#authLoginPhone").required = authMode === "login";
  document.querySelector("#confirmPasswordField").hidden = authMode !== "signup";
  document.querySelector("#authConfirmPassword").required = authMode === "signup";
  document.querySelector("#resetPassword").hidden = authMode !== "login";
  document.querySelector("#passwordResetForm").hidden = true;
  document.querySelector("#authForm").hidden = false;
  document.querySelector("#authPassword").autocomplete = authMode === "signup" ? "new-password" : "current-password";
}

languageSelect.addEventListener("change", (event) => setLanguage(event.target.value));
document.querySelector("#signupTab").addEventListener("click", () => { authMode = "signup"; updateAuthMode(); showAuthMessage(translations[currentLanguage].authReady); });
document.querySelector("#loginTab").addEventListener("click", () => { authMode = "login"; updateAuthMode(); showAuthMessage(translations[currentLanguage].authReady); });
const supabaseReady = Boolean(window.supabase && window.MORAASA_SUPABASE_URL && window.MORAASA_SUPABASE_PUBLISHABLE_KEY);
const supabaseClient = supabaseReady ? window.supabase.createClient(window.MORAASA_SUPABASE_URL, window.MORAASA_SUPABASE_PUBLISHABLE_KEY) : null;
window.moraasaSupabase = supabaseClient;
function normalizeMadagascarPhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 10) digits = "261" + digits.slice(1);
  if (!digits.startsWith("261") && digits.length >= 9 && digits.length <= 12) digits = "261" + digits;
  return "+" + digits;
}

async function getMemberAuthErrorMessage(error, data) {
  if (data?.error) return data.error;
  // Supabase FunctionsHttpError keeps the actual HTTP response in error.context.
  try {
    const response = error?.context;
    if (response && typeof response.clone === "function") {
      const payload = await response.clone().json();
      if (payload?.error) return payload.error;
      if (payload?.message) return payload.message;
    }
  } catch (_) {
    // Fall back to the SDK message when the response has no JSON body.
  }
  return error?.message || "Hadisoana tsy fantatra.";
}

document.querySelector("#authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) { showAuthMessage("Tsy tafapetraka ny fifandraisana amin'ny Supabase. Hamarino ny internet sy ny config.", true); return; }
  const fullName = document.querySelector("#authFullName").value.trim();
  const phoneInput = authMode === "signup" ? document.querySelector("#authPhone").value : document.querySelector("#authLoginPhone").value;
  const phone = normalizeMadagascarPhone(phoneInput);
  const password = document.querySelector("#authPassword").value;
  const confirmPassword = document.querySelector("#authConfirmPassword").value;
  const t = translations[currentLanguage];
  if (authMode === "signup" && fullName.length < 2) { showAuthMessage(t.fullNameRequired, true); return; }
  if (!phoneInput.trim()) { showAuthMessage(t.phoneRequired, true); return; }
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) { showAuthMessage("Tsy mety ny endriky ny nomerao finday. Ohatra: 034 00 000 00.", true); return; }
  if (authMode === "signup" && password !== confirmPassword) { showAuthMessage(t.passwordMismatch, true); return; }
  if (password.length < 8) { showAuthMessage(t.passwordLabel, true); return; }
  const button = document.querySelector("#authSubmit");
  button.disabled = true;
  showAuthMessage(t.msgWorking);
  try {
    if (authMode === "signup") {
      const { data, error } = await supabaseClient.functions.invoke("member-auth", {
        body: { action: "signup", full_name: fullName, phone, password }
      });
      if (error) throw new Error(await getMemberAuthErrorMessage(error, data));
      if (data?.error) throw new Error(data.error);
      // Rehefa voaforona ny kaonty dia andramana avy hatrany ny fidirana,
      // mba tsy hijanona eo amin'ny pejy fisoratana anarana ny mpikambana.
      const { data: loginData, error: loginError } = await supabaseClient.functions.invoke("member-auth", {
        body: { action: "login", phone, password }
      });
      if (loginError) {
        authMode = "login";
        updateAuthMode();
        document.querySelector("#authLoginPhone").value = phoneInput;
        throw new Error("Voaforona ny kaonty, saingy tsy tafiditra ho azy. Miverena amin'ny Hiditra ary ampiasao ilay nomerao sy tenimiafinao. Antsipiriany: " + await getMemberAuthErrorMessage(loginError, loginData));
      }
      if (!loginData?.session) {
        authMode = "login";
        updateAuthMode();
        document.querySelector("#authLoginPhone").value = phoneInput;
        throw new Error(loginData?.error || "Voaforona ny kaonty, saingy tsy nahazo session fidirana. Midira amin'ny nomerao sy tenimiafinao.");
      }
      const { error: signupSessionError } = await supabaseClient.auth.setSession(loginData.session);
      if (signupSessionError) throw signupSessionError;
      showAuthMessage(t.msgLoginOk);
    } else {
      const { data, error } = await supabaseClient.functions.invoke("member-auth", {
        body: { action: "login", phone, password }
      });
      if (error) throw new Error(await getMemberAuthErrorMessage(error, data));
      if (data?.error) throw new Error(data.error);
      if (!data?.session) throw new Error("Tsy nahazo session fidirana.");
      const { error: sessionError } = await supabaseClient.auth.setSession(data.session);
      if (sessionError) throw sessionError;
      showAuthMessage(t.msgLoginOk);
    }
  } catch (error) {
    showAuthMessage(t.msgError + error.message, true);
  } finally {
    button.disabled = false;
  }
});
const resetButton = document.querySelector("#resetPassword");
const resetForm = document.querySelector("#passwordResetForm");
const resetCodeFields = document.querySelector("#resetCodeFields");
let resetPhoneE164 = "";
resetButton.addEventListener("click", () => {
  if (authMode !== "login") return;
  const enteredPhone = document.querySelector("#authLoginPhone").value.trim();
  document.querySelector("#resetPhone").value = enteredPhone;
  document.querySelector("#authForm").hidden = true;
  resetForm.hidden = false;
  resetCodeFields.hidden = true;
  showAuthMessage("Ampidiro ny nomerao finday handefasana kaody SMS.");
});
document.querySelector("#cancelPasswordReset").addEventListener("click", () => {
  resetForm.hidden = true;
  document.querySelector("#authForm").hidden = false;
  showAuthMessage(translations[currentLanguage].authReady);
});
document.querySelector("#sendResetCode").addEventListener("click", async () => {
  const button = document.querySelector("#sendResetCode");
  const rawPhone = document.querySelector("#resetPhone").value.trim();
  resetPhoneE164 = normalizeMadagascarPhone(rawPhone);
  if (!/^\\+261\\d{9}$/.test(resetPhoneE164)) {
    showAuthMessage("Tsy mety ny nomerao. Ohatra: 034 00 000 00.", true);
    return;
  }
  if (!supabaseClient) {
    showAuthMessage("Tsy tafapetraka ny fifandraisana amin'ny Supabase.", true);
    return;
  }
  button.disabled = true;
  showAuthMessage("Mandefa kaody SMS. Andraso kely...");
  try {
    const { error } = await supabaseClient.auth.signInWithOtp({
      phone: resetPhoneE164,
      options: { shouldCreateUser: false, channel: "sms" }
    });
    if (error) throw error;
    resetCodeFields.hidden = false;
    showAuthMessage("Nalefa ny fangatahana kaody SMS. Jereo ny hafatra amin’ny findainao.");
  } catch (error) {
    showAuthMessage("Tsy afaka nandefa kaody SMS: " + (error?.message || "Hadisoana tsy fantatra."), true);
  } finally {
    button.disabled = false;
  }
});
resetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const token = document.querySelector("#resetOtp").value.trim();
  const newPassword = document.querySelector("#resetNewPassword").value;
  const confirmPassword = document.querySelector("#resetConfirmPassword").value;
  const button = document.querySelector("#confirmPasswordReset");
  if (!resetPhoneE164 || !token) {
    showAuthMessage("Ampidiro aloha ny kaody SMS.", true);
    return;
  }
  if (newPassword.length < 8) {
    showAuthMessage("Tokony ho 8 tarehintsoratra farafahakeliny ny tenimiafina vaovao.", true);
    return;
  }
  if (newPassword !== confirmPassword) {
    showAuthMessage("Tsy mitovy ny tenimiafina vaovao sy ny fanamafisana azy.", true);
    return;
  }
  button.disabled = true;
  showAuthMessage("Manamarina ny kaody ary manova ny tenimiafina...");
  try {
    const { error: verifyError } = await supabaseClient.auth.verifyOtp({
      phone: resetPhoneE164, token, type: "sms"
    });
    if (verifyError) throw verifyError;
    const { error: updateError } = await supabaseClient.auth.updateUser({ password: newPassword });
    if (updateError) throw updateError;
    await supabaseClient.auth.signOut();
    resetForm.reset();
    resetCodeFields.hidden = true;
    resetForm.hidden = true;
    document.querySelector("#authForm").hidden = false;
    document.querySelector("#authLoginPhone").value = resetPhoneE164;
    showAuthMessage("Vita ny fanovana tenimiafina. Midira amin’ny nomerao sy ny tenimiafina vaovao.");
  } catch (error) {
    showAuthMessage("Tsy nahomby ny fanarenana: " + (error?.message || "Hadisoana tsy fantatra."), true);
  } finally {
    button.disabled = false;
  }
});

const adminLoginForm = document.querySelector("#adminLoginForm");
adminLoginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = document.querySelector("#adminLoginMessage");
  const button = document.querySelector("#adminLoginSubmit");
  const email = document.querySelector("#adminLoginEmail").value.trim();
  const password = document.querySelector("#adminLoginPassword").value;
  if (!supabaseClient) {
    message.textContent = "Tsy tafapetraka ny fifandraisana amin'ny Supabase.";
    message.classList.add("error");
    return;
  }
  if (!email || !password) {
    message.textContent = "Ampidiro ny mailaka sy ny tenimiafina.";
    message.classList.add("error");
    return;
  }
  button.disabled = true;
  message.classList.remove("error");
  message.textContent = "Andraso kely...";
  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!data?.user) throw new Error("Tsy nahazo kaonty voamarina.");
    message.textContent = "Voaray ny fidirana. Hamarinin'ny rafitra ny zo Super Admin...";
  } catch (error) {
    message.textContent = "Tsy nahomby ny fidirana: " + (error?.message || "Hadisoana tsy fantatra.");
    message.classList.add("error");
  } finally {
    button.disabled = false;
  }
});

setLanguage("mg");
