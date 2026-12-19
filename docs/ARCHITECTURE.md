# Architecture — GharKaHisab

## Overview

GharKaHisab is structured as a Next.js 16 App Router application backed by Supabase (PostgreSQL and Auth).

## Folder Structure

```text
app/
  (app)/                 # Protected application shell route group
    dashboard/           # Home overview (/dashboard)
    received/            # Money Received (/received — Milestone 4)
    expenses/            # Expenses (/expenses — Milestone 5)
    confirmations/       # Confirmations (/confirmations — Milestone 4)
    transactions/        # Transactions (/transactions — Milestone 5)
    reports/             # Reports (/reports — Milestone 6)
    family/              # Household members & parent invitations (/family)
    settings/            # Profile, password reset, sign out (/settings)
    layout.tsx           # Server-side auth, email verification & membership guard
    loading.tsx          # Route transition loading skeleton
  auth/
    callback/route.ts    # PKCE code exchange handler
  invite/
    accept/page.tsx      # Invitation validation & acceptance
  login/                 # Sign In (/login)
  signup/                # Create Account (/signup)
  forgot-password/       # Request password reset (/forgot-password)
  reset-password/        # Complete password reset (/reset-password)
  onboarding/            # Household setup wizard (/onboarding)
  globals.css            # Design system tokens
  layout.tsx             # Root HTML layout & fonts
  page.tsx               # Redirects / to /dashboard

components/
  auth/                  # AuthCardShell, LoginForm, SignupForm, ForgotPasswordForm, ResetPasswordForm
  onboarding/            # OnboardingWizard
  family/                # FamilyManagementView, AcceptInvitationCard
  settings/              # SettingsView
  dashboard/             # FoundationOverview, MilestoneSectionPage
  layout/                # AppShell, DesktopSidebar, MobileBottomNav, PageHeader, BrandLogo, NavIcon
  ui/                    # shadcn/ui primitives + EmptyState, LoadingState, StatusBadge

lib/
  auth/                  # getAuthenticatedUser, getCurrentProfile, auth Server Actions
  households/            # getCurrentMembership, getCurrentHousehold, getHouseholdMembers, createHousehold
  invitations/           # token generation/SHA-256 hashing, createInvitation, acceptInvitation, revokeInvitation
  supabase/              # config.ts, client.ts, server.ts, admin.ts (server-only), proxy.ts
  utils/                 # currency.ts, redirect.ts
  validations/           # auth.ts, household.ts, common.ts
  __tests__/             # Unit tests

supabase/
  migrations/            # Version-controlled SQL schema, RLS policies, and atomic RPCs
  tests/                 # pgTAP RLS and invitation test suite

proxy.ts                 # Next.js 16 request proxy for Supabase session refresh & route redirects
```

## Database & RLS Summary

- **`profiles`**: `id` (PK -> `auth.users`), `full_name`, `email`, `created_at`, `updated_at`. Auto-populated on signup via `private.handle_new_user()`.
- **`households`**: `id`, `name`, `created_by`, `created_at`, `updated_at`.
- **`household_members`**: `id`, `household_id`, `user_id`, `family_role` (`father` | `mother` | `son`), `household_role` (`owner` | `admin` | `member`), `joined_at`, `created_at`. Unique `(household_id, user_id)` and `(household_id, family_role)`.
- **`household_invitations`**: `id`, `household_id`, `invited_email`, `family_role`, `token_hash` (SHA-256, never selectable by `authenticated`), `invited_by`, `status` (`pending` | `accepted` | `expired` | `revoked`), `expires_at`, `accepted_by`, `accepted_at`, `created_at`.
- **Non-recursive RLS**: `private.is_household_member`, `private.is_household_admin`, and `private.shares_household_with` are `SECURITY DEFINER` helpers in an unexposed `private` schema with `SET search_path = ''`.
