<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Portfolio defaults live in `src/lib/projects.ts`, contact defaults in `src/lib/contact.ts`; saved Cloud overrides are applied through `agency-context.tsx` and `configuredProjects`, never duplicated in pages. Why: one public configuration path for admin edits.
- Project images are real screenshots of the live sites in `src/assets/work/`; never replace with fabricated mockups.

- Site copy defaults live in `src/lib/translations.ts` (en/ar, same shape); `src/lib/i18n.tsx` applies validated Cloud overrides and language + RTL. Why: bilingual admin edits preserve formatting functions.
- Approved package defaults live in `src/lib/pricing.ts`; `agency_packages` supplies current enabled prices to public cards and server checkout via `currentPackageTotals`; saved order amounts never change with catalog edits. `calcTotals` supports legacy orders only; WhatsApp text is in `order-message.ts`. Why: no client-trusted prices or repricing of old orders.

- Client website order-reception requirements are validated in `src/lib/order-delivery.ts` and included by `buildOrderMessage`; the customization request always goes to the agency WhatsApp, not the selected client destination. Why: future website requirements must not redirect the agency intake.

- Ziina payments: API calls live only in `src/lib/ziina.server.ts`, order/payment state in `src/lib/payments.server.ts`, pure rules in `src/lib/payment-rules.ts`; an order becomes paid only from a status re-read from Ziina's API (webhook and return page both re-read), amounts come from the validated saved package catalog for new packages, with previously saved legacy amounts preserved. Why: the browser and webhook payloads are never trusted for money.
- Payments are off without `ZIINA_API_TOKEN`; the dashboard on/off and live switches are rows in the `payment_config` table (the signed-in administrator may read it and write only on/off, connection result and live-off; live-on and go-live evidence need the server client), read through `availability()`, and `setPaymentSwitch` refuses live until every `liveRequirements` check in `payment-rules.ts` passes. Why: an admin toggle must never bypass credentials, webhook verification or a confirmed test payment.

- Package intake uses `package-order.functions.ts` and `package-order.server.ts`; customer files go to private Cloud storage with limited signed links in the agency WhatsApp handoff. Why: keep files private and server-validated with short-lived administrator downloads.

- Administration lives in `src/components/admin`, `src/routes/_authenticated/admin.tsx` and `agency-admin.*`; every server operation validates the session and Cloud `agency_access`, with full/admin, editor and viewer boundaries. Why: route visibility alone never protects private customer data.
- Dashboard access is limited to one owner email inside the database function `agency_access()`; sign-up is disabled and no command grants access to anyone else. Why: the owner wants a single administrator enforced on the server.
- Public `site_content` stores only published copy, settings and portfolio; private customer files remain in private buckets, and only explicitly published image records qualify for `/api/public/media/$id`. Why: public config and customer information have different access rules.
- Agency reports aggregate in SQL, paginate records and exclude test payments from revenue; subscription dates are recorded only from verified live payment. Why: growing data and no simulated business figures.

- `readAgencyConfig` never throws: a failed or slow backend read returns `defaultAgencyConfig` from `src/data/agency-config.ts`. Why: public pages must render without the backend.
- Server code never imports `supabaseAdmin` directly: dashboard work uses the signed-in administrator's client (`context.supabase`), signed-out customer work uses `serviceClient()` from `src/lib/backend.server.ts` (service key, else publishable key + `SERVER_ACCESS_SECRET` header checked by `is_trusted_server()`, else null → "unavailable"), public reads use `publicClient()`. Why: hosts without the service role key must keep working and never throw for it.
