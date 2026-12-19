# GharKaHisab

GharKaHisab is a shared household finance management application designed for three family members (**Father**, **Mother**, and **Son**) to keep transparent records of money received, cash and digital transfers, handover confirmations, household expenses, balances, and financial reports.

## Current Status

**Milestone 1: Project Foundation** is complete.
- Next.js App Router with TypeScript strict mode, Tailwind CSS v4, and `shadcn/ui`.
- Household finance notebook design system (deep forest green, warm off-white, clean white cards, soft sage green).
- Responsive application shell with desktop sidebar and mobile bottom navigation (including an accessible `More` drawer).
- All 9 initial placeholder routes (`/login`, `/dashboard`, `/received`, `/expenses`, `/confirmations`, `/transactions`, `/reports`, `/family`, `/settings`).
- Supabase client utilities (`lib/supabase/client.ts`, `lib/supabase/server.ts`) and `.env.example` prepared for future milestones.

No authentication, database tables, or financial calculations are active yet.

## Tech Stack

- **Framework:** Next.js 16.5.3 (App Router)
- **Language:** TypeScript (strict mode)
- **UI:** React 19, Tailwind CSS v4, shadcn/ui, Lucide React
- **Future Backend:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Validation:** Zod

## Local Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Environment variables (optional for Milestone 1 UI):**

   Copy `.env.example` to `.env.local` when preparing for future Supabase milestones. Never commit `.env.local`.

3. **Start the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser (redirects to `/dashboard`).

## Available Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create an optimized production build
- `npm run start` — Serve the production build locally
- `npm run lint` — Run ESLint checks
- `npx tsc --noEmit` — Run TypeScript type checks

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Milestone Progress](docs/PROGRESS.md)
- [Technical Decisions](docs/DECISIONS.md)
- [Testing Guide](docs/TESTING.md)
