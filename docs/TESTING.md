# Testing Guide — GharKaHisab

## Milestone 1 Verification Commands

1. **TypeScript Check**
   ```bash
   npx tsc --noEmit
   ```

2. **ESLint Check**
   ```bash
   npm run lint
   ```

3. **Production Build**
   ```bash
   npm run build
   ```

4. **Local Development Server**
   ```bash
   npm run dev
   ```

## Route Checklist

Verify all prepared routes load cleanly:
- `/` (redirects to `/dashboard`)
- `/login`
- `/dashboard`
- `/received`
- `/expenses`
- `/confirmations`
- `/transactions`
- `/reports`
- `/family`
- `/settings`
