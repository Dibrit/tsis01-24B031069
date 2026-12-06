# AGENTS.md

## Project Overview
- **Stack:** React 18, TypeScript, Vite, Tailwind CSS, `lucide-react`, and `@supabase/supabase-js`.
- **Backend / Data Layer:** PostgreSQL / Supabase with tables `public.reports` and `public.shelters`, storage bucket `report-photos`, `pg_trgm` search indexing, and `pg_cron` daily cleanup (`delete_expired_reports()` for 90-day expiration).
- **Access Model:** Public no-auth flow using `anon` / `authenticated` roles with Row Level Security (RLS) enabled on `reports`, `shelters`, and `storage.objects`.

## Rules for Code & Schema Changes
- **Type Safety & Lint:** Always run `npm run typecheck` and `npm run lint` after modifying TypeScript/React code, and verify `npm run build` succeeds.
- **Database & Migrations:** Any changes to `reports`, `shelters`, RLS policies, `delete_expired_reports()`, `pg_cron` jobs, or the `report-photos` bucket must be added as new SQL migration files rather than mutating old migrations in place.
- **Idempotency:** Keep seed inserts and `cron.schedule` setup safe to re-run without duplicating rows or jobs.
- **Privacy & Security:** Never hardcode credentials or service keys in frontend code or commit `.env` secrets. Avoid exposing unnecessary personal details in examples or seed data.

## Workflow & Verification
- Make scoped changes on feature/iteration branches and review `git status` and `git diff` before committing.
- Verify UI flows (creating/viewing requests, filtering/search, shelter suggestions, and photo upload constraints up to 8 MB) against the expected database/storage behavior.
