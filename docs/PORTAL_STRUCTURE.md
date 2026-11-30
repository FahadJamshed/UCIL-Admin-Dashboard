# UCIL Ustaad Admin Portal — Structure

The portal is a simple operations panel for the UCIL Ustaad mobile app. Every sidebar item opens **one** page; related features sit in internal tabs, filters, drawers and modals on that page. There are no nested sidebar items.

Data is frontend-only demo data persisted in the browser (`localStorage`, key `ucil-ustaad-admin-v2`). Settings → *Reset demo data* restores the seed.

## Pages

| Sidebar item | Route | Internal tabs / sections |
|---|---|---|
| Dashboard | `/dashboard` | 6 KPIs · pending withdrawals · recent QR scans · flagged scans · active campaigns · recent activity |
| Electricians | `/electricians` | All Electricians · Pending Verification · Deletion Requests. Profile drawer: Profile, Wallet, Scan history, XP history; activate / deactivate / block |
| Coil Verification & QR | `/coil-verification` | Coil Authenticity · Reward Scans · QR & Scratch Batches · Flagged / Review |
| Wallet & Withdrawals | `/wallet` | Withdrawal Requests · Wallet Ledger · Manual Adjustments |
| Rewards & Ranking | `/rewards` | Leaderboard · Rank Levels · XP Rules · Badges · XP History |
| Missions | `/missions` | Status filters; mission drawer with participants, progress and reward crediting |
| Campaigns | `/campaigns` | Status filters (History = completed); drawer tabs Overview · Prize tiers · Winners · Banner. Ride to Win highlighted at top |
| Products | `/products` | Product Catalog · Categories · QR Batch Linking (read-only) |
| Dealers / Stores | `/dealers` | Single list with add / edit and active toggle |
| Referrals | `/referrals` | Overview · Referral Records · Referral Rules |
| Notifications | `/notifications` | Notification History · Create Notification (Payment and Redemption only) |
| Support & Content | `/support` | Helpline · English FAQs · Urdu FAQs · Terms & Conditions · Privacy Policy |
| Settings | `/settings` | General · Rewards · QR & Scan Rules · Withdrawal Rules · Language |

Tabs are deep-linkable with `?tab=<slug>`.

## Record detail pages

Record-heavy modules open a dedicated full page instead of a side drawer. There are no right-side drawers in the portal.

| Record | Route | Page contents |
|---|---|---|
| Electrician profile | `/electricians/[id]` | Header (back link, avatar, status, Edit Profile, actions menu: verify / activate / deactivate / wallet adjustment / block), facts strip, tabs Overview · Wallet · Scan History · XP History |
| Electrician edit | `/electricians/[id]/edit` | Sectioned form (Personal details, Location, Professional & app) with Save Changes / Cancel |
| Withdrawal | `/wallet/withdrawals/[id]` | Workflow actions (approve, processing, paid; hold / release / reject in menu), payout details, audit trail, electrician and recent wallet activity |
| Mission | `/missions/[id]` | Tabs Participants (progress, reward crediting) · Reward Configuration |
| Campaign | `/campaigns/[id]` | Tabs Overview · Prize Tiers · Winners · Banner |
| QR batch | `/coil-verification/batches/[id]` | Inventory facts, download codes, pause / activate, tabs Redemptions · Flagged Codes |
| Product | `/products/[id]` | Tabs Specifications · QR Batches · Reward Scans |

Modals are kept for lightweight work only: confirmations, quick creation (add electrician / mission / campaign / product / batch), short edit forms for missions, campaigns, products and batches, and viewing a single reward scan or coil check (`?open=<id>` on Coil Verification & QR).

Older `?open=<id>` links on the Electricians, Wallet, Missions, Campaigns and Products list pages redirect to the matching detail page, so existing bookmarks, global search and dashboard links keep working.

## Key decisions

- **QR / scratch batches are created only in Coil Verification & QR.** Products → QR Batch Linking is a read-only view that links back.
- **Coil authenticity checks are kept separate from reward scans.** Authenticity checks never credit rewards.
- **Withdrawal workflow (manual payout):** Pending → Approve (wallet debited) → Processing → Paid (payout reference required). Hold / Release and Reject are available until paid; rejecting after approval posts a reversal. Paid and rejected requests automatically log a Payment notification.
- **Every wallet movement is a ledger entry**: scan, mission, campaign and referral rewards, withdrawals, reversals and manual credits / debits (reason required).
- Campaign banners are managed inside each campaign rather than as a separate module.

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
src/components/record-form.tsx     generic add / edit modal for simple records
src/components/portal-provider.tsx demo data store (CRUD, ledger posting, activity log)
src/data/seed.ts                   seed data
src/lib/nav.ts                     the 13 sidebar items
```

The pre-simplification source is archived in `_backup_before_simplification_2026-11-30.tar.gz`.
