-- MoraAsa VIP tier limits and secure daily video quota.
-- Additive migration: preserves the existing 90-day VIP workflow, rewards,
-- campaigns, withdrawals, profiles, Super Admin, and existing RLS policies.

ALTER TABLE public.vip_plans
  ADD COLUMN IF NOT EXISTS daily_video_limit integer NOT NULL DEFAULT 5
  CHECK (daily_video_limit BETWEEN 1 AND 100);

-- The five established offers. Do not overwrite any existing configured offer.
INSERT INTO public.vip_plans (name, price_ariary, duration_days, daily_video_limit, is_active)
SELECT v.name, v.price_ariary, 90, v.daily_video_limit, true
FROM (VALUES
  ('V1', 20000::bigint, 5),
  ('V2', 30000::bigint, 7),
  ('V3', 40000::bigint, 10),
  ('V4', 50000::bigint, 15),
  ('V5', 60000::bigint, 20)
) AS v(name, price_ariary, daily_video_limit)
WHERE NOT EXISTS (
  SELECT 1 FROM public.vip_plans p
  WHERE lower(trim(p.name)) = lower(v.name)
);

-- Read the active member VIP limit. Members without an active VIP retain the
-- existing free limit of five completed videos per Madagascar calendar day.
CREATE OR REPLACE FUNCTION public.start_video_watch(p_campaign_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_session_id uuid;
  v_day_start timestamptz;
  v_count integer;
  v_daily_limit integer := 5;
BEGIN
  IF v_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user_id AND p.role = 'member' AND p.account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Kaonty mpikambana mavitrika ihany no afaka mijery vidéo.';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  SELECT vp.daily_video_limit INTO v_daily_limit
  FROM public.member_vips mv
  JOIN public.vip_plans vp ON vp.id = mv.plan_id
  WHERE mv.member_id = v_user_id
    AND mv.status = 'active'
    AND mv.expires_at > now()
  LIMIT 1;
  v_daily_limit := COALESCE(v_daily_limit, 5);

  IF NOT EXISTS (
    SELECT 1 FROM public.campaigns c
    WHERE c.id = p_campaign_id
      AND c.status = 'active'
      AND c.video_path IS NOT NULL
      AND c.video_duration_seconds = 15
      AND c.budget_remaining >= c.reward_per_task
  ) THEN
    RAISE EXCEPTION 'Tsy misy na tsy mavitrika intsony ilay vidéo.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.video_reactions vr
    WHERE vr.campaign_id = p_campaign_id AND vr.member_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Efa nahazo valisoa tamin’ity vidéo ity ianao.';
  END IF;

  v_day_start := date_trunc('day', now() AT TIME ZONE 'Indian/Antananarivo')
                 AT TIME ZONE 'Indian/Antananarivo';
  SELECT count(*)::integer INTO v_count
  FROM public.video_reactions vr
  WHERE vr.member_id = v_user_id
    AND vr.created_at >= v_day_start
    AND vr.created_at < v_day_start + interval '1 day';

  IF v_count >= v_daily_limit THEN
    RAISE EXCEPTION 'Efa tratra ny fetra isan’andro amin’ny tolotra ampiasainao.';
  END IF;

  DELETE FROM public.video_watch_sessions
  WHERE member_id = v_user_id AND started_at < now() - interval '2 days';

  INSERT INTO public.video_watch_sessions (campaign_id, member_id)
  VALUES (p_campaign_id, v_user_id)
  RETURNING id INTO v_session_id;

  RETURN v_session_id;
END;
$$;

REVOKE ALL ON FUNCTION public.start_video_watch(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.start_video_watch(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_member_video_campaigns()
RETURNS TABLE (
  id uuid,
  title text,
  description text,
  reward_per_task numeric,
  video_path text,
  remaining_today integer
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_day_start timestamptz;
  v_count integer;
  v_daily_limit integer := 5;
BEGIN
  IF v_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user_id
      AND p.role = 'member'
      AND p.account_status = 'active'
  ) THEN
    RETURN;
  END IF;

  SELECT vp.daily_video_limit INTO v_daily_limit
  FROM public.member_vips mv
  JOIN public.vip_plans vp ON vp.id = mv.plan_id
  WHERE mv.member_id = v_user_id
    AND mv.status = 'active'
    AND mv.expires_at > now()
  LIMIT 1;
  v_daily_limit := COALESCE(v_daily_limit, 5);

  v_day_start := date_trunc('day', now() AT TIME ZONE 'Indian/Antananarivo')
                 AT TIME ZONE 'Indian/Antananarivo';
  SELECT count(*)::integer INTO v_count
  FROM public.video_reactions vr
  WHERE vr.member_id = v_user_id
    AND vr.created_at >= v_day_start
    AND vr.created_at < v_day_start + interval '1 day';

  IF v_count >= v_daily_limit THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT c.id, c.title, c.description, c.reward_per_task, c.video_path,
         greatest(v_daily_limit - v_count, 0)
  FROM public.campaigns c
  WHERE c.status = 'active'
    AND c.video_path IS NOT NULL
    AND c.video_duration_seconds = 15
    AND c.budget_remaining >= c.reward_per_task
    AND NOT EXISTS (
      SELECT 1 FROM public.video_reactions vr
      WHERE vr.campaign_id = c.id AND vr.member_id = v_user_id
    )
  ORDER BY c.created_at ASC
  LIMIT greatest(v_daily_limit - v_count, 0);
END;
$$;

REVOKE ALL ON FUNCTION public.get_member_video_campaigns() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_member_video_campaigns() TO authenticated;

CREATE OR REPLACE FUNCTION public.submit_video_reaction(
  p_campaign_id uuid,
  p_reaction text,
  p_watch_session_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_campaign public.campaigns%ROWTYPE;
  v_day_start timestamptz;
  v_count integer;
  v_task_id uuid;
  v_remaining numeric;
  v_watch public.video_watch_sessions%ROWTYPE;
  v_daily_limit integer := 5;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Tsy maintsy miditra aloha.';
  END IF;
  IF p_reaction IS NULL OR p_reaction NOT IN ('great', 'interesting', 'story', 'like') THEN
    RAISE EXCEPTION 'Réaction tsy ekena.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user_id
      AND p.role = 'member'
      AND p.account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Kaonty mpikambana mavitrika ihany no afaka manao izany.';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  SELECT vp.daily_video_limit INTO v_daily_limit
  FROM public.member_vips mv
  JOIN public.vip_plans vp ON vp.id = mv.plan_id
  WHERE mv.member_id = v_user_id
    AND mv.status = 'active'
    AND mv.expires_at > now()
  LIMIT 1;
  v_daily_limit := COALESCE(v_daily_limit, 5);

  SELECT * INTO v_watch
  FROM public.video_watch_sessions ws
  WHERE ws.id = p_watch_session_id
    AND ws.campaign_id = p_campaign_id
    AND ws.member_id = v_user_id
  FOR UPDATE;
  IF NOT FOUND OR v_watch.used_at IS NOT NULL
     OR v_watch.started_at > now() - interval '15 seconds' THEN
    RAISE EXCEPTION 'Tsy maintsy jerena mandritra ny 15 segondra aloha ilay vidéo.';
  END IF;

  SELECT * INTO v_campaign
  FROM public.campaigns c
  WHERE c.id = p_campaign_id
  FOR UPDATE;

  IF NOT FOUND OR v_campaign.status <> 'active'
     OR v_campaign.video_path IS NULL
     OR v_campaign.video_duration_seconds <> 15 THEN
    RAISE EXCEPTION 'Tsy misy na tsy mavitrika intsony ilay vidéo.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.video_reactions vr
    WHERE vr.campaign_id = p_campaign_id
      AND vr.member_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Efa nahazo valisoa tamin’ity vidéo ity ianao.';
  END IF;

  v_day_start := date_trunc('day', now() AT TIME ZONE 'Indian/Antananarivo')
                 AT TIME ZONE 'Indian/Antananarivo';
  SELECT count(*)::integer INTO v_count
  FROM public.video_reactions vr
  WHERE vr.member_id = v_user_id
    AND vr.created_at >= v_day_start
    AND vr.created_at < v_day_start + interval '1 day';

  IF v_count >= v_daily_limit THEN
    RAISE EXCEPTION 'Efa tratra ny fetra isan’andro amin’ny tolotra ampiasainao.';
  END IF;
  IF v_campaign.reward_per_task <= 0
     OR v_campaign.budget_remaining < v_campaign.reward_per_task THEN
    RAISE EXCEPTION 'Tsy ampy intsony ny tetibolan’ity campagne ity.';
  END IF;

  INSERT INTO public.tasks (
    campaign_id, member_id, title, instructions, reward_amount, status, assigned_at
  ) VALUES (
    v_campaign.id, v_user_id, v_campaign.title,
    COALESCE(v_campaign.description, 'Jereo ny vidéo 15 segondra ary fidio ny réaction.'),
    v_campaign.reward_per_task, 'assigned', now()
  )
  RETURNING id INTO v_task_id;

  INSERT INTO public.video_reactions (campaign_id, member_id, task_id, reaction)
  VALUES (v_campaign.id, v_user_id, v_task_id, p_reaction);

  INSERT INTO public.rewards (task_id, member_id, amount, status, created_at)
  VALUES (v_task_id, v_user_id, v_campaign.reward_per_task, 'credited', now());

  UPDATE public.video_watch_sessions SET used_at = now() WHERE id = v_watch.id;

  v_remaining := v_campaign.budget_remaining - v_campaign.reward_per_task;
  UPDATE public.campaigns
  SET budget_remaining = v_remaining,
      status = CASE
        WHEN v_remaining < v_campaign.reward_per_task THEN 'completed'
        ELSE status
      END
  WHERE id = v_campaign.id;

  RETURN jsonb_build_object(
    'ok', true,
    'reward_amount', v_campaign.reward_per_task,
    'completed_today', v_count + 1,
    'remaining_today', greatest(v_daily_limit - (v_count + 1), 0)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_video_reaction(uuid, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_video_reaction(uuid, text, uuid) TO authenticated;

-- STAGIER rule: the first five days after account creation are a free
-- starter period and cannot withdraw. An approved, currently active VIP ends
-- this restriction. This guard is additive and leaves the existing withdrawal
-- RPC, balance checks, minimum amount, and admin review flow unchanged.
CREATE OR REPLACE FUNCTION public.block_stagier_withdrawal()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_created_at timestamptz;
  v_has_active_vip boolean := false;
BEGIN
  SELECT u.created_at INTO v_created_at
  FROM auth.users u
  WHERE u.id = NEW.member_id;

  IF v_created_at IS NOT NULL AND v_created_at > now() - interval '5 days' THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.member_vips mv
      WHERE mv.member_id = NEW.member_id
        AND mv.status = 'active'
        AND mv.expires_at > now()
    ) INTO v_has_active_vip;

    IF NOT v_has_active_vip THEN
      RAISE EXCEPTION 'Mbola ao anatin’ny STAGIER 5 andro maimaim-poana ianao. Tsy azo atao ny misintona vola mandritra io fotoana io.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS withdrawal_requests_block_stagier ON public.withdrawal_requests;
CREATE TRIGGER withdrawal_requests_block_stagier
  BEFORE INSERT ON public.withdrawal_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.block_stagier_withdrawal();

REVOKE ALL ON FUNCTION public.block_stagier_withdrawal() FROM PUBLIC;

-- Harden VIP proof submission: the private Storage object must really exist
-- before a payment request can be created.
CREATE OR REPLACE FUNCTION public.submit_vip_payment(
  p_plan_id uuid,
  p_payment_method text,
  p_sender_name text,
  p_sender_phone text,
  p_transaction_reference text,
  p_proof_path text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, storage
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_plan public.vip_plans%rowtype;
  v_payment_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Tsy maintsy miditra aloha.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = v_uid AND role = 'member' AND account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Kaonty mpikambana mavitrika ihany no afaka mangataka VIP.';
  END IF;

  IF p_payment_method NOT IN ('mvola','airtel_money') THEN
    RAISE EXCEPTION 'Fomba fandoavana tsy ekena.';
  END IF;

  IF p_proof_path IS NULL
     OR split_part(p_proof_path, '/', 1) <> v_uid::text
     OR p_proof_path LIKE '%..%' THEN
    RAISE EXCEPTION 'Tsy mety ny toerana misy ny porofo.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM storage.objects o
    WHERE o.bucket_id = 'vip-payment-proofs'
      AND o.name = p_proof_path
  ) THEN
    RAISE EXCEPTION 'Tsy hita ao amin’ny Storage ilay porofo fandoavana.';
  END IF;

  SELECT * INTO v_plan
  FROM public.vip_plans
  WHERE id = p_plan_id AND is_active = true;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tsy hita na tsy mavitrika intsony ilay VIP.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.vip_payments
    WHERE member_id = v_uid AND status = 'pending'
  ) THEN
    RAISE EXCEPTION 'Efa misy fangatahana VIP miandry fanamarinana.';
  END IF;

  INSERT INTO public.vip_payments (
    member_id, plan_id, payment_method, sender_name, sender_phone,
    amount, transaction_reference, proof_path
  ) VALUES (
    v_uid, v_plan.id, p_payment_method, trim(p_sender_name), trim(p_sender_phone),
    v_plan.price_ariary, trim(p_transaction_reference), p_proof_path
  ) RETURNING id INTO v_payment_id;

  RETURN v_payment_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_vip_payment(uuid,text,text,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_vip_payment(uuid,text,text,text,text,text) TO authenticated;
