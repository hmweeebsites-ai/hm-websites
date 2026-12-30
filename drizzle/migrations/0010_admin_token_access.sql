grant select, insert, update on public.payment_config to authenticated;

create policy payment_config_read on public.payment_config for select to authenticated
using ((select public.agency_access()) in ('admin','editor','viewer'));

create policy payment_config_insert on public.payment_config for insert to authenticated
with check (
  (key = 'ziina_enabled' and value in ('true','false') and (select public.agency_access()) = 'admin')
  or (key = 'ziina_connection' and value in ('ok','failed') and (select public.agency_access()) in ('admin','editor'))
  or (key = 'ziina_live' and value = 'false' and (select public.agency_access()) in ('admin','editor'))
);

create policy payment_config_update on public.payment_config for update to authenticated
using (key in ('ziina_enabled','ziina_connection','ziina_live') and (select public.agency_access()) in ('admin','editor'))
with check (
  (key = 'ziina_enabled' and value in ('true','false') and (select public.agency_access()) = 'admin')
  or (key = 'ziina_connection' and value in ('ok','failed') and (select public.agency_access()) in ('admin','editor'))
  or (key = 'ziina_live' and value = 'false' and (select public.agency_access()) in ('admin','editor'))
);

grant insert on public.agency_activity to authenticated;
create policy activity_insert on public.agency_activity for insert to authenticated
with check (actor_id = (select auth.uid()) and (select public.agency_access()) in ('admin','editor'));

drop policy agency_storage_delete on storage.objects;
create policy agency_storage_delete on storage.objects for delete to authenticated
using (bucket_id in ('agency-private-media','agency-website-images','project-materials') and (select public.agency_access()) = 'admin');

create policy agency_public_images_read on storage.objects for select to anon
using (bucket_id = 'agency-website-images');

grant select (id, path, mime_type, bucket) on public.agency_media to anon;
create policy media_public on public.agency_media for select to anon
using (bucket = 'agency-website-images' and mime_type in ('image/png','image/jpeg','image/webp'));