create table public.server_access (
  id boolean primary key default true check (id),
  secret_hash text not null,
  updated_at timestamptz not null default now()
);
revoke all on public.server_access from anon, authenticated;
grant all on public.server_access to service_role;
alter table public.server_access enable row level security;

create function public.is_trusted_server() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select s.secret_hash = encode(sha256(convert_to(h.v, 'utf8')), 'hex')
    from public.server_access s,
         (select nullif(current_setting('request.headers', true), '')::json ->> 'x-server-secret' as v) h
    where h.v is not null and length(h.v) >= 32
  ), false)
$$;
revoke execute on function public.is_trusted_server() from public;
grant execute on function public.is_trusted_server() to anon, authenticated, service_role;

grant select, insert, update, delete on public.payment_orders to anon;
create policy server_orders_read on public.payment_orders for select to anon using ((select public.is_trusted_server()));
create policy server_orders_insert on public.payment_orders for insert to anon with check ((select public.is_trusted_server()));
create policy server_orders_update on public.payment_orders for update to anon using ((select public.is_trusted_server())) with check ((select public.is_trusted_server()));
create policy server_orders_delete on public.payment_orders for delete to anon using ((select public.is_trusted_server()));

grant select, insert, update on public.payment_config to anon;
create policy server_config_read on public.payment_config for select to anon using ((select public.is_trusted_server()));
create policy server_config_insert on public.payment_config for insert to anon with check ((select public.is_trusted_server()));
create policy server_config_update on public.payment_config for update to anon using ((select public.is_trusted_server())) with check ((select public.is_trusted_server()));

grant insert on public.agency_activity to anon;
create policy server_activity_insert on public.agency_activity for insert to anon with check ((select public.is_trusted_server()));

drop policy agency_public_images_read on storage.objects;
create policy server_storage_read on storage.objects for select to anon
using (bucket_id = 'agency-website-images' or (bucket_id = 'project-materials' and (select public.is_trusted_server())));
create policy server_storage_insert on storage.objects for insert to anon
with check (bucket_id = 'project-materials' and (select public.is_trusted_server()));
create policy server_storage_delete on storage.objects for delete to anon
using (bucket_id = 'project-materials' and (select public.is_trusted_server()));