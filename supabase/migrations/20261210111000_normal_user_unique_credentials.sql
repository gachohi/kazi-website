CREATE TABLE public.normal_user_registration_keys (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email_key text,
  username_key text,
  name_key text
);

ALTER TABLE public.normal_user_registration_keys ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.normal_user_registration_keys FROM PUBLIC, anon, authenticated;

CREATE UNIQUE INDEX normal_user_registration_keys_email_unique
  ON public.normal_user_registration_keys (email_key)
  WHERE email_key IS NOT NULL;

CREATE UNIQUE INDEX normal_user_registration_keys_username_unique
  ON public.normal_user_registration_keys (username_key)
  WHERE username_key IS NOT NULL;

CREATE UNIQUE INDEX normal_user_registration_keys_name_unique
  ON public.normal_user_registration_keys (name_key)
  WHERE name_key IS NOT NULL;

CREATE UNIQUE INDEX profiles_normal_user_username_unique
  ON public.profiles (lower(btrim(username)))
  WHERE account_type = 'user'
    AND username IS NOT NULL
    AND btrim(username) <> '';

CREATE UNIQUE INDEX profiles_normal_user_name_unique
  ON public.profiles (lower(regexp_replace(btrim(name), '\s+', ' ', 'g')))
  WHERE account_type = 'user'
    AND name IS NOT NULL
    AND btrim(name) <> '';

INSERT INTO public.normal_user_registration_keys (
  user_id,
  email_key,
  username_key,
  name_key
)
SELECT
  u.id,
  nullif(lower(btrim(u.email)), ''),
  nullif(lower(btrim(coalesce(
    nullif(btrim(p.username), ''),
    nullif(btrim(u.raw_user_meta_data ->> 'username'), '')
  ))), ''),
  nullif(lower(regexp_replace(btrim(coalesce(
    nullif(btrim(p.name), ''),
    nullif(btrim(u.raw_user_meta_data ->> 'name'), '')
  )), '\s+', ' ', 'g')), '')
FROM auth.users AS u
LEFT JOIN public.profiles AS p ON p.id = u.id
WHERE coalesce(p.account_type, u.raw_user_meta_data ->> 'account_type') = 'user';

CREATE FUNCTION public.reserve_normal_user_registration_keys()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  normalized_email text;
  normalized_username text;
  normalized_name text;
BEGIN
  IF new.raw_user_meta_data ->> 'account_type' IS DISTINCT FROM 'user' THEN
    RETURN new;
  END IF;

  normalized_email := nullif(pg_catalog.lower(pg_catalog.btrim(new.email)), '');
  normalized_username := nullif(pg_catalog.lower(pg_catalog.btrim(
    new.raw_user_meta_data ->> 'username'
  )), '');
  normalized_name := nullif(pg_catalog.lower(pg_catalog.regexp_replace(
    pg_catalog.btrim(new.raw_user_meta_data ->> 'name'),
    '\s+',
    ' ',
    'g'
  )), '');

  IF normalized_email IS NULL THEN
    RAISE EXCEPTION 'An email address is required for a normal account.'
      USING ERRCODE = '23514';
  END IF;
  IF normalized_username IS NULL OR normalized_username !~ '^[a-z0-9_]{3,30}$' THEN
    RAISE EXCEPTION 'Username must be 3-30 lowercase letters, numbers, or underscores.'
      USING ERRCODE = '23514';
  END IF;
  IF normalized_name IS NULL THEN
    RAISE EXCEPTION 'A name is required for a normal account.'
      USING ERRCODE = '23514';
  END IF;

  INSERT INTO public.normal_user_registration_keys (
    user_id,
    email_key,
    username_key,
    name_key
  )
  VALUES (
    new.id,
    normalized_email,
    normalized_username,
    normalized_name
  );

  RETURN new;
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'A normal account already exists with this username, name, or email address.'
      USING ERRCODE = '23505';
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_normal_user_registration_keys() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER reserve_normal_user_registration_keys
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.reserve_normal_user_registration_keys();

CREATE FUNCTION public.sync_normal_user_profile_registration_keys()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF new.account_type = 'user' THEN
    UPDATE public.normal_user_registration_keys
    SET
      username_key = nullif(pg_catalog.lower(pg_catalog.btrim(new.username)), ''),
      name_key = nullif(pg_catalog.lower(pg_catalog.regexp_replace(
        pg_catalog.btrim(new.name),
        '\s+',
        ' ',
        'g'
      )), '')
    WHERE user_id = new.id;
  END IF;

  RETURN new;
END;
$$;

REVOKE ALL ON FUNCTION public.sync_normal_user_profile_registration_keys() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER sync_normal_user_profile_registration_keys
AFTER UPDATE OF account_type, username, name ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_normal_user_profile_registration_keys();
