# GharKaHisab

GharKaHisab is a shared household finance management application designed for three family members (**Father**, **Mother**, and **Son**) to keep transparent records of money received, cash and digital transfers, handover confirmations, household expenses, balances, and financial reports.

## Current Status

**Milestone 2: Authentication & Family Setup** is implemented.
- Email/password authentication with Supabase Auth (`@supabase/ssr` + Next.js 16 `proxy.ts`), email verification, and password recovery.
- Approved onboarding model: Son registers and creates the household (owner), then invites Father and Mother by email/role.
- Secure, single-use SHA-256 hashed invitations (`household_invitations`), optional Supabase Admin email delivery when `SUPABASE_SERVICE_ROLE_KEY` + SMTP are configured, and atomic invitation acceptance.
- Row Level Security (RLS) on `profiles`, `households`, `household_members`, and `household_invitations`.
- Financial transaction tables and handover workflows belong to Milestones 3–5.

## Tech Stack

- **Framework:** Next.js 16.5.3 (App Router + `proxy.ts`)
- **Language:** TypeScript (strict mode)
- **UI:** React 19, Tailwind CSS v4, shadcn/ui, Lucide React
- **Backend / Database / Auth:** Supabase PostgreSQL & Auth (`@supabase/supabase-js`, `@supabase/ssr`)
- **Validation & Forms:** Zod, React Hook Form

## Supabase & Local Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Create a Supabase project** at [supabase.com](https://supabase.com/dashboard):
   - Copy **Project URL** and **Anon Key** from **Project Settings -> API**.
   - In **Authentication -> URL Configuration**:
     - Set **Site URL** to `http://localhost:3000`
     - Add Redirect URLs:
       - `http://localhost:3000/auth/callback`
       - `http://localhost:3000/reset-password`
   - In **Authentication -> Providers -> Email**:
     - Keep **Confirm email** enabled (required so Son verifies email before household creation).
   - *(Optional for automatic invitation emails)* Configure **Custom SMTP** in **Project Settings -> Auth -> SMTP Settings** and set `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.

3. **Configure `.env.local`** (copy from `.env.example`, never commit `.env.local`):

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   ```

4. **Apply database migrations** in order (`supabase db push` or via Supabase SQL Editor):
   - `supabase/migrations/202612190001_init_profiles_households_members.sql`
   - `supabase/migrations/202612190002_rls_policies_and_rpc_functions.sql`

5. **Run the development server:**

   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create an optimized production build
- `npm run start` — Serve the production build locally
- `npm run lint` — Run ESLint checks
- `npm test` — Run automated unit tests (`node --test`)
- `npx tsc --noEmit` — Run TypeScript type checks

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Milestone Progress](docs/PROGRESS.md)
- [Technical Decisions](docs/DECISIONS.md)
- [Testing Guide](docs/TESTING.md)
