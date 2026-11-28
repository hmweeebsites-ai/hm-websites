revoke all on public.website_requests from anon,authenticated;
revoke all on public.contact_settings from anon,authenticated;
revoke all on public.user_roles from authenticated;
comment on table public.website_requests is 'DEPRECATED: mistaken HM dashboard intake; customization requests continue via WhatsApp; no application access.';
comment on table public.contact_settings is 'DEPRECATED: HM contacts remain in src/lib/contact.ts; no application access.';
comment on table public.user_roles is 'DEPRECATED: HM admin dashboard not requested; no application access.';