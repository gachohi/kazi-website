ALTER TABLE public.escort_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'escort_profiles'
      AND policyname = 'escort_profiles_select_approved_public'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY escort_profiles_select_approved_public
      ON public.escort_profiles
      FOR SELECT
      TO anon, authenticated
      USING (status = 'approved')
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'agencies'
      AND policyname = 'agencies_select_approved_public'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY agencies_select_approved_public
      ON public.agencies
      FOR SELECT
      TO anon, authenticated
      USING (verification_status = 'approved')
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'agencies'
      AND policyname = 'agencies_insert_owner_only'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY agencies_insert_owner_only
      ON public.agencies
      FOR INSERT
      TO authenticated
      WITH CHECK (
        auth.uid() = owner_id
        AND verification_status = 'pending'
      )
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'agencies'
      AND policyname = 'agencies_select_owner_only'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY agencies_select_owner_only
      ON public.agencies
      FOR SELECT
      TO authenticated
      USING (auth.uid() = owner_id)
    $policy$;
  END IF;
END
$$;

REVOKE SELECT ON TABLE public.escort_profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT (
  id,
  username,
  name,
  age,
  city,
  neighbourhood,
  orientation,
  hobbies,
  smokes,
  bio,
  services,
  hourly_rate,
  two_hour_rate,
  overnight_rate,
  status
) ON TABLE public.escort_profiles TO anon, authenticated;

REVOKE SELECT ON TABLE public.agencies FROM PUBLIC, anon, authenticated;
GRANT SELECT (
  id,
  name,
  city,
  description,
  verification_status
) ON TABLE public.agencies TO anon, authenticated;
