ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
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

