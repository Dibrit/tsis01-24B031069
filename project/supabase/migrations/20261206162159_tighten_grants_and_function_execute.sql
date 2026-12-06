/*
# Tighten function execute rights and table grants

1. Security changes
- `delete_expired_reports()` is a SECURITY DEFINER function that deletes
  rows, and it was executable by anon and authenticated. Anyone could
  call it via the Data API and wipe the whole reports table (not just
  expired rows). Revoke EXECUTE from anon and authenticated; the daily
  pg_cron job runs as the schedule owner (postgres) and needs no grant.
- The `anon` and `authenticated` roles had table-wide UPDATE/DELETE
  grants on `reports` and INSERT/UPDATE/DELETE grants on `shelters`
  (platform defaults). RLS policies already deny those verbs, but the
  grants are now narrowed to match the policies exactly, so the API
  layer and the policy layer agree:
  - `reports`: SELECT, INSERT for anon + authenticated.
  - `shelters`: SELECT for anon + authenticated.

2. No data or schema changes; RLS policies unchanged.
*/

REVOKE EXECUTE ON FUNCTION public.delete_expired_reports() FROM anon, authenticated;

REVOKE UPDATE, DELETE ON public.reports FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.shelters FROM anon, authenticated;