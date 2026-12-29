-- MoraAsa VIP rules: eight tiers, 120 days, five tasks/day and 10-second videos.
-- Preserves existing member/payment/campaign/withdrawal records and approval workflow.
ALTER TABLE public.vip_plans ADD COLUMN IF NOT EXISTS daily_video_limit integer NOT NULL DEFAULT 5 CHECK(daily_video_limit BETWEEN 1 AND 100), ADD COLUMN IF NOT EXISTS reward_per_task numeric NOT NULL DEFAULT 0 CHECK(reward_per_task>=0);

-- The original VIP schema constrained duration_days to exactly 90.
-- Replace only that obsolete constraint so the new 120-day plans can be stored.
DO $vip$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT c.conname
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'vip_plans'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ~* 'duration_days[[:space:]]*=[[:space:]]*90'
  LOOP
    EXECUTE format('ALTER TABLE public.vip_plans DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $vip$;

DO $vip$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname='public' AND t.relname='vip_plans'
      AND c.conname='vip_plans_duration_days_range_check'
  ) THEN
    ALTER TABLE public.vip_plans
      ADD CONSTRAINT vip_plans_duration_days_range_check
      CHECK (duration_days BETWEEN 1 AND 365);
  END IF;
END $vip$;

UPDATE public.vip_plans p
SET name='VIP'||v.tier, price_ariary=v.price, duration_days=120, daily_video_limit=5,
    reward_per_task=v.reward, is_active=true, updated_at=now()
FROM (VALUES (1,5000::bigint,80::numeric),(2,30000::bigint,480::numeric),
(3,60000::bigint,960::numeric),(4,100000::bigint,1600::numeric),
(5,150000::bigint,2400::numeric),(6,250000::bigint,4000::numeric),
(7,450000::bigint,7200::numeric),(8,1000000::bigint,16000::numeric)
) AS v(tier,price,reward)
WHERE lower(trim(p.name)) IN ('v'||v.tier::text,'vip'||v.tier::text);

INSERT INTO public.vip_plans (name,price_ariary,duration_days,daily_video_limit,reward_per_task,is_active)
SELECT 'VIP'||v.tier,v.price,120,5,v.reward,true
FROM (VALUES (1,5000::bigint,80::numeric),(2,30000::bigint,480::numeric),
(3,60000::bigint,960::numeric),(4,100000::bigint,1600::numeric),
(5,150000::bigint,2400::numeric),(6,250000::bigint,4000::numeric),
(7,450000::bigint,7200::numeric),(8,1000000::bigint,16000::numeric)
) AS v(tier,price,reward)
WHERE NOT EXISTS (SELECT 1 FROM public.vip_plans p WHERE lower(trim(p.name)) IN ('v'||v.tier::text,'vip'||v.tier::text));


CREATE OR REPLACE FUNCTION public.attach_campaign_video(p_campaign_id uuid,p_video_path text,p_duration_seconds integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,storage,pg_temp AS $$
DECLARE v_user_id uuid:=auth.uid();
BEGIN
 IF v_user_id IS NULL THEN RAISE EXCEPTION 'Tsy maintsy miditra aloha.'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=v_user_id AND p.role='advertiser' AND p.account_status='active') THEN RAISE EXCEPTION 'Annonceur mavitrika ihany no afaka mampiditra vidéo.'; END IF;
 IF p_duration_seconds IS DISTINCT FROM 10 THEN RAISE EXCEPTION 'Tokony ho 10 segondra ny vidéo.'; END IF;
 IF p_video_path IS NULL OR split_part(p_video_path,'/',1)<>v_user_id::text OR split_part(p_video_path,'/',2)<>p_campaign_id::text OR p_video_path LIKE '%..%' THEN RAISE EXCEPTION 'Làlana vidéo tsy mety.'; END IF;
 IF NOT EXISTS(SELECT 1 FROM storage.objects o WHERE o.bucket_id='campaign-videos' AND o.name=p_video_path) THEN RAISE EXCEPTION 'Tsy hita ao amin’ny Storage ilay vidéo.'; END IF;
 UPDATE public.campaigns SET video_path=p_video_path,video_duration_seconds=10 WHERE id=p_campaign_id AND advertiser_id=v_user_id AND status='pending';
 IF NOT FOUND THEN RAISE EXCEPTION 'Tsy anao ilay campagne na tsy miandry intsony.'; END IF;
 RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.attach_campaign_video(uuid,text,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.attach_campaign_video(uuid,text,integer) TO authenticated;
CREATE OR REPLACE FUNCTION public.enforce_campaign_activation_requirements()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE v_confirmed numeric;
BEGIN
 IF NEW.status='active' AND OLD.status IS DISTINCT FROM 'active' THEN
  IF NEW.video_path IS NULL OR NEW.video_duration_seconds IS DISTINCT FROM 10 THEN RAISE EXCEPTION 'Tsy azo alefa: tsy mbola misy vidéo 10 segondra voatahiry.'; END IF;
  SELECT COALESCE(sum(cp.amount),0) INTO v_confirmed FROM public.campaign_payments cp WHERE cp.campaign_id=NEW.id AND cp.status='confirmed';
  IF v_confirmed<NEW.budget_total THEN RAISE EXCEPTION 'Tsy azo alefa: tsy mbola voamarina ny fandoavana feno.'; END IF;
 END IF; RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS campaigns_require_video_and_funding ON public.campaigns;
CREATE TRIGGER campaigns_require_video_and_funding BEFORE UPDATE OF status ON public.campaigns FOR EACH ROW EXECUTE FUNCTION public.enforce_campaign_activation_requirements();

-- MoraAsa: require an active, verified 120-day VIP for video tasks.
-- Daily limits reset at Madagascar midnight. Additive: does not change existing
-- tables' RLS policies, profiles, rewards, withdrawals, or Super Admin access.

-- Resolve only the member's current, unexpired VIP quota. Members without an
-- active VIP cannot receive or complete video tasks.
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
  v_daily_limit integer;
  v_reward numeric;
BEGIN
  IF v_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user_id AND p.role = 'member' AND p.account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Kaonty mpikambana mavitrika ihany no afaka mijery vidéo.';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  SELECT vp.daily_video_limit, vp.reward_per_task INTO v_daily_limit, v_reward
  FROM public.member_vips mv
  JOIN public.vip_plans vp ON vp.id = mv.plan_id
  WHERE mv.member_id = v_user_id
    AND mv.status = 'active'
    AND mv.expires_at > now()
  LIMIT 1;
  IF v_daily_limit IS NULL THEN
    RAISE EXCEPTION 'Mila misafidy sy mampavitrika VIP aloha vao afaka mijery vidéo.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.campaigns c
    WHERE c.id = p_campaign_id
      AND c.status = 'active'
      AND c.video_path IS NOT NULL
      AND c.video_duration_seconds = 10
      AND c.budget_remaining >= v_reward
  ) THEN
    RAISE EXCEPTION 'Tsy misy na tsy mavitrika intsony ilay vidéo.';
  END IF;

  v_day_start := date_trunc('day', now() AT TIME ZONE 'Indian/Antananarivo')
                 AT TIME ZONE 'Indian/Antananarivo';

  IF EXISTS (
    SELECT 1 FROM public.video_reactions vr
    WHERE vr.campaign_id = p_campaign_id
      AND vr.member_id = v_user_id
      AND vr.created_at >= v_day_start
      AND vr.created_at < v_day_start + interval '1 day'
  ) THEN
    RAISE EXCEPTION 'Efa nahazo valisoa tamin’ity vidéo ity ianao androany.';
  END IF;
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
  v_daily_limit integer;
  v_reward numeric;
BEGIN
  IF v_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user_id AND p.role = 'member' AND p.account_status = 'active'
  ) THEN
    RETURN;
  END IF;

  SELECT vp.daily_video_limit, vp.reward_per_task INTO v_daily_limit, v_reward
  FROM public.member_vips mv
  JOIN public.vip_plans vp ON vp.id = mv.plan_id
  WHERE mv.member_id = v_user_id
    AND mv.status = 'active'
    AND mv.expires_at > now()
  LIMIT 1;
  IF v_daily_limit IS NULL THEN
    RETURN;
  END IF;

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
  SELECT c.id, c.title, c.description, v_reward, c.video_path,
         greatest(v_daily_limit - v_count, 0)
  FROM public.campaigns c
  WHERE c.status = 'active'
    AND c.video_path IS NOT NULL
    AND c.video_duration_seconds = 10
    AND c.budget_remaining >= v_reward
    AND NOT EXISTS (
      SELECT 1 FROM public.video_reactions vr
      WHERE vr.campaign_id = c.id
        AND vr.member_id = v_user_id
        AND vr.created_at >= v_day_start
        AND vr.created_at < v_day_start + interval '1 day'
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
  v_daily_limit integer;
  v_reward numeric;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Tsy maintsy miditra aloha.';
  END IF;
  IF p_reaction IS NULL OR p_reaction NOT IN ('great', 'interesting', 'story', 'like') THEN
    RAISE EXCEPTION 'Réaction tsy ekena.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user_id AND p.role = 'member' AND p.account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Kaonty mpikambana mavitrika ihany no afaka manao izany.';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  SELECT vp.daily_video_limit, vp.reward_per_task INTO v_daily_limit, v_reward
  FROM public.member_vips mv
  JOIN public.vip_plans vp ON vp.id = mv.plan_id
  WHERE mv.member_id = v_user_id
    AND mv.status = 'active'
    AND mv.expires_at > now()
  LIMIT 1;
  IF v_daily_limit IS NULL THEN
    RAISE EXCEPTION 'Mila VIP mavitrika vao afaka mamita vidéo sy mahazo valisoa.';
  END IF;

  SELECT * INTO v_watch
  FROM public.video_watch_sessions ws
  WHERE ws.id = p_watch_session_id
    AND ws.campaign_id = p_campaign_id
    AND ws.member_id = v_user_id
  FOR UPDATE;
  IF NOT FOUND OR v_watch.used_at IS NOT NULL
     OR v_watch.started_at > now() - interval '10 seconds' THEN
    RAISE EXCEPTION 'Tsy maintsy jerena mandritra ny 10 segondra aloha ilay vidéo.';
  END IF;

  SELECT * INTO v_campaign
  FROM public.campaigns c
  WHERE c.id = p_campaign_id
  FOR UPDATE;

  IF NOT FOUND OR v_campaign.status <> 'active'
     OR v_campaign.video_path IS NULL
     OR v_campaign.video_duration_seconds <> 10 THEN
    RAISE EXCEPTION 'Tsy misy na tsy mavitrika intsony ilay vidéo.';
  END IF;

  v_day_start := date_trunc('day', now() AT TIME ZONE 'Indian/Antananarivo')
                 AT TIME ZONE 'Indian/Antananarivo';

  IF EXISTS (
    SELECT 1 FROM public.video_reactions vr
    WHERE vr.campaign_id = p_campaign_id
      AND vr.member_id = v_user_id
      AND vr.created_at >= v_day_start
      AND vr.created_at < v_day_start + interval '1 day'
  ) THEN
    RAISE EXCEPTION 'Efa nahazo valisoa tamin’ity vidéo ity ianao androany.';
  END IF;
  SELECT count(*)::integer INTO v_count
  FROM public.video_reactions vr
  WHERE vr.member_id = v_user_id
    AND vr.created_at >= v_day_start
    AND vr.created_at < v_day_start + interval '1 day';

  IF v_count >= v_daily_limit THEN
    RAISE EXCEPTION 'Efa tratra ny fetra isan’andro amin’ny tolotra ampiasainao.';
  END IF;
  IF v_reward IS NULL OR v_reward <= 0
     OR v_campaign.budget_remaining < v_reward THEN
    RAISE EXCEPTION 'Tsy ampy intsony ny tetibolan’ity campagne ity.';
  END IF;

  INSERT INTO public.tasks (
    campaign_id, member_id, title, instructions, reward_amount, status, assigned_at
  ) VALUES (
    v_campaign.id, v_user_id, v_campaign.title,
    COALESCE(v_campaign.description, 'Jereo ny vidéo 10 segondra ary fidio ny réaction.'),
    v_reward, 'assigned', now()
  )
  RETURNING id INTO v_task_id;

  INSERT INTO public.video_reactions (campaign_id, member_id, task_id, reaction)
  VALUES (v_campaign.id, v_user_id, v_task_id, p_reaction);

  INSERT INTO public.rewards (task_id, member_id, amount, status, created_at)
  VALUES (v_task_id, v_user_id, v_reward, 'credited', now());

  UPDATE public.video_watch_sessions SET used_at = now() WHERE id = v_watch.id;

  v_remaining := v_campaign.budget_remaining - v_reward;
  UPDATE public.campaigns
  SET budget_remaining = v_remaining,
      status = CASE
        WHEN v_remaining < v_reward THEN 'completed'
        ELSE status
      END
  WHERE id = v_campaign.id;

  RETURN jsonb_build_object(
    'ok', true,
    'reward_amount', v_reward,
    'completed_today', v_count + 1,
    'remaining_today', greatest(v_daily_limit - (v_count + 1), 0)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_video_reaction(uuid, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_video_reaction(uuid, text, uuid) TO authenticated;

-- Use the selected plan's configured duration when a VIP payment is approved.
-- Preserve admin authorization and payment review; a newly approved VIP starts a fresh term.
CREATE OR REPLACE FUNCTION public.review_vip_payment(
  p_payment_id uuid,
  p_decision text,
  p_admin_notes text DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_payment public.vip_payments%rowtype;
  v_member_vip_id uuid;
  v_duration_days integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Tsy manana alalana Super Admin.';
  END IF;
  IF p_decision NOT IN ('approved','rejected') THEN
    RAISE EXCEPTION 'Fanapahan-kevitra tsy ekena.';
  END IF;

  SELECT * INTO v_payment
  FROM public.vip_payments
  WHERE id = p_payment_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tsy hita ny fangatahana VIP.'; END IF;
  IF v_payment.status <> 'pending' THEN
    RAISE EXCEPTION 'Efa voadinika ity fangatahana ity.';
  END IF;

  UPDATE public.vip_payments
  SET status = p_decision,
      admin_notes = nullif(trim(coalesce(p_admin_notes,'')),''),
      reviewed_by = auth.uid(),
      reviewed_at = now()
  WHERE id = p_payment_id;

  IF p_decision = 'approved' THEN
    SELECT duration_days INTO v_duration_days
    FROM public.vip_plans
    WHERE id = v_payment.plan_id;
    IF v_duration_days IS NULL OR v_duration_days < 1 THEN
      RAISE EXCEPTION 'Tsy mety ny faharetan’ny tolotra VIP.';
    END IF;

    INSERT INTO public.member_vips(
      member_id, plan_id, payment_id, started_at, expires_at, status
    ) VALUES (
      v_payment.member_id, v_payment.plan_id, v_payment.id,
      now(), now() + make_interval(days => v_duration_days), 'active'
    )
    ON CONFLICT (member_id) DO UPDATE SET
      plan_id = excluded.plan_id,
      payment_id = excluded.payment_id,
      started_at = now(),
      expires_at = now() + make_interval(days => v_duration_days),
      status = 'active',
      updated_at = now()
    RETURNING id INTO v_member_vip_id;
  END IF;
  RETURN v_payment.member_id;
END;
$$;

REVOKE ALL ON FUNCTION public.review_vip_payment(uuid,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.review_vip_payment(uuid,text,text) TO authenticated;
