# Statement of Work (SOW) — UCIL Ustaad Admin Portal

**Client / Brand:** Universal Cables Industries Limited (UCIL)  
**Project Name:** UCIL Ustaad Admin Portal (`ucil-ustaad-admin`)  
**Target Application:** UCIL Ustaad Electrician Mobile App (English LTR & Urdu RTL)  
**Technology Stack:** Next.js 15.1+, React 19, TypeScript 5.7, Tailwind CSS  
**Scope Version:** v3.1 (Aligned App Audit + Dashboard Filters & CSV + Two-Status QR Scans)  
**Date:** December 01, 2026  

---

## 1. Executive Summary & Objectives

This Statement of Work (SOW) defines the functional scope, modules, business rules, technical architecture, out-of-scope exclusions, and deliverables for the **UCIL Ustaad Admin Portal**. The portal serves as the centralized web operations panel for managing the UCIL Ustaad electrician loyalty and coil-authenticity mobile application.

The application is built on a single-level 13-module sidebar architecture where each sidebar item opens one primary page, supported by deep-linkable internal tabs (`?tab=<slug>`), 7 dedicated full-page record detail routes, lightweight creation/confirmation modals, and client-side CSV exports.

---

## 2. System Architecture & Cross-Cutting Features

- **Admin Authentication (`/login`):** Session-guarded admin layout redirecting unauthenticated visits to `/login?next=<route>`, supporting cross-tab logout synchronization and logged-in admin attribution across wallet ledger and withdrawal audit trails.
- **Global Navigation & Search Shell:** Collapsible desktop sidebar, mobile navigation drawer, live queue badge counts (Electricians, Coil Verification, Wallet), pending-actions notification bell, and keyboard-accessible global search (`⌘K` / `Ctrl+K`) across electricians, withdrawals, products, reward scans, coil checks, missions, batches, dealers, and campaigns.
- **Full-Page Record Details:** Dedicated detail routes replace side drawers for multi-tab inspection and multi-step approval workflows.
- **Client-Side Persistence & Media Processing:** Seeded demo store persisted in browser `localStorage` (`ucil-ustaad-admin-v3`) with automatic data normalization, Reset Demo Data in Settings, and in-browser WebP resizing for product images (square, max 800px) and campaign banners (2:1, max 1200px).

---

## 3. Functional Scope (13 Sidebar Modules)

| # | Module & Route | Internal Tabs / Views | Functional Scope |
|---|---|---|---|
| 1 | **Dashboard** (`/dashboard`) | Unified Operational View | 6 dynamic KPIs; Date range filters (`All time`, `Today`, `Last 7 Days`, `Last 30 Days`, `This Month`, `Custom`), Withdrawal status filter, QR scan filter (`Valid` / `Invalid` only), Search, and Reset Filters; Client-side **Export CSV** for filtered operational records; Queues for Pending Withdrawals, Recent QR Scans (`Total Scans`, `Valid Scans`, `Invalid Scans`), Coil Reports, Active Campaigns, and Recent Activity. |
| 2 | **Electricians** (`/electricians`) | All Electricians · CNIC Verification · Locked Accounts · Deletion Requests | Searchable directory with city/rank/status/specialization filters, Add Electrician modal, and CSV export; CNIC review for prize winners; one-click account unlock; deletion request review. Detail route `/electricians/[id]` (`Overview`, `Wallet`, `Scan History`, `XP & Badges`) and edit route `/electricians/[id]/edit`. |
| 3 | **Coil Verification & QR** (`/coil-verification`) | Coil Authenticity · Serial Registry · Reward Scans · QR & Scratch Batches | **Coil Authenticity** (*Asal ki Pehchan Krn*): independent Genuine / Unrecognized checks and suspected fake reports (`Open` / `Investigating` / `Resolved`); **Serial Registry**: Genuine / Counterfeit serial management; **Reward Scans**: `Total Scans`, `Valid Scans`, `Invalid Scans` analytics, `Valid` / `Invalid` status filter, scan detail modal, and CSV export; **QR & Scratch Batches**: create/edit/pause/activate batches and download sample codes CSV. Batch detail route `/coil-verification/batches/[id]` (`Redemptions`, `Invalid Codes`). |
| 4 | **Wallet & Withdrawals** (`/wallet`) | Withdrawal Requests · Wallet Ledger · Manual Adjustments | Manual bank payout desk (Pakistani banks, JazzCash, Easypaisa); searchable PKR ledger with type/status filters and CSV export; manual credit/debit adjustments with available-balance checks and mandatory reason. Detail route `/wallet/withdrawals/[id]` (`Approve`, `Hold`, `Release`, `Mark Processing`, `Mark Paid` with reference, `Reject`). |
| 5 | **Rewards & Ranking** (`/rewards`) | Leaderboard · Rank Levels · Badges · XP Sources · XP History | National & city leaderboard with visibility toggles; 6 bilingual EN/UR rank tiers with automatic rank recalculation; 8 bilingual achievement badges with live holder counts and toggles; XP sources overview; searchable XP history with manual XP adjustment and CSV export. |
| 6 | **Missions** (`/missions`) | Status Chips (`All`, `Active`, `Draft`, `Paused`, `Expired`) | Create and edit bilingual EN/UR missions tracking verified scans, QR scans, scratch codes, streaks, saved calculator estimates, or credited referrals. Detail route `/missions/[id]` (`Participants`, `Mission Setup`). |
| 7 | **Campaigns** (`/campaigns`) | Status Chips (`All`, `Active`, `Scheduled`, `Draft`, `History`) | Lucky Draw, Reward Multiplier, and Leaderboard Draw promotions, featured Lucky Draw summary card, `Show on app home` toggle, and 2:1 banner uploads. Detail route `/campaigns/[id]` (`Overview`, `App Content` with EN/UR preview, `Prize Tiers`, `Winners`). |
| 8 | **Products** (`/products`) | Product Catalog · Categories · QR Batch Linking | Manage UCIL cable SKUs, coil/per-meter rates (feeding the Cable Calculator), reward eligibility, and square product images; bulk percentage rate updater; category app-visibility toggles (including hidden `Armoured` category); read-only batch linking summary. Detail route `/products/[id]` (`Specifications`, `QR Batches`, `Reward Scans`). |
| 9 | **Dealers / Stores** (`/dealers`) | Single Directory View | Authorized UCIL dealer list with city/status filters, add/edit modal, opening hours, `Authorized` badge toggle, and `Listed in app` toggle. |
| 10 | **Referrals** (`/referrals`) | Overview · Referral Records · Referral Rules | Referral KPIs and top referrers; manual credit (once friend completes first verified scan), reject, or revoke (reverses PKR & XP); configurable referral bonus rules (`PKR 150 + 80 XP`, qualifying scans, monthly cap). |
| 11 | **Notifications** (`/notifications`) | Notification History · Create Notification | In-app history for `Payment` and `Redemption` alerts; bilingual EN/UR composer with audience targeting (`All`, `City`, `Rank`, `Specific electrician`), mobile preview, and mute-preference checks. |
| 12 | **Support & Content** (`/support`) | Helpline · English FAQs · Urdu FAQs · Terms & Conditions · Privacy Policy | Helpline number and hours; reorderable bilingual FAQs with publish toggles; versioned Terms & Conditions and Privacy Policy editor. |
| 13 | **Settings** (`/settings`) | Anchored Sections + Reset | QR & Scan Rules, Withdrawal Rules (limits, fee, SLA, supported banks), Cable Calculator Discount cap, Account Security (lockout attempts/duration, OTP cooldown), Language settings, and Reset Demo Data. |

---

## 4. Core Business Logic & Data Rules

1. **QR & Scratch Scan Two-Status System:** Reward scans use only **`Valid`** (credits PKR cash & XP) and **`Invalid`** (no reward credited). All legacy statuses (`Credited`, `Pending review`, `Suspicious`, `Duplicate`, `Damaged`, `Ineligible`, `Rate limited`) are removed and automatically normalized on `localStorage` load.
2. **Independent Coil Authenticity Verification:** *Asal ki Pehchan Krn* operates independently with `Genuine` / `Unrecognized` checks and suspected fake coil report workflows (`Open`, `Investigating`, `Resolved`), never crediting cash or XP.
3. **Code Formats:** QR codes follow `UCIL-2026-XXXX-XXXX`; scratch codes follow `SCR-XXXX-XXXXXX`.
4. **Wallet Balance Rule:** `Available = Completed ledger entries + Pending debits (reserved on withdrawal request)`, `Pending = Pending credits`, `Lifetime = Completed credits`.
5. **Withdrawal Lifecycle:** `Pending review` / `On Hold` (admin-only) → `Approved` → `Processing` → `Paid` (payout reference required) or `Rejected` (marks ledger entry `Failed` and returns reserved funds).
6. **CNIC Collection Policy:** CNIC is not collected at signup; it is requested and verified only for campaign prize winners prior to physical prize delivery.
7. **Notifications Policy:** Restricted to `Payment` and `Redemption` categories and automatically respects per-electrician app mute preferences.

---

## 5. Out-of-Scope & Excluded Items

The following items are explicitly excluded from this portal scope (legacy URLs redirect via `next.config.mjs`):
- AI Ustaad knowledge base/chat and Cable Measure camera tool management
- E-commerce shopping cart, checkout, cash collection, and automated payment gateway integrations
- Live dealer inventory management, store maps, and geolocation pins
- Sales reconciliation, CSV/ERP invoice imports, tax reporting, offline mode, and decorative analytics charts
- Live backend APIs, database storage, server cookie auth, and push notification services (isolated for Phase 2 integration in `src/lib/auth.ts`, `src/components/portal-provider.tsx`, and `src/components/image-field.tsx`)

---

## 6. Deliverables & Acceptance Criteria

- **Next.js Admin Portal Codebase:** Zero TypeScript errors (`tsc --noEmit`) and clean production build (`npm run build`) across all 18 application routes.
- **Dashboard Filtering & Export:** Verified dynamic date/status/search filtering, Reset Filters action, and RFC-4180 UTF-8 client-side CSV export with toast confirmation.
- **Two-Status QR Scan Standardization:** Consistent `Valid` / `Invalid` statuses across Dashboard, Coil Verification & QR, Batch Details, Product Details, Electrician Profiles, seed data, and `localStorage` hydration.
- **Documentation:** Architecture guide (`docs/PORTAL_STRUCTURE.md`), Markdown SOW (`docs/UCIL_Ustaad_Admin_Portal_SOW.md`), and PDF SOW (`docs/UCIL_Ustaad_Admin_Portal_SOW.pdf`).

**Demo Access:** URL `http://localhost:3000` · Login `/login` · Email `admin@ucil.demo` · Password `Ustaad@123`
