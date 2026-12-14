ALTER TABLE public.escort_profiles
  ADD COLUMN IF NOT EXISTS phone text;

ALTER TABLE public.agencies
  ADD COLUMN IF NOT EXISTS phone text;

GRANT SELECT (phone)
ON TABLE public.escort_profiles
TO anon, authenticated;

GRANT SELECT (phone)
ON TABLE public.agencies
TO anon, authenticated;
