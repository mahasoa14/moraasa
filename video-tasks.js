(() => {
  "use strict";

  const client = window.moraasaSupabase;
  if (!client) return;

  const bucket = "campaign-videos";
  const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
  const language = () => document.querySelector("#language")?.value || "mg";
  const words = {
    mg: {
      videoLabel: "Vidéo dokam-barotra (15 segondra, MP4/WebM/MOV)",
      videoHint: "15 segondra. Habe farany ambony: 50 MB.",
      videoRequired: "Ampidiro ny vidéo 15 segondra.",
      videoInvalid: "Tsy maintsy vidéo MP4, WebM na MOV, ary 50 MB farafahabetsany.",
      videoDuration: "Tokony ho 15 segondra ny vidéo. Jereo ary ahitsio aloha ilay rakitra.",
      uploading: "Ampidirina ny vidéo...",
      campaignSaved: "Voatahiry ny campagne sy ny vidéo. Miandry ny fandoavana sy ny fanamarinana ataon’ny Super Admin.",
      campaignNone: "Mbola tsy manana campagne ianao.",
      statusPending: "Miandry fandoavana sy fanamarinana",
      statusActive: "Mavitrika",
      statusPaused: "Niato",
      statusCompleted: "Vita",
      statusRejected: "Nolavina",
      uploadFailed: "Voatahiry ny campagne fa tsy tafiditra ny vidéo: ",
      uploadRetry: "Ampidiro eto ny vidéo 15 segondra",
      retry: "Ampidiro / avereno",
      videoReady: "Efa nampidirina ny vidéo",
      videoMissing: "Mbola tsy misy vidéo",
      memberTitle: "Vidéo dokam-barotra",
      memberIntro: "Jereo hatramin’ny farany ny vidéo 15 segondra, avy eo fidio ny réaction iray. Valisoa indray mandeha isaky ny vidéo; vidéo 5 farafahabetsany isan’andro.",
      noVideos: "Tsy misy vidéo azo jerena amin’izao fotoana izao. Mety efa tratra ny fetra 5 isan’andro.",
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
      videoLabel: "Vidéo publicitaire (15 secondes, MP4/WebM/MOV)",
      videoHint: "15 secondes. Taille maximale : 50 Mo.",
      videoRequired: "Ajoutez une vidéo de 15 secondes.",
      videoInvalid: "La vidéo doit être au format MP4, WebM ou MOV et ne pas dépasser 50 Mo.",
      videoDuration: "La vidéo doit durer 15 secondes. Vérifiez le fichier.",
      uploading: "Téléversement de la vidéo...",
      campaignSaved: "Campagne et vidéo enregistrées. En attente du paiement et de la validation du Super Admin.",
      campaignNone: "Vous n’avez pas encore de campagne.",
      statusPending: "En attente du paiement et de la validation",
      statusActive: "Active",
      statusPaused: "En pause",
      statusCompleted: "Terminée",
      statusRejected: "Refusée",
      uploadFailed: "Campagne enregistrée, mais échec du téléversement : ",
      uploadRetry: "Ajouter la vidéo de 15 secondes",
      retry: "Téléverser / réessayer",
      videoReady: "Vidéo ajoutée",
      videoMissing: "Vidéo manquante",
      memberTitle: "Vidéos publicitaires",
      memberIntro: "Regardez entièrement la vidéo de 15 secondes, puis choisissez une réaction. Une récompense par vidéo, 5 vidéos maximum par jour.",
      noVideos: "Aucune vidéo disponible pour le moment. La limite quotidienne de 5 a peut-être été atteinte.",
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
      videoLabel: "Advertisement video (15 seconds, MP4/WebM/MOV)",
      videoHint: "15 seconds. Maximum size: 50 MB.",
      videoRequired: "Please add a 15-second video.",
      videoInvalid: "Video must be MP4, WebM or MOV and no larger than 50 MB.",
      videoDuration: "The video must be 15 seconds long. Please check the file.",
      uploading: "Uploading video...",
      campaignSaved: "Campaign and video saved. Awaiting payment and Super Admin approval.",
      campaignNone: "You do not have any campaigns yet.",
      statusPending: "Awaiting payment and approval",
      statusActive: "Active",
      statusPaused: "Paused",
      statusCompleted: "Completed",
      statusRejected: "Rejected",
      uploadFailed: "Campaign saved, but video upload failed: ",
      uploadRetry: "Add the 15-second video",
      retry: "Upload / retry",
      videoReady: "Video uploaded",
      videoMissing: "Video missing",
      memberTitle: "Advertisement videos",
      memberIntro: "Watch the full 15-second video, then choose one reaction. One reward per video; up to 5 videos per day.",
      noVideos: "No videos are available right now. You may have reached the daily limit of 5.",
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
    if (!Number.isFinite(duration) || duration < 14.5 || duration > 15.5) {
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
      p_duration_seconds: 15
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
    const file = document.querySelector("#advertiserCampaignVideo")?.files?.[0];
    if (!user) {
      message(msg, t().error + "Tsy tafiditra ny kaonty.", true);
      return;
    }
    if (!file) {
      message(msg, t().videoRequired, true);
      return;
    }
    if (!validateVideoFile(file)) {
      message(msg, t().videoInvalid, true);
      return;
    }
    let duration;
    try { duration = await readDuration(file); }
    catch (err) { message(msg, t().error + err.message, true); return; }
    if (!Number.isFinite(duration) || duration < 14.5 || duration > 15.5) {
      message(msg, t().videoDuration, true);
      return;
    }
    const values = Object.fromEntries(new FormData(advertiserForm).entries());
    const title = String(values.title || "").trim();
    const description = String(values.description || "").trim();
    const budget = Number(values.budget);
    const reward = Number(values.reward);
    if (!title || !description || !Number.isSafeInteger(budget) || !Number.isSafeInteger(reward) ||
        budget <= 0 || reward <= 0 || reward > budget) {
      message(msg, t().error + "Hamarino ny saha sy ny vola.", true);
      return;
    }
    button.disabled = true;
    message(msg, t().loading);
    const { data: campaign, error } = await client.from("campaigns").insert({
      advertiser_id: user.id,
      title,
      description,
      budget_total: budget,
      budget_remaining: budget,
      reward_per_task: reward,
      status: "pending"
    }).select("id").single();
    if (error || !campaign) {
      button.disabled = false;
      message(msg, t().error + (error?.message || "Tsy voatahiry ny campagne."), true);
      return;
    }
    window.dispatchEvent(new Event("moraasa:campaign-updated"));
    try {
      await uploadCampaignVideo(campaign.id, file, user, msg, button);
      advertiserForm.reset();
      await loadAdvertiserCampaigns(user);
      message(msg, t().campaignSaved);
    } catch (err) {
      message(msg, t().uploadFailed + (err?.message || String(err)), true);
      await loadAdvertiserCampaigns(user);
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
        const { data: rewardRows } = await client.from("rewards")
          .select("amount").eq("member_id", user.id).eq("status", "credited").limit(500);
        const total = (rewardRows || []).reduce((sum, row) => sum + Number(row.amount || 0), 0);
        const rewardTotalNode = document.querySelector("#memberRewardTotal");
        if (rewardTotalNode) rewardTotalNode.textContent = total.toLocaleString() + " Ar";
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
    list.replaceChildren();
    message(msg, t().loading);
    const { data, error } = await client.rpc("get_member_video_campaigns");
    if (error) {
      message(msg, t().error + error.message, true);
      return;
    }
    if (!data?.length) {
      message(msg, t().noVideos);
      return;
    }
    const remaining = Number(data[0].remaining_today ?? 5);
    message(msg, t().remaining + remaining);
    for (const campaign of data) {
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

  client.auth.onAuthStateChange((_event, session) => {
    const user = session?.user || null;
    setTimeout(() => route(user), 0);
  });
})();
