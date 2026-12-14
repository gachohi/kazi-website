CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND account_type = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_current_user_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_current_user_admin() TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'escort_profiles'
      AND policyname = 'escort_profiles_select_admin'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY escort_profiles_select_admin
      ON public.escort_profiles
      FOR SELECT
      TO authenticated
      USING (public.is_current_user_admin())
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'escort_profiles'
      AND policyname = 'escort_profiles_update_admin_status'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY escort_profiles_update_admin_status
      ON public.escort_profiles
      FOR UPDATE
      TO authenticated
      USING (public.is_current_user_admin())
      WITH CHECK (public.is_current_user_admin())
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'agencies'
      AND policyname = 'agencies_select_admin'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY agencies_select_admin
      ON public.agencies
      FOR SELECT
      TO authenticated
      USING (public.is_current_user_admin())
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'agencies'
      AND policyname = 'agencies_update_admin_status'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY agencies_update_admin_status
      ON public.agencies
      FOR UPDATE
      TO authenticated
      USING (public.is_current_user_admin())
      WITH CHECK (public.is_current_user_admin())
    $policy$;
  END IF;
END
$$;

REVOKE UPDATE ON TABLE public.escort_profiles FROM PUBLIC, anon, authenticated;
REVOKE UPDATE (status) ON TABLE public.escort_profiles FROM PUBLIC, anon, authenticated;
GRANT UPDATE (status) ON TABLE public.escort_profiles TO authenticated;

REVOKE UPDATE ON TABLE public.agencies FROM PUBLIC, anon, authenticated;
REVOKE UPDATE (verification_status) ON TABLE public.agencies FROM PUBLIC, anon, authenticated;
GRANT UPDATE (verification_status) ON TABLE public.agencies TO authenticated;
