# Technical Decisions — GharKaHisab

## 1. Next.js 16 `proxy.ts` + Server-Side Membership Guard

- **Decision:** Perform session refresh (`supabase.auth.getClaims()`) and optimistic route redirects in `proxy.ts`, and enforce verified email + household membership in `app/(app)/layout.tsx` and `app/onboarding/page.tsx`.
- **Rationale:** Matches Next.js 16 `proxy.ts` best practices while ensuring every protected page is guarded on the server.

## 2. Non-Recursive RLS via `private` Schema Helpers

- **Decision:** Isolate `is_household_member`, `is_household_admin`, and `shares_household_with` in an unexposed `private` schema (`REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated`) with `SET search_path = ''`.
- **Rationale:** Avoids PostgreSQL infinite recursion when RLS policies on `household_members` or `profiles` check household membership.

## 3. Hashed Single-Use Invitations + Atomic RPC Acceptance

- **Decision:** Store only SHA-256 digests (`token_hash`) in `household_invitations`, exclude `token_hash` from `authenticated` `SELECT` column grants, and process acceptance in `public.accept_household_invitation` with `FOR UPDATE` row locking.
- **Rationale:** Prevents token exposure, blocks race-condition reuse, and enforces recipient email matching, expiry, and revocation atomically in PostgreSQL.

## 4. Hybrid Invitation Delivery (Supabase Admin Email + Copyable Link)

- **Decision:** When `SUPABASE_SERVICE_ROLE_KEY` is configured on the server, dispatch an email invite via `auth.admin.inviteUserByEmail` and always return the secure `/invite/accept?token=...` link with an honest delivery status message.
- **Rationale:** Supports real SMTP email delivery in production while remaining transparent and testable when SMTP is not yet configured.
