create or replace function public.agency_access()
 returns text language sql stable security definer set search_path to 'public'
as $function$
  select a.access_level
  from public.admin_access a
  join public.user_roles r on r.user_id = a.user_id and r.role = 'admin'
  join auth.users u on u.id = a.user_id
  where a.user_id = (select auth.uid())
    and lower(u.email) = 'hm.weeebsites@gmail.com'
    and u.email_confirmed_at is not null
$function$;

create or replace function public.apply_agency_invitation(target_email text)
 returns void language plpgsql security definer set search_path to 'public'
as $function$
declare target_id uuid; target_level text;
begin
  select id into target_id from auth.users where lower(email)=lower(target_email) and email_confirmed_at is not null;
  if target_id is null then return; end if;
  -- Only the single authorized owner email can ever hold dashboard access.
  if lower(target_email) = 'hm.weeebsites@gmail.com' then
    select access_level into target_level from public.admin_invitations where email=lower(target_email);
  end if;
  if target_level is null then
    delete from public.admin_access where user_id=target_id;
    delete from public.user_roles where user_id=target_id and role='admin';
  else
    insert into public.user_roles(user_id,role) values(target_id,'admin') on conflict(user_id,role) do nothing;
    insert into public.admin_access(user_id,access_level) values(target_id,target_level) on conflict(user_id) do update set access_level=excluded.access_level;
  end if;
end $function$;

alter table public.admin_invitations
  add constraint admin_invitations_owner_only check (email = 'hm.weeebsites@gmail.com' and access_level = 'admin');