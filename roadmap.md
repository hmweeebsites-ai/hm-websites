# Package redesign
- [x] Replace visible old pricing/add-ons with the five approved bilingual packages and exact comparisons.
- [x] Simplify customization: service/package, customer details, private file uploads, policies, summary and WhatsApp submission.
- [x] Calculate package payment amounts on the server and preserve existing payment links; keep live Ziina off.
- [x] Verify selection, totals, uploads, WhatsApp handoff and Arabic/English mobile layouts.
- [x] Change package ordering to Ziina checkout before final WhatsApp submission; retain test-only protection.
- [x] Verify actual no-money checkout redirect, pending submission gate, bilingual layout and complete confirmed handoff rules.
- [ ] Waiting on owner: finish the prior no-money Ziina test before live activation.

# Professional agency dashboard
- [x] Add admin-only access, permissions and audit logging; first owner is hm.weeebsites@gmail.com.
- [x] Add persisted order management, customer histories, payment verification, subscriptions and real aggregate reports.
- [x] Add the five editable packages, bilingual content, portfolio/contact settings and private media management.
- [x] Connect public website and checkout to approved saved configuration without changing old order amounts.
- [x] Verify customer-to-admin flow, exports, access restrictions and bilingual mobile layouts.
- [x] Reserve full administrator access for verified hm.weeebsites@gmail.com; Google/Lovable and confirmed email sign-in available.
- [ ] Waiting on owner: sign in at /auth with hm.weeebsites@gmail.com to activate the reserved administrator account.

# Dashboard settings upgrade
- [x] Ziina card: on/off switch, status, test/live mode, locked live switch, connection test, last-saved date.
- [x] Package preview from unsaved edits, last-saved dates, success/error notifications, links between settings, content and packages.
- [ ] Waiting on owner: complete a no-money Ziina test payment so the last two go-live checks turn green.

# Ziina section error (Dec 28)
- [x] Token verified with Ziina; section works in preview and on the live site; original failure not reproducible (cause unknown).
- [x] Section now shows the specific reason in Arabic/English with Retry; connection test names rejected token, timeout, outage.

# Interactive Digital Menu + portfolio update (Dec 28 brief)
- [x] "Interactive Digital Menu / المنيو التفاعلي" section using the saved QR Menu and QR Menu + Online Ordering prices.
- [x] Nine projects added with real screenshots and live-site buttons (22 total).
- [x] Dashboard: reorder, edit, remove and add portfolio projects.
- [x] Checked in Arabic, English and on a phone; payments and Ziina settings untouched.

- [x] Server password (SERVER_ACCESS_SECRET): let checkout, order files and Ziina confirmations work on a host without the service role key; owner must set the same value on both hosts.
- [ ] Waiting on owner: set SERVER_ACCESS_SECRET (same value) on the Cloudflare host; not verifiable from here.
