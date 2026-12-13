(() => {
  "use strict";

  // Modely asa azo ampiasaina rehefa misy campagne tena voavatsy vola.
  // Tsy mamorona asa ao amin'ny database ity rakitra ity.
  const templates = {
    mg: [
      ["ad_view", "Mijery publicité", "Sokafy ny rohy nomena, jereo hatramin'ny farany ny publicité, ary soraty ny teny na kaody hita raha misy."],
      ["survey", "Mamaly fanadihadiana", "Sokafy ny rohy fanadihadiana, valio am-pahamarinana ny fanontaniana rehetra, ary alefaso ny valiny. Aza mampiditra angona manokana tsy ilaina."],
      ["website_test", "Mitsapa tranonkala", "Tsidiho ny tranonkala nomena, andramo ireo pejy sy rohy voalaza, ary soraty ny zavatra hitanao na ny olana sendra anao."],
      ["app_test", "Mitsapa application", "Ampiasao ilay application araka ny toromarika. Lazao izay mandeha tsara sy izay lesoka hitanao. Aza mandoa vola na mampiditra tenimiafina amin'ny asa."],
      ["product_feedback", "Manome hevitra momba vokatra", "Jereo ny famaritana na sary nomena, ary manorata hevitra fohy sy marina araka ny zavatra hitanao."],
      ["data_entry", "Mampiditra angona tsotra", "Adikao tsara ao amin'ny formulaire nomena ny fampahalalana ampahibemaso voatondro. Aza manangona na mizara angona manokana."],
      ["social_review", "Manamarina votoaty", "Vakio ny votoaty na publication nomena ary valio ny lisitra fanamarinana. Aza manao j'aime, commentaire na partage sandoka."],
      ["translation", "Mandika lahatsoratra fohy", "Adikao amin'ny fiteny voatondro ilay lahatsoratra, tehirizo ny heviny, ary avereno vakiana mba hanitsiana ny hadisoana."]
    ],
    fr: [
      ["ad_view", "Visionner une publicité", "Ouvrez le lien fourni, regardez la publicité jusqu'au bout et indiquez le mot ou code affiché, si demandé."],
      ["survey", "Répondre à un sondage", "Ouvrez le questionnaire, répondez honnêtement aux questions et envoyez vos réponses. Ne fournissez pas de données personnelles inutiles."],
      ["website_test", "Tester un site web", "Visitez le site indiqué, testez les pages et liens demandés, puis décrivez vos observations ou les problèmes rencontrés."],
      ["app_test", "Tester une application", "Utilisez l'application selon les consignes et signalez ce qui fonctionne ou les erreurs constatées. Aucun paiement ni mot de passe ne doit être demandé."],
      ["product_feedback", "Donner un avis sur un produit", "Consultez la description ou les images fournies et rédigez un avis bref et honnête."],
      ["data_entry", "Saisie de données simples", "Reportez avec exactitude les informations publiques indiquées dans le formulaire. Ne collectez ni ne partagez de données privées."],
      ["social_review", "Vérifier un contenu", "Lisez le contenu indiqué et remplissez la liste de vérification. N'effectuez pas de faux likes, commentaires ou partages."],
      ["translation", "Traduire un court texte", "Traduisez le texte dans la langue demandée, conservez son sens et relisez votre travail."]
    ],
    en: [
      ["ad_view", "Watch an advertisement", "Open the supplied link, watch the advertisement to the end, and enter the displayed word or code if requested."],
      ["survey", "Complete a survey", "Open the survey, answer honestly, and submit your responses. Do not provide unnecessary personal information."],
      ["website_test", "Test a website", "Visit the supplied website, test the requested pages and links, and report your observations or any issues."],
      ["app_test", "Test an application", "Use the application as instructed and report what works or any errors. No payment or password should be requested."],
      ["product_feedback", "Give product feedback", "Review the supplied description or images and write a brief, honest opinion."],
      ["data_entry", "Enter simple data", "Accurately enter the specified public information into the supplied form. Do not collect or share private data."],
      ["social_review", "Review content", "Read the specified content and complete the checklist. Do not perform fake likes, comments, or shares."],
      ["translation", "Translate a short text", "Translate the text into the requested language, preserve its meaning, and proofread your work."]
    ]
  };

  const language = document.querySelector("#language");
  const form = document.querySelector("#adminTaskForm");
  if (!form || form.querySelector("#adminTaskTemplate")) return;

  const title = document.querySelector("#adminTaskTitle");
  const instructions = document.querySelector("#adminTaskInstructions");
  if (!title || !instructions) return;

  const label = document.createElement("label");
  label.htmlFor = "adminTaskTemplate";
  label.id = "adminTaskTemplateLabel";
  const select = document.createElement("select");
  select.id = "adminTaskTemplate";
  select.innerHTML = '<option value="">-- Safidio ny modely (tsy voatery) --</option>';
  label.textContent = "Modely asa (tsy voatery)";
  const titleLabel = form.querySelector('label[for="adminTaskTitle"]');
  const anchor = titleLabel || title;
  form.insertBefore(label, anchor);
  form.insertBefore(select, anchor);

  function renderOptions() {
    const lang = ["mg", "fr", "en"].includes(language?.value) ? language.value : "mg";
    const placeholder = {mg:"-- Safidio ny modely (tsy voatery) --",fr:"-- Choisir un modèle (facultatif) --",en:"-- Choose a template (optional) --"}[lang];
    const labelText = {mg:"Modely asa (tsy voatery)",fr:"Modèle de tâche (facultatif)",en:"Task template (optional)"}[lang];
    label.textContent = labelText;
    select.replaceChildren(new Option(placeholder, ""));
    templates[lang].forEach(([id, name]) => select.add(new Option(name, id)));
  }

  select.addEventListener("change", () => {
    const lang = ["mg", "fr", "en"].includes(language?.value) ? language.value : "mg";
    const item = templates[lang].find(([id]) => id === select.value);
    if (!item) return;
    title.value = item[1];
    instructions.value = item[2];
    title.dispatchEvent(new Event("input", {bubbles:true}));
    instructions.dispatchEvent(new Event("input", {bubbles:true}));
  });
  language?.addEventListener("change", renderOptions);
  renderOptions();
})();
