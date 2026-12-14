-- MoraAsa video campaign workflow
-- Apply this script in the Supabase SQL Editor after reviewing the project backup.
-- It preserves profiles, the existing Super Admin, existing RLS policies, and existing reward/task constraints.

ALTER TABLE public.campaigns
  ADD COLUMN IF NOT EXISTS video_path text,
  ADD COLUMN IF NOT EXISTS video_duration_seconds smallint;

CREATE TABLE IF NOT EXISTS public.video_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  task_id uuid NOT NULL UNIQUE REFERENCES public.tasks(id) ON DELETE RESTRICT,
  reaction text NOT NULL CHECK (reaction IN ('great', 'interesting', 'story', 'like')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT video_reactions_campaign_member_key UNIQUE (campaign_id, member_id)
);

CREATE INDEX IF NOT EXISTS video_reactions_member_created_idx
  ON public.video_reactions (member_id, created_at DESC);

ALTER TABLE public.video_reactions ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.video_reactions TO authenticated;

DROP POLICY IF EXISTS "Members read own video reactions or admin" ON public.video_reactions;
CREATE POLICY "Members read own video reactions or admin"
  ON public.video_reactions
  FOR SELECT
  TO authenticated
  USING (
    member_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'super_admin'
        AND p.account_status = 'active'
    )
  );

-- The video bucket is private. Downloads are controlled by storage.objects policies.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'campaign-videos',
  'campaign-videos',
  false,
  52428800,
  ARRAY['video/mp4', 'video/webm', 'video/quicktime']
)
ON CONFLICT (id) DO NOTHING;

-- Keep the bucket private even if it was created during an earlier setup attempt.
UPDATE storage.buckets
SET public = false,
    file_size_limit = 52428800,
    allowed_mime_types = ARRAY['video/mp4', 'video/webm', 'video/quicktime']
WHERE id = 'campaign-videos';

CREATE OR REPLACE FUNCTION public.can_read_campaign_video(p_object_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.campaigns c
    WHERE c.video_path = p_object_name
      AND (
        c.advertiser_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.role = 'super_admin'
            AND p.account_status = 'active'
        )
        OR (
          c.status = 'active'
          AND EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role = 'member'
              AND p.account_status = 'active'
          )
        )
      )
  );
$$;

REVOKE ALL ON FUNCTION public.can_read_campaign_video(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_read_campaign_video(text) TO authenticated;

DROP POLICY IF EXISTS "Advertisers upload videos to own pending campaigns" ON storage.objects;
CREATE POLICY "Advertisers upload videos to own pending campaigns"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'campaign-videos'
    AND split_part(name, '/', 1) = auth.uid()::text
    AND split_part(name, '/', 2) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    AND EXISTS (
      SELECT 1
      FROM public.campaigns c
      WHERE c.id::text = split_part(name, '/', 2)
        AND c.advertiser_id = auth.uid()
        AND c.status = 'pending'
    )
  );

DROP POLICY IF EXISTS "Read campaign videos by campaign access" ON storage.objects;
CREATE POLICY "Read campaign videos by campaign access"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'campaign-videos'
    AND public.can_read_campaign_video(name)
  );

CREATE OR REPLACE FUNCTION public.attach_campaign_video(
  p_campaign_id uuid,
  p_video_path text,
  p_duration_seconds integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, storage, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Tsy maintsy miditra aloha.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user_id
      AND p.role = 'advertiser'
      AND p.account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Annonceur mavitrika ihany no afaka mampiditra vidéo.';
  END IF;
  IF p_duration_seconds IS DISTINCT FROM 15 THEN
    RAISE EXCEPTION 'Tokony ho 15 segondra ny vidéo.';
  END IF;
  IF p_video_path IS NULL
     OR split_part(p_video_path, '/', 1) <> v_user_id::text
     OR split_part(p_video_path, '/', 2) <> p_campaign_id::text
     OR p_video_path LIKE '%..%' THEN
    RAISE EXCEPTION 'Làlana vidéo tsy mety.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM storage.objects o
    WHERE o.bucket_id = 'campaign-videos'
      AND o.name = p_video_path
  ) THEN
    RAISE EXCEPTION 'Tsy hita ao amin’ny Storage ilay vidéo.';
  END IF;
  UPDATE public.campaigns c
  SET video_path = p_video_path,
      video_duration_seconds = 15
  WHERE c.id = p_campaign_id
    AND c.advertiser_id = v_user_id
    AND c.status = 'pending';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tsy anao ilay campagne na tsy miandry intsony.';
  END IF;
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.attach_campaign_video(uuid, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.attach_campaign_video(uuid, text, integer) TO authenticated;

CREATE TABLE IF NOT EXISTS public.video_watch_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  started_at timestamptz NOT NULL DEFAULT now(),
  used_at timestamptz
);

CREATE INDEX IF NOT EXISTS video_watch_sessions_member_started_idx
  ON public.video_watch_sessions (member_id, started_at DESC);

ALTER TABLE public.video_watch_sessions ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.video_watch_sessions TO authenticated;

DROP POLICY IF EXISTS "Members read own video watch sessions or admin" ON public.video_watch_sessions;
CREATE POLICY "Members read own video watch sessions or admin"
  ON public.video_watch_sessions
  FOR SELECT
  TO authenticated
  USING (
    member_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'super_admin'
        AND p.account_status = 'active'
    )
  );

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
BEGIN
  IF v_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user_id AND p.role = 'member' AND p.account_status = 'active'
  ) THEN
    RAISE EXCEPTION 'Kaonty mpikambana mavitrika ihany no afaka mijery vidéo.';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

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
  IF v_count >= 5 THEN
    RAISE EXCEPTION 'Efa tratra ny fetra 5 vidéo isan’andro.';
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
BEGIN
  IF v_user_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user_id
      AND p.role = 'member'
      AND p.account_status = 'active'
  ) THEN
    RETURN;
  END IF;

  v_day_start := date_trunc('day', now() AT TIME ZONE 'Indian/Antananarivo')
                 AT TIME ZONE 'Indian/Antananarivo';
  SELECT count(*)::integer INTO v_count
  FROM public.video_reactions vr
  WHERE vr.member_id = v_user_id
    AND vr.created_at >= v_day_start
    AND vr.created_at < v_day_start + interval '1 day';

  IF v_count >= 5 THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT c.id, c.title, c.description, c.reward_per_task, c.video_path, (5 - v_count)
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
  LIMIT 100;
END;
$$;

REVOKE ALL ON FUNCTION public.get_member_video_campaigns() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_member_video_campaigns() TO authenticated;

DROP FUNCTION IF EXISTS public.submit_video_reaction(uuid, text);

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

  -- Serialize submissions for this member so the five-per-day cap cannot be raced.
  PERFORM pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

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

  IF v_count >= 5 THEN
    RAISE EXCEPTION 'Efa tratra ny fetra 5 vidéo isan’andro.';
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
    'remaining_today', 4 - v_count
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_video_reaction(uuid, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_video_reaction(uuid, text, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.enforce_campaign_activation_requirements()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_confirmed numeric;
BEGIN
  IF NEW.status = 'active' AND OLD.status IS DISTINCT FROM 'active' THEN
    IF NEW.video_path IS NULL OR NEW.video_duration_seconds IS DISTINCT FROM 15 THEN
      RAISE EXCEPTION 'Tsy azo alefa: tsy mbola misy vidéo 15 segondra voatahiry.';
    END IF;
    SELECT COALESCE(sum(cp.amount), 0) INTO v_confirmed
    FROM public.campaign_payments cp
    WHERE cp.campaign_id = NEW.id
      AND cp.status = 'confirmed';
    IF v_confirmed < NEW.budget_total THEN
      RAISE EXCEPTION 'Tsy azo alefa: tsy mbola voamarina ny fandoavana feno.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS campaigns_require_video_and_funding ON public.campaigns;
CREATE TRIGGER campaigns_require_video_and_funding
  BEFORE UPDATE OF status ON public.campaigns
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_campaign_activation_requirements();
