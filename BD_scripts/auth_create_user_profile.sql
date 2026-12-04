
-- Create a profile when a new user registers in Supabase Auth.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NEW.email IS NULL
        OR lower(NEW.email) !~ '^[^@[:space:]]+@iteso\.mx$' THEN
        RAISE EXCEPTION 'Only @iteso.mx email addresses are allowed';
    END IF;

    IF NEW.raw_user_meta_data ->> 'full_name' IS NULL
        OR trim(NEW.raw_user_meta_data ->> 'full_name') = '' THEN
        RAISE EXCEPTION 'Full name is required';
    END IF;

    IF NEW.raw_user_meta_data ->> 'career_id' IS NULL THEN
        RAISE EXCEPTION 'Career is required';
    END IF;

    IF NEW.raw_user_meta_data ->> 'semester' IS NULL
        OR (NEW.raw_user_meta_data ->> 'semester')::smallint
            NOT BETWEEN 1 AND 14 THEN
        RAISE EXCEPTION 'Invalid semester';
    END IF;

    INSERT INTO public.profiles (
        id,
        full_name,
        career_id,
        semester,
        role
    )
    VALUES (
        NEW.id,
        trim(NEW.raw_user_meta_data ->> 'full_name'),
        (NEW.raw_user_meta_data ->> 'career_id')::bigint,
        (NEW.raw_user_meta_data ->> 'semester')::smallint,
        'student'
    );

    RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user()
FROM PUBLIC, anon, authenticated;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();
