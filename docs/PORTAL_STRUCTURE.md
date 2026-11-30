# UCIL Ustaad Admin Portal — Structure

The portal is a simple operations panel for the UCIL Ustaad mobile app, aligned with the app's technical audit (Nov 2026): every option the app shows is managed here, with the app's names, statuses, code formats and rules. Every sidebar item opens **one** page; related features sit in internal tabs, filters, drawers and modals on that page. There are no nested sidebar items.

Data is frontend-only demo data persisted in the browser (`localStorage`, key `ucil-ustaad-admin-v3`). Settings → *Reset demo data* restores the seed.

## Admin login

- `/login` (outside the admin layout). Demo login: `admin@ucil.demo` / `Ustaad@123` (defined in `src/lib/auth.ts`).
- Every admin page is guarded in `shell.tsx`: no session → `/login?next=<page>`, and after login the admin returns to that page.
- Log out from the profile menu in the top bar → `/login?out=1`. Logging out in one tab logs out the other tabs too.
- The session is a demo record in `localStorage` (`ucil-ustaad-admin-session`). With a backend, replace `src/lib/auth.ts` with a server session (httpOnly cookie + `middleware.ts`).
- The logged-in admin's name is written to ledger entries and withdrawal audit trails.

## Pages

| Sidebar item | Route | Internal tabs / sections |
|---|---|---|
| Dashboard | `/dashboard` | 6 KPIs · pending withdrawals · recent QR scans · flagged scans · active campaigns · recent activity |
| Electricians | `/electricians` | All Electricians · CNIC Verification (prize winners only) · Locked Accounts (unlock) · Deletion Requests |
| Coil Verification & QR | `/coil-verification` | Coil Authenticity (Asal ki Pehchan Krn checks + suspected fake reports) · Serial Registry · Reward Scans · QR & Scratch Batches · Flagged / Review |
| Wallet & Withdrawals | `/wallet` | Withdrawal Requests (Bank Account payouts) · Wallet Ledger (with Completed / Pending / Failed) · Manual Adjustments |
| Rewards & Ranking | `/rewards` | Leaderboard (hide / show) · Rank Levels (6 tiers, EN/UR) · Badges (8, live holders) · XP Sources · XP History |
| Missions | `/missions` | Status filters; mission page with participants and claims (electricians claim in the app) and mission setup |
| Campaigns | `/campaigns` | Status filters (History = completed), app-home toggle; campaign page tabs Overview · App Content (EN/UR) · Prize Tiers · Winners |
| Products | `/products` | Product Catalog (coil + per-meter rates, bulk rate update) · Categories (show / hide in app) · QR Batch Linking (read-only) |
| Dealers / Stores | `/dealers` | Single list with add / edit, hours, Authorized badge and listed toggle |
| Referrals | `/referrals` | Overview · Referral Records (credit / reject / revoke) · Referral Rules |
| Notifications | `/notifications` | Notification History · Create Notification (Payment and Redemption only) |
| Support & Content | `/support` | Helpline · English FAQs · Urdu FAQs · Terms & Conditions · Privacy Policy |
| Settings | `/settings` | QR & Scan Rules · Withdrawal Rules (incl. bank list) · Cable Calculator Discount · Account Security · Language |

Tabs are deep-linkable with `?tab=<slug>`.

## Record detail pages

Record-heavy modules open a dedicated full page instead of a side drawer. There are no right-side drawers in the portal.

| Record | Route | Page contents |
|---|---|---|
| Electrician profile | `/electricians/[id]` | Header (back link, avatar, status, Edit Profile, actions menu: verify / activate / deactivate / wallet adjustment / block), facts strip, tabs Overview · Wallet · Scan History · XP History |
| Electrician edit | `/electricians/[id]/edit` | Sectioned form (Personal details, Location, Professional & app) with Save Changes / Cancel |
| Withdrawal | `/wallet/withdrawals/[id]` | Workflow actions (approve, processing, paid; hold / release / reject in menu), payout details, audit trail, electrician and recent wallet activity |
| Mission | `/missions/[id]` | Tabs Participants (progress, claims) · Mission Setup |
| Campaign | `/campaigns/[id]` | Tabs Overview · App Content · Prize Tiers · Winners |
| QR batch | `/coil-verification/batches/[id]` | Inventory facts, download codes, pause / activate, tabs Redemptions · Flagged Codes |
| Product | `/products/[id]` | Tabs Specifications · QR Batches · Reward Scans |

Modals are kept for lightweight work only: confirmations, quick creation (add electrician / mission / campaign / product / batch), short edit forms for missions, campaigns, products and batches, and viewing a single reward scan or coil check (`?open=<id>` on Coil Verification & QR).

Older `?open=<id>` links on the Electricians, Wallet, Missions, Campaigns and Products list pages redirect to the matching detail page, so existing bookmarks, global search and dashboard links keep working.

## Key decisions

- **QR / scratch batches are created only in Coil Verification & QR.** Products → QR Batch Linking is a read-only view that links back.
- **Coil authenticity checks are kept separate from reward scans.** Authenticity checks never credit rewards.
- **Withdrawal workflow (manual bank payout, same as the app):** the app reserves the amount as a Pending ledger debit when the electrician requests it. Pending review → Approved → Processing → Paid (reference required) completes that entry; Rejected marks it Failed, which returns the money. On Hold is admin-only (the app keeps showing Pending Review). Approve, processing, paid and rejected each send a Payment notification.
- **Wallet balance rule (same as the app):** available = Completed entries + Pending debits; pending = Pending credits (e.g. codes under review); lifetime = Completed credits. Ledger types: QR reward, Scratch reward, Mission bonus, Referral bonus, Campaign bonus, Withdrawal, plus admin-only Manual credit / debit.
- **Code formats:** QR `UCIL-2026-XXXX-XXXX`, scratch `SCR-XXXX-XXXXXX`. Scan outcomes: Credited, Pending review, Duplicate, Invalid, Damaged, Ineligible, Suspicious, Rate limited.
- **Missions are claimed by the electrician in the app**; the portal shows progress and claims, it does not credit them.
- **Referrals:** PKR 150 + 80 XP to the referrer after the friend's first verified scan; no joining bonus. Admin can credit a missed referral, reject, or revoke (reverses the bonus).
- **Notifications respect the electrician's app preferences** (Payment Updates / Redemption Updates); muted alerts are logged as "Not sent".
- **CNIC is not collected at signup.** It is recorded for campaign prize winners and must be Verified before a physical prize is delivered.
- **Discount cap:** off by default (calculator allows 0–100%, as in the app); when on, the default % or the electrician's own limit applies.
- **Armoured** category exists but is hidden in the app until it has products.
- **Every wallet movement is a ledger entry**: scan, mission, campaign and referral rewards, withdrawals, reversals and manual credits / debits (reason required).
- Campaign banners are managed inside each campaign rather than as a separate module.
- **Sample specs:** product current rating, standard and applications in the seed are placeholders; rates come from the app.
- **Images:** products (`image`, square, max 800px) and campaigns (`image`, 2:1 banner, max 1200px) can upload, change and remove an image in the add and edit forms, on the product detail page, and in the campaign Banner tab. Images are resized in the browser to WebP data URLs for demo storage; with a backend, upload to storage and keep only the URL (`src/components/image-field.tsx`). A warning appears if browser storage is full.
- **XP always moves the total:** every XP credit (scan approval, mission, referral, manual adjustment) goes through `postXp`, which updates the electrician's XP and rank. Editing rank levels recalculates all ranks.
- **Automatic electrician notifications** (Payment / Redemption only): withdrawal paid or rejected, scan approved or rejected, mission and referral rewards, joining bonus, prize won and prize credited.

## Removed from scope

AI Ustaad, Cable Measure, offline mode, e-commerce / cart / checkout, cash collection, payment gateway integration, live dealer inventory, dealer maps, sales reconciliation, invoice import, tax reporting, and decorative analytics charts. Old URLs (`/qr-scans`, `/ranking`, `/ai-ustaad`, `/cable-measure`, `/stores`) redirect via `next.config.mjs`.

## Code layout

```
src/app/(admin)/<route>/page.tsx   one route per sidebar item
src/app/(admin)/<route>/[id]/page.tsx  dynamic record detail routes
src/modules/<route>.tsx            list page implementation (tabs, filters, modals)
src/modules/*-detail.tsx, electrician-profile.tsx  record detail / edit pages
src/components/shell.tsx           sidebar, topbar, global search, pending-actions bell
src/components/ui.tsx              shared UI kit (PageHead, Metric, Status, Table, Tabs, Drawer, Modal, ConfirmDialog, fields, pagination, toasts)
src/components/record-form.tsx     generic add / edit modal for simple records (incl. image fields)
src/components/image-field.tsx     image upload / change / remove with in-browser resize
src/lib/auth.ts                    demo admin session (login, logout)
src/app/login/                     login page
src/components/portal-provider.tsx demo data store (CRUD, ledger and XP posting, notifications, activity log)
src/data/seed.ts                   seed data
src/lib/nav.ts                     the 13 sidebar items
```

The pre-simplification source is archived in `_backup_before_simplification_2026-11-30.tar.gz`.
