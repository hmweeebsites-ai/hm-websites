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
- Portfolio projects live only in `src/lib/projects.ts`, contact details only in `src/lib/contact.ts` — every page reads from these so edits happen in one place.
- Project images are real screenshots of the live sites in `src/assets/work/`; never replace with fabricated mockups.

- Site copy lives in `src/lib/translations.ts` (en/ar, same shape); `src/lib/i18n.tsx` provides language + RTL. Why: one place for bilingual text.
- All prices live in `src/lib/pricing.ts` (`packageTotals` for current packages; `calcTotals` only for legacy orders); WhatsApp order text is built in `src/lib/order-message.ts`. Why: one place for price changes.

- Client website order-reception requirements are validated in `src/lib/order-delivery.ts` and included by `buildOrderMessage`; the customization request always goes to the agency WhatsApp, not the selected client destination. Why: future website requirements must not redirect the agency intake.

- Ziina payments: API calls live only in `src/lib/ziina.server.ts`, order/payment state in `src/lib/payments.server.ts`, pure rules in `src/lib/payment-rules.ts`; an order becomes paid only from a status re-read from Ziina's API (webhook and return page both re-read), amounts come from `packageTotals` for new packages, with previously saved legacy amounts preserved. Why: the browser and webhook payloads are never trusted for money.
- Payments are off without `ZIINA_API_TOKEN`, test-only on preview hosts until `ZIINA_LIVE_MODE` is exactly `true`. Why: live charging must be an explicit switch after an end-to-end test.

- Package intake uses `package-order.functions.ts` and `package-order.server.ts`; customer files go to private Cloud storage with limited signed links in the agency WhatsApp handoff. Why: keep files private and server-validated without an HM admin area.
