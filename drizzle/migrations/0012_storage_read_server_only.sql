drop policy server_storage_read on storage.objects;
create policy server_storage_read on storage.objects for select to anon
using (bucket_id in ('agency-website-images','project-materials') and (select public.is_trusted_server()));