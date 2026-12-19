# Technical Decisions — GharKaHisab

## 1. App Router `(app)` Route Group

- **Decision:** Group the 8 main application pages under `app/(app)/` with a shared `AppShell` layout while keeping `/login` standalone.
- **Rationale:** Keeps URLs clean (`/dashboard`, `/expenses`, etc.) while giving `/login` a focused layout without navigation chrome.

## 2. Mobile Bottom Navigation with Accessible `More` Menu

- **Decision:** Show the 4 primary daily sections (`Home`, `Received`, `Expenses`, `Confirm`) directly in the mobile bottom bar and place the remaining sections (`Transactions`, `Reports`, `Family`, `Settings`) plus `Sign In Screen` in a `More` drawer.
- **Rationale:** Preserves large, parent-friendly tap targets on mobile screens without crowding 8 items into a single bottom bar.

## 3. Warm Household Notebook Palette

- **Decision:** Deep forest green (`#1b4d3e`) primary on warm off-white (`#faf8f5`) with clean white cards and soft sage green (`#eef5f0`) secondary surfaces.
- **Rationale:** Feels welcoming, trustworthy, and familiar for non-technical family members rather than a cold banking terminal.

## 4. Supabase SSR Preparation Without Premature Auth or Tables

- **Decision:** Provide `lib/supabase/client.ts`, `lib/supabase/server.ts`, and `.env.example` using `@supabase/ssr` without creating auth flows or database tables in Milestone 1.
- **Rationale:** Establishes clean boundaries for Milestone 1 while preparing the exact client/server patterns needed for Milestone 2.
