(() => {
  "use strict";

  const client = window.moraasaSupabase;
  if (!client) return;

  const bucket = "campaign-videos";
  const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
  const language = () => document.querySelector("#language")?.value || "mg";
  const words = {
    mg: {
      videoLabel: "Vidéo dokam-barotra (10 segondra, MP4/WebM/MOV)",
      videoHint: "10 segondra isaky ny vidéo, 50 MB max. Afaka misafidy vidéo maromaro ianao; zaraina mitovy amin’izy ireo ny tetibola.",
      videoRequired: "Ampidiro ny vidéo 10 segondra.",
      videoInvalid: "Tsy maintsy vidéo MP4, WebM na MOV, ary 50 MB farafahabetsany.",
      videoDuration: "Tokony ho 10 segondra ny vidéo. Jereo ary ahitsio aloha ilay rakitra.",
      uploading: "Ampidirina ny vidéo...",
      campaignSaved: "Voatahiry ny campagne sy ny vidéo. Miandry ny fandoavana sy ny fanamarinana ataon’ny Super Admin.",
      campaignNone: "Mbola tsy manana campagne ianao.",
      statusPending: "Miandry fandoavana sy fanamarinana",
      statusActive: "Mavitrika",
      statusPaused: "Niato",
      statusCompleted: "Vita",
      statusRejected: "Nolavina",
      uploadFailed: "Voatahiry ny campagne fa tsy tafiditra ny vidéo: ",
      uploadRetry: "Ampidiro eto ny vidéo 10 segondra",
      retry: "Ampidiro / avereno",
      videoReady: "Efa nampidirina ny vidéo",
      videoMissing: "Mbola tsy misy vidéo",
      memberTitle: "Vidéo dokam-barotra",
      memberIntro: "Jereo hatramin’ny farany ny vidéo 10 segondra, avy eo fidio ny réaction iray. Valisoa indray mandeha isaky ny vidéo; miankina amin’ny tolotra VIP ny fetra isan’andro.",
      noVideos: "Tsy misy vidéo azo jerena amin’izao fotoana izao. Mety efa tratra ny fetra isan’andro amin’ny tolotra ampiasainao.",
      loading: "Ampidirina ny vidéo...",
      watchFirst: "Jereo hatramin’ny farany aloha vao afaka misafidy réaction.",
      choose: "Safidio ny réaction:",
      reactions: [["great","😍 Tsara be"],["interesting","🤔 Mahaliana"],["story","😊 Mafinaritra ny tantara"],["like","👍 Tiako"]],
      sending: "Alefa ny réaction...",
      success: "Vita! Tafiditra ao amin’ny valisoanao ny ",
      error: "Tsy nahomby: ",
      remaining: "Video mbola azonao atao androany: ",
      adminVideo: "Jereo ny vidéo",
      videoMissingAdmin: "Tsy mbola nampidirina ny vidéo"
    },
    fr: {
      videoLabel: "Vidéo publicitaire (10 secondes, MP4/WebM/MOV)",
      videoHint: "10 secondes par vidéo, 50 Mo maximum. Plusieurs vidéos possibles ; le budget total est réparti entre elles.",
      videoRequired: "Ajoutez une vidéo de 10 secondes.",
      videoInvalid: "La vidéo doit être au format MP4, WebM ou MOV et ne pas dépasser 50 Mo.",
      videoDuration: "La vidéo doit durer 10 secondes. Vérifiez le fichier.",
      uploading: "Téléversement de la vidéo...",
      campaignSaved: "Campagne et vidéo enregistrées. En attente du paiement et de la validation du Super Admin.",
      campaignNone: "Vous n’avez pas encore de campagne.",
      statusPending: "En attente du paiement et de la validation",
      statusActive: "Active",
      statusPaused: "En pause",
      statusCompleted: "Terminée",
      statusRejected: "Refusée",
      uploadFailed: "Campagne enregistrée, mais échec du téléversement : ",
      uploadRetry: "Ajouter la vidéo de 10 secondes",
      retry: "Téléverser / réessayer",
      videoReady: "Vidéo ajoutée",
      videoMissing: "Vidéo manquante",
      memberTitle: "Vidéos publicitaires",
      memberIntro: "Regardez entièrement la vidéo de 10 secondes, puis choisissez une réaction. Une récompense par vidéo ; la limite quotidienne dépend de votre offre.",
      noVideos: "Aucune vidéo disponible pour le moment. La limite quotidienne de votre offre est peut-être atteinte.",
      loading: "Chargement des vidéos...",
      watchFirst: "Regardez la vidéo jusqu’à la fin avant de choisir une réaction.",
      choose: "Choisissez une réaction :",
      reactions: [["great","😍 Très bien"],["interesting","🤔 Intéressant"],["story","😊 Belle histoire"],["like","👍 J’aime"]],
      sending: "Envoi de la réaction...",
      success: "Terminé ! Récompense ajoutée : ",
      error: "Échec : ",
      remaining: "Vidéos restantes aujourd’hui : ",
      adminVideo: "Voir la vidéo",
      videoMissingAdmin: "Vidéo non ajoutée"
    },
    en: {
      videoLabel: "Advertisement video (10 seconds, MP4/WebM/MOV)",
      videoHint: "10 seconds each, 50 MB max. Select multiple videos; the total budget is split between them.",
      videoRequired: "Please add a 10-second video.",
      videoInvalid: "Video must be MP4, WebM or MOV and no larger than 50 MB.",
      videoDuration: "The video must be 10 seconds long. Please check the file.",
      uploading: "Uploading video...",
      campaignSaved: "Campaign and video saved. Awaiting payment and Super Admin approval.",
      campaignNone: "You do not have any campaigns yet.",
      statusPending: "Awaiting payment and approval",
      statusActive: "Active",
      statusPaused: "Paused",
      statusCompleted: "Completed",
      statusRejected: "Rejected",
      uploadFailed: "Campaign saved, but video upload failed: ",
      uploadRetry: "Add the 10-second video",
      retry: "Upload / retry",
      videoReady: "Video uploaded",
      videoMissing: "Video missing",
      memberTitle: "Advertisement videos",
      memberIntro: "Watch the full 10-second video, then choose one reaction. One reward per video; the daily limit depends on your membership.",
      noVideos: "No videos are available right now. You may have reached your membership's daily limit.",
      loading: "Loading videos...",
      watchFirst: "Watch the video to the end before choosing a reaction.",
      choose: "Choose a reaction:",
      reactions: [["great","😍 Great"],["interesting","🤔 Interesting"],["story","😊 Nice story"],["like","👍 I like it"]],
      sending: "Sending reaction...",
      success: "Done! Reward added: ",
      error: "Failed: ",
      remaining: "Videos remaining today: ",
      adminVideo: "Watch video",
      videoMissingAdmin: "Video not uploaded"
    }
  };
  const t = () => words[language()] || words.mg;
  const message = (node, text, error = false) => {
    if (!node) return;
    node.textContent = text;
    node.classList.toggle("error", error);
  };

  function addAdvertiserVideoField() {
    const form = document.querySelector("#advertiserCampaignForm");
    if (!form || form.querySelector("#advertiserCampaignVideo")) return;
    const label = document.createElement("label");
    label.htmlFor = "advertiserCampaignVideo";
    label.id = "advertiserCampaignVideoLabel";
    label.textContent = t().videoLabel;
    const input = document.createElement("input");
    input.type = "file";
    input.id = "advertiserCampaignVideo";
    input.name = "campaign_video";
    input.accept = "video/mp4,video/webm,video/quicktime";
    input.multiple = true;
    input.required = true;
    input.setAttribute("aria-describedby", "advertiserCampaignVideoHint");
    const hint = document.createElement("small");
    hint.id = "advertiserCampaignVideoHint";
    hint.textContent = t().videoHint;
    const submit = form.querySelector("button[type=submit]");
    form.insertBefore(label, submit);
    form.insertBefore(input, submit);
    form.insertBefore(hint, submit);
  }

  function validateVideoFile(file) {
    const allowed = ["video/mp4", "video/webm", "video/quicktime"];
    return Boolean(file && allowed.includes(file.type) && file.size > 0 && file.size <= MAX_VIDEO_BYTES);
  }

  function readDuration(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        const duration = video.duration;
        URL.revokeObjectURL(url);
        resolve(duration);
      };
      video.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(t().videoInvalid));
      };
      video.src = url;
    });
  }

  async function uploadCampaignVideo(campaignId, file, user, statusNode, button) {
    if (!validateVideoFile(file)) throw new Error(t().videoInvalid);
    const duration = await readDuration(file);
    if (!Number.isFinite(duration) || duration < 9.5 || duration > 10.5) {
      throw new Error(t().videoDuration);
    }
    if (button) button.disabled = true;
    message(statusNode, t().uploading);
    const ext = file.type === "video/webm" ? "webm" : file.type === "video/quicktime" ? "mov" : "mp4";
    const fileToken = window.crypto?.randomUUID ? window.crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2));
    const path = user.id + "/" + campaignId + "/" + fileToken + "." + ext;
    const { error: uploadError } = await client.storage.from(bucket).upload(path, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false
    });
    if (uploadError) {
      if (button) button.disabled = false;
      throw uploadError;
    }
    const { error: attachError } = await client.rpc("attach_campaign_video", {
      p_campaign_id: campaignId,
      p_video_path: path,
      p_duration_seconds: 10
    });
    if (attachError) {
      if (button) button.disabled = false;
      throw attachError;
    }
    if (button) button.disabled = false;
  }

  async function loadAdvertiserCampaigns(user) {
    const list = document.querySelector("#advertiserCampaignList");
    const msg = document.querySelector("#advertiserCampaignMessage");
    if (!list) return;
    const { data, error } = await client.from("campaigns")
      .select("id,title,budget_total,reward_per_task,status,created_at,video_path,video_duration_seconds")
      .eq("advertiser_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      message(msg, t().error + error.message, true);
      return;
    }
    list.replaceChildren();
    (data || []).forEach(row => {
      const card = document.createElement("article");
      card.className = "member-task-card";
      const title = document.createElement("h4");
      title.textContent = row.title;
      const detail = document.createElement("p");
      detail.textContent = Number(row.budget_total || 0).toLocaleString() + " Ar · " +
        Number(row.reward_per_task || 0).toLocaleString() + " Ar / vidéo";
      const status = document.createElement("strong");
      status.textContent = ({pending:t().statusPending,active:t().statusActive,paused:t().statusPaused,completed:t().statusCompleted,rejected:t().statusRejected})[row.status] || row.status;
      card.append(title, detail, status);
      if (row.video_path) {
        const ready = document.createElement("p");
        ready.textContent = t().videoReady;
        card.append(ready);
      } else if (row.status === "pending") {
        const file = document.createElement("input");
        file.type = "file";
        file.accept = "video/mp4,video/webm,video/quicktime";
        file.setAttribute("aria-label", t().uploadRetry);
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "primary-button";
        retry.textContent = t().retry;
        retry.addEventListener("click", async () => {
          const currentFile = file.files?.[0];
          if (!currentFile) {
            message(msg, t().videoRequired, true);
            return;
          }
          try {
            await uploadCampaignVideo(row.id, currentFile, user, msg, retry);
            await loadAdvertiserCampaigns(user);
            window.dispatchEvent(new Event("moraasa:campaign-updated"));
            message(msg, t().videoReady);
          } catch (err) {
            message(msg, t().uploadFailed + (err?.message || String(err)), true);
          }
        });
        card.append(file, retry);
      }
      list.append(card);
    });
    if (!(data || []).length) message(msg, t().campaignNone);
    else if (!msg?.classList.contains("error")) message(msg, "");
  }

  const advertiserForm = document.querySelector("#advertiserCampaignForm");
  advertiserForm?.addEventListener("submit", async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const userResult = await client.auth.getUser();
    const user = userResult.data?.user;
    const msg = document.querySelector("#advertiserCampaignMessage");
    const button = document.querySelector("#advertiserCampaignSubmit");
    const files = Array.from(document.querySelector("#advertiserCampaignVideo")?.files || []);
    if (!user) {
      message(msg, t().error + "Tsy tafiditra ny kaonty.", true);
      return;
    }
    if (!files.length) {
      message(msg, t().videoRequired, true);
      return;
    }
    if (files.some(file => !validateVideoFile(file))) {
      message(msg, t().videoInvalid, true);
      return;
    }
    try {
      const durations = await Promise.all(files.map(readDuration));
      if (durations.some(duration => !Number.isFinite(duration) || duration < 9.5 || duration > 10.5)) {
        message(msg, t().videoDuration, true);
        return;
      }
    } catch (err) {
      message(msg, t().error + err.message, true);
      return;
    }
    const values = Object.fromEntries(new FormData(advertiserForm).entries());
    const title = String(values.title || "").trim();
    const description = String(values.description || "").trim();
    const budget = Number(values.budget);
    const reward = Number(values.reward);
    if (!title || !description || !Number.isSafeInteger(budget) || !Number.isSafeInteger(reward) ||
        budget <= 0 || reward <= 0 || budget < reward * files.length) {
      message(msg, t().error + "Hamarino ny saha sy ny tetibola: tokony hahafeno valisoa iray farafahakeliny isaky ny vidéo ny tetibola.", true);
      return;
    }
    button.disabled = true;
    let completed = 0;
    let failed = null;
    message(msg, t().loading);
    try {
      for (let index = 0; index < files.length; index++) {
        const share = Math.floor(budget / files.length) + (index < budget % files.length ? 1 : 0);
        const { data: campaign, error } = await client.from("campaigns").insert({
          advertiser_id: user.id,
          title: files.length > 1 ? title + " (" + (index + 1) + "/" + files.length + ")" : title,
          description,
          budget_total: share,
          budget_remaining: share,
          reward_per_task: reward,
          status: "pending"
        }).select("id").single();
        if (error || !campaign) throw new Error(error?.message || "Tsy voatahiry ny campagne.");
        window.dispatchEvent(new Event("moraasa:campaign-updated"));
        await uploadCampaignVideo(campaign.id, files[index], user, msg, button);
        completed++;
        message(msg, "Vita ny fampidirana vidéo " + completed + "/" + files.length + "...");
      }
      advertiserForm.reset();
      await loadAdvertiserCampaigns(user);
      message(msg, t().campaignSaved + " " + completed + " vidéo.");
    } catch (err) {
      failed = err;
      await loadAdvertiserCampaigns(user);
      message(msg, "Tafiditra ny vidéo " + completed + "/" + files.length + ". " +
        t().uploadFailed + (err?.message || String(err)) +
        " Raha misy campagne tsy mbola misy vidéo dia azonao averina ampidirina ao amin’ny lisitra.", true);
    } finally {
      button.disabled = false;
    }
  }, true);

  function makeVideoPanel() {
    let panel = document.querySelector("#videoTasksPanel");
    if (panel) return panel;
    const firstTaskSection = document.querySelector("#memberDashboard .member-tasks");
    if (!firstTaskSection) return null;
    panel = document.createElement("section");
    panel.className = "member-tasks";
    panel.id = "videoTasksPanel";
    panel.hidden = true;
    const heading = document.createElement("h3");
    heading.id = "videoTasksHeading";
    const intro = document.createElement("p");
    intro.id = "videoTasksIntro";
    const status = document.createElement("p");
    status.id = "videoTasksMessage";
    status.className = "application-message";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    const list = document.createElement("div");
    list.id = "videoTasksList";
    panel.append(heading, intro, status, list);
    firstTaskSection.insertAdjacentElement("afterend", panel);
    return panel;
  }

  function createVideoCard(campaign, signedUrl, user) {
    const card = document.createElement("article");
    card.className = "member-task-card video-task-card";
    const title = document.createElement("h4");
    title.textContent = campaign.title;
    const desc = document.createElement("p");
    desc.textContent = campaign.description || "";
    const reward = document.createElement("strong");
    reward.textContent = Number(campaign.reward_per_task || 0).toLocaleString() + " Ar";
    const video = document.createElement("video");
    video.className = "campaign-video-player";
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.disablePictureInPicture = true;
    video.setAttribute("controlsList", "nodownload noplaybackrate");
    video.src = signedUrl;
    let maxPlayed = 0;
    let unlocked = false;
    let watchSessionId = null;
    let startingWatch = false;
    const reactionWrap = document.createElement("div");
    reactionWrap.className = "video-reaction-wrap";
    const choose = document.createElement("p");
    choose.textContent = t().watchFirst;
    reactionWrap.append(choose);
    const buttons = [];
    t().reactions.forEach(([value, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary-button video-reaction-button";
      button.textContent = label;
      button.disabled = true;
      button.addEventListener("click", async () => {
        if (!unlocked) return;
        buttons.forEach(item => item.disabled = true);
        message(choose, t().sending);
        const { data, error } = await client.rpc("submit_video_reaction", {
          p_campaign_id: campaign.id,
          p_reaction: value,
          p_watch_session_id: watchSessionId
        });
        if (error) {
          message(choose, t().error + error.message, true);
          buttons.forEach(item => item.disabled = false);
          return;
        }
        message(choose, t().success + Number(data?.reward_amount || 0).toLocaleString() + " Ar");
        try {
          if (typeof window.moraasaRefreshRewardTotal === "function") {
            await window.moraasaRefreshRewardTotal(user.id);
          }
        } catch (totalError) {
          message(choose, "Voaray ny valisoa, saingy tsy afaka namelombelona ny totaly: " + totalError.message, true);
        }
        await loadMemberVideos(user);
        const panelMessage = document.querySelector("#videoTasksMessage");
        message(panelMessage, t().success + Number(data?.reward_amount || 0).toLocaleString() + " Ar");
      });
      buttons.push(button);
      reactionWrap.append(button);
    });
    video.addEventListener("play", async () => {
      if (watchSessionId) return;
      if (startingWatch) {
        video.pause();
        return;
      }
      video.pause();
      startingWatch = true;
      const { data: sessionId, error } = await client.rpc("start_video_watch", {
        p_campaign_id: campaign.id
      });
      startingWatch = false;
      if (error || !sessionId) {
        message(choose, t().error + (error?.message || "Tsy afaka nanomboka ny fijerena."), true);
        return;
      }
      watchSessionId = sessionId;
      try { await video.play(); } catch (playError) {
        message(choose, t().error + (playError?.message || "Tsy afaka nandefa ny vidéo."), true);
      }
    });
    video.addEventListener("timeupdate", () => {
      if (video.currentTime <= maxPlayed + 1.25) maxPlayed = Math.max(maxPlayed, video.currentTime);
    });
    video.addEventListener("seeking", () => {
      if (video.currentTime > maxPlayed + 1.25) video.currentTime = maxPlayed;
    });
    video.addEventListener("ratechange", () => {
      if (video.playbackRate !== 1) video.playbackRate = 1;
    });
    video.addEventListener("ended", () => {
      if (video.duration - maxPlayed <= 1.25) {
        unlocked = true;
        choose.textContent = t().choose;
        buttons.forEach(item => item.disabled = false);
      }
    });
    card.append(title, desc, reward, video, reactionWrap);
    return card;
  }

  async function loadMemberVideos(user) {
    const panel = makeVideoPanel();
    if (!panel) return;
    panel.hidden = false;
    const heading = panel.querySelector("#videoTasksHeading");
    const intro = panel.querySelector("#videoTasksIntro");
    const msg = panel.querySelector("#videoTasksMessage");
    const list = panel.querySelector("#videoTasksList");
    heading.textContent = t().memberTitle;
    intro.textContent = t().memberIntro;
    const { data, error } = await client.rpc("get_member_video_campaigns");
    if (error) {
      message(msg, t().error + error.message, true);
      return;
    }
    const campaigns = data || [];
    const ids = campaigns.map(campaign => campaign.id).sort().join(",");
    const remaining = Number(campaigns[0]?.remaining_today ?? 0);
    const signedAt = Number(list.dataset.signedAt || 0);
    if (list.dataset.campaignIds === ids && Date.now() - signedAt < 8 * 60 * 1000) {
      message(msg, campaigns.length ? t().remaining + remaining : t().noVideos);
      return;
    }
    list.replaceChildren();
    list.dataset.campaignIds = ids;
    list.dataset.signedAt = String(Date.now());
    if (!campaigns.length) {
      message(msg, t().noVideos);
      return;
    }
    message(msg, t().remaining + remaining);
    for (const campaign of campaigns) {
      const { data: signed, error: signError } = await client.storage.from(bucket)
        .createSignedUrl(campaign.video_path, 600);
      if (signError || !signed?.signedUrl) continue;
      list.append(createVideoCard(campaign, signed.signedUrl, user));
    }
    if (!list.childElementCount) message(msg, t().error + "Tsy afaka nanokatra ny vidéo.", true);
  }

  async function route(user) {
    if (!user) {
      const panel = document.querySelector("#videoTasksPanel");
      if (panel) panel.hidden = true;
      return;
    }
    const { data: profile, error } = await client.from("profiles")
      .select("role,account_status").eq("id", user.id).maybeSingle();
    if (error || !profile) return;
    if (profile.role === "member" && profile.account_status === "active") {
      await loadMemberVideos(user);
    } else {
      const panel = document.querySelector("#videoTasksPanel");
      if (panel) panel.hidden = true;
    }
    if (profile.role === "advertiser" && profile.account_status === "active") {
      addAdvertiserVideoField();
      await loadAdvertiserCampaigns(user);
    }
  }

  document.querySelector("#language")?.addEventListener("change", () => {
    const fieldLabel = document.querySelector("#advertiserCampaignVideoLabel");
    const fieldHint = document.querySelector("#advertiserCampaignVideoHint");
    if (fieldLabel) fieldLabel.textContent = t().videoLabel;
    if (fieldHint) fieldHint.textContent = t().videoHint;
  });

  let activeMemberUser = null;
  let memberVideoRefreshBusy = false;
  async function refreshMemberVideos() {
    if (!activeMemberUser || memberVideoRefreshBusy || document.visibilityState === "hidden") return;
    memberVideoRefreshBusy = true;
    try { await loadMemberVideos(activeMemberUser); }
    finally { memberVideoRefreshBusy = false; }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshMemberVideos();
  });
  window.setInterval(refreshMemberVideos, 15000);

  client.auth.onAuthStateChange((_event, session) => {
    const user = session?.user || null;
    activeMemberUser = user;
    setTimeout(() => route(user), 0);
  });
})();
