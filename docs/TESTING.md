# Testing Guide — GharKaHisab

## Automated Unit Tests (Executed Locally)

```bash
npm test
```

Tests in `lib/__tests__/validations-and-tokens.test.ts` cover:
- Email normalization & validation
- Password length & confirmation matching
- Family role (`father`, `mother`, `son`) and parent-invitable role validation
- Household name validation
- Cryptographic invitation token generation, SHA-256 hashing, and token format validation
- Invitation expiry & effective status transitions (`pending`, `accepted`, `expired`, `revoked`)
- Open-redirect protection (`getSafeRedirectPath`)

## Static Analysis & Build Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Database & RLS Tests (`pgTAP`)

`supabase/tests/01_rls_and_invitations.sql` covers:
- Profile creation trigger on `auth.users`
- Son creating household and receiving `owner` role
- Son inviting Father and Mother
- Father & Mother accepting invitations and sharing the same household
- Rejection of token reuse, wrong email acceptance, unauthorized invitations, and self-promotion
- Isolation from unrelated authenticated users

Run with `supabase test db` when Docker and the Supabase CLI are available locally.

## Live Integration Checklist (Requires Configured Supabase Project)

With `.env.local` configured and migrations applied:
1. Son signs up, verifies email, signs in, and creates household on `/onboarding`.
2. Son invites Father and Mother on `/family`.
3. Father and Mother open their `/invite/accept?token=...` links, register/sign in with matching emails, and join the household.
4. Verify an unrelated user cannot read household data or accept a parent's invitation.
