# Architecture — GharKaHisab

## Overview

GharKaHisab is structured as a Next.js App Router application prepared for Supabase Auth and PostgreSQL in upcoming milestones.

## Folder Structure

```text
app/
  (app)/                 # Application shell route group
    dashboard/           # Home overview (/dashboard)
    received/            # Money Received (/received)
    expenses/            # Expenses (/expenses)
    confirmations/       # Confirmations (/confirmations)
    transactions/        # Transactions (/transactions)
    reports/             # Reports (/reports)
    family/              # Family (/family)
    settings/            # Settings (/settings)
    layout.tsx           # AppShell wrapper (DesktopSidebar + MobileBottomNav)
    loading.tsx          # Route transition loading skeleton
  login/                 # Sign In UI placeholder (/login)
  globals.css            # Design system tokens
  layout.tsx             # Root HTML layout & fonts
  page.tsx               # Redirects / to /dashboard

components/
  dashboard/             # FoundationOverview, MilestoneSectionPage
  layout/                # AppShell, DesktopSidebar, MobileBottomNav, PageHeader, BrandLogo, NavIcon
  ui/                    # shadcn/ui primitives + EmptyState, LoadingState, StatusBadge

lib/
  supabase/              # Browser (client.ts) and Server (server.ts) Supabase helpers
  utils/                 # Currency formatting helper (integer paise -> en-IN INR)
  validations/           # Shared Zod validation primitives
  navigation.ts          # Central navigation configuration
  utils.ts               # Tailwind class merging helper

types/
  index.ts               # Shared TypeScript types

docs/                    # Project documentation
```
