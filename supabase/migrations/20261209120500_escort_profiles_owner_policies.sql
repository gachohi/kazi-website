ALTER TABLE public.escort_profiles ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'escort_profiles'
      AND policyname = 'escort_profiles_insert_owner_only'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY escort_profiles_insert_owner_only
      ON public.escort_profiles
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
      AND tablename = 'escort_profiles'
      AND policyname = 'escort_profiles_select_owner_only'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY escort_profiles_select_owner_only
      ON public.escort_profiles
      FOR SELECT
      TO authenticated
      USING (auth.uid() = owner_id)
    $policy$;
  END IF;
END
$$;
