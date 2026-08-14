-- ============================================================
-- HANDLE NEW USER
-- Create profile + role-specific record after signup.
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_role text;
begin

  -- Read the role supplied during signup.
  user_role := new.raw_user_meta_data ->> 'role';

  -- Validate the role.
  if user_role not in ('pro', 'customer') then
    raise exception 'Invalid user role: %', user_role;
  end if;


  -- Create the common profile.
  insert into public.profiles (
    id,
    role,
    full_name,
    phone
  )
  values (
    new.id,
    user_role,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (id) do nothing;


  -- Create the role-specific row.
  if user_role = 'pro' then

    insert into public.pros (
      id
    )
    values (
      new.id
    )
    on conflict (id) do nothing;

  elsif user_role = 'customer' then

    insert into public.customers (
      id
    )
    values (
      new.id
    )
    on conflict (id) do nothing;

  end if;


  return new;
end;
$$;


-- ============================================================
-- TRIGGER
-- ============================================================

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();