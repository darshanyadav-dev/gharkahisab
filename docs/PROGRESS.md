# Project Progress — GharKaHisab

## Milestone 1: Project Foundation — Completed

- [x] Initialized Next.js App Router (`16.5.3`) with TypeScript strict mode, Tailwind CSS v4, `shadcn/ui`, and `lucide-react`.
- [x] Built responsive `AppShell`, `DesktopSidebar`, `MobileBottomNav`, and initial routes.

## Milestone 2: Authentication & Family Setup — Implemented (Pending Live Supabase E2E Verification)

- [x] Created SQL migrations (`supabase/migrations/202612190001_...sql`, `202612190002_...sql`) for `profiles`, `households`, `household_members`, `household_invitations`, signup trigger, column-scoped privileges, non-recursive RLS, and atomic `SECURITY DEFINER` RPCs.
- [x] Configured `@supabase/ssr` browser/server clients, server-only `admin.ts`, and Next.js 16 `proxy.ts` session refresh using `getClaims()`.
- [x] Implemented registration, email verification enforcement, login, logout, and password recovery (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback`).
- [x] Implemented approved onboarding flow (`/onboarding`): Son creates household and becomes `owner` (`family_role = 'son'`).
- [x] Implemented secure parent invitation flow (`/family` + `/invite/accept`): SHA-256 hashed tokens, optional Supabase Admin email delivery when `SUPABASE_SERVICE_ROLE_KEY` + SMTP are configured, copyable link fallback, revocation, and atomic acceptance with recipient email verification.
- [x] Wired `/family` and `/settings` to real Supabase queries and Server Actions.
- [x] Added unit tests (`npm test`) and pgTAP RLS tests (`supabase/tests/01_rls_and_invitations.sql`).
- [ ] Run live end-to-end integration tests against a configured Supabase project with `.env.local` and SMTP.

## Pending Milestones

- [ ] **Milestone 3:** Dashboard & Household Balances.
- [ ] **Milestone 4:** Two-Person Handover Verification.
- [ ] **Milestone 5:** Expense Management & Receipts.
- [ ] **Milestone 6:** Accounting Ledger & Reports.
- [ ] **Milestone 7:** Security & Comprehensive Testing.
- [ ] **Milestone 8:** Production Deployment.
