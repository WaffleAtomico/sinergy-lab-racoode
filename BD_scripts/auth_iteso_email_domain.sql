-- Auth Hook: only @iteso.mx accounts can sign up.
-- Enable it in Supabase Dashboard > Authentication > Hooks > Before user created.
create or replace function public.hook_restrict_signup_by_email_domain(event jsonb)
returns jsonb
language plpgsql
as $$
declare
  email text;
begin
  email := lower(coalesce(event -> 'user' ->> 'email', ''));

  if email !~ '^[^@[:space:]]+@iteso\.mx$' then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'message', 'Only @iteso.mx email addresses are allowed.',
        'http_code', 403
      )
    );
  end if;

  return '{}'::jsonb;
end;
$$;

grant execute
  on function public.hook_restrict_signup_by_email_domain
  to supabase_auth_admin;

revoke execute
  on function public.hook_restrict_signup_by_email_domain
  from authenticated, anon, public;
