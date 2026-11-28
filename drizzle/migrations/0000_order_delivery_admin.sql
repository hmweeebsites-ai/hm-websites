create type public.app_role as enum ('admin');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, role public.app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create function public.has_role(_user_id uuid, _role public.app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create policy own_role on public.user_roles for select to authenticated using(user_id=auth.uid());
create table public.contact_settings (id boolean primary key default true check(id), whatsapp text not null, instagram text not null default '');
grant select on public.contact_settings to anon, authenticated;
grant update on public.contact_settings to authenticated;
grant all on public.contact_settings to service_role;
alter table public.contact_settings enable row level security;
create policy public_contacts on public.contact_settings for select to anon, authenticated using(true);
create policy admin_contacts on public.contact_settings for update to authenticated using(public.has_role(auth.uid(),'admin')) with check(public.has_role(auth.uid(),'admin'));
insert into public.contact_settings(id,whatsapp,instagram) values(true,'971554448845','');
create table public.website_requests (id uuid primary key, created_at timestamptz not null default now(), business text not null, reply_contact text not null, language text not null check(language in ('ar','en')), details jsonb not null, items jsonb not null default '[]', setup_total numeric not null, first_payment numeric not null, annual_subscription numeric not null, status text not null default 'new' check(status in ('new','reviewing','in_progress','completed','cancelled')), accepted_terms boolean not null check(accepted_terms));
grant insert on public.website_requests to anon, authenticated;
grant select,update on public.website_requests to authenticated;
grant all on public.website_requests to service_role;
alter table public.website_requests enable row level security;
create policy request_intake on public.website_requests for insert to anon, authenticated with check(status='new' and accepted_terms and length(business) between 1 and 200 and length(reply_contact) between 3 and 200);
create policy admin_read_requests on public.website_requests for select to authenticated using(public.has_role(auth.uid(),'admin'));
create policy admin_update_requests on public.website_requests for update to authenticated using(public.has_role(auth.uid(),'admin')) with check(public.has_role(auth.uid(),'admin'));
create index requests_created on public.website_requests(created_at desc);
create function public.validate_request() returns trigger language plpgsql set search_path = public as $$
declare total numeric := 100; item text; seen text[] := '{}'; a text;
begin
 if jsonb_typeof(new.details->'services') <> 'array' or jsonb_array_length(new.details->'services') > 5 or new.details->>'siteType' not in ('menu','ordering') or new.details->>'plan' not in ('after','deposit') then raise exception 'Invalid request'; end if;
 if (new.details->>'materialsDate')::date < current_date then raise exception 'Invalid materials date'; end if;
 for item in select jsonb_array_elements_text(new.details->'services') loop
 if item=any(seen) then raise exception 'Duplicate service'; end if;
 seen := array_append(seen,item);
 total := total + case item when 'ziina' then 40 when 'domain' then 20 when 'orders' then 30 when 'stats' then 15 when 'inventory' then 20 else null end;
 if total is null then raise exception 'Invalid service'; end if;
 end loop;
 a := new.details->>'admin';
 if a is not null then
 total := total + case a when 'products' then 20 when 'advanced' then 40 else null end;
 if total is null then raise exception 'Invalid admin option'; end if;
 end if;
 new.setup_total := total; new.first_payment := total+30; new.annual_subscription := 180;
 new.items := jsonb_build_array(jsonb_build_object('id','base','quantity',1,'unitPrice',100));
 for item in select jsonb_array_elements_text(new.details->'services') loop
 new.items := new.items || jsonb_build_array(jsonb_build_object('id',item,'quantity',1,'unitPrice',case item when 'ziina' then 40 when 'domain' then 20 when 'orders' then 30 when 'stats' then 15 when 'inventory' then 20 end));
 end loop;
 if a is not null then new.items := new.items || jsonb_build_array(jsonb_build_object('id',a,'quantity',1,'unitPrice',case a when 'products' then 20 else 40 end)); end if;
 return new;
end $$;
create trigger validate_request_before_insert before insert on public.website_requests for each row execute function public.validate_request();