/*
# Create lost-found animals schema

1. New Tables
- `reports`: public animal reports (no auth).
  - `id` uuid primary key
  - `type` text ('lost' or 'found')
  - `description` text
  - `photo_url` text
  - `contact` text (phone, or phone/email)
  - `location` text (optional, where the animal went missing / was found)
  - `reporter_address` text (optional, submitter's address)
  - `lat`/`lng` double precision (optional coordinates of the sighting)
  - `created_at` timestamptz
  - `expires_at` timestamptz (defaults to created_at + 90 days)
- `shelters`: animal shelters in Almaty.
  - `id` uuid primary key
  - `name` text, `address` text, `phone` text
  - `lat` double precision, `lng` double precision (coordinates)

2. Indexes
- `reports`: idx on `expires_at` (cleanup), `created_at` (sorting), `type` (filtering).
- Trigram GIN index on `description` for fast text search.

3. Security
- RLS enabled on both tables.
- This is a public, no-auth app: policies allow anon + authenticated to
  read and insert reports. No update/delete through the API (data is
  only removed by the 90-day expiry job).
- Grants: SELECT/INSERT on reports, SELECT on shelters to anon + authenticated,
  plus service_role for the cleanup.

4. Important notes
- `expires_at` defaults to created_at + 90 days.
- `delete_expired_reports()` removes expired rows; revoked from PUBLIC,
  granted only to anon/authenticated/service_role (used by scheduled cleanup).
*/

CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('lost', 'found')),
  description text NOT NULL,
  photo_url text NOT NULL,
  contact text NOT NULL,
  location text,
  reporter_address text,
  lat double precision,
  lng double precision,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '90 days'
);

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.reports TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.reports TO service_role;

DROP POLICY IF EXISTS "Public can read reports" ON public.reports;
CREATE POLICY "Public can read reports"
ON public.reports FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can insert reports" ON public.reports;
CREATE POLICY "Public can insert reports"
ON public.reports FOR INSERT
TO anon, authenticated
WITH CHECK (
  type IN ('lost', 'found')
  AND length(description) BETWEEN 5 AND 5000
  AND length(contact) BETWEEN 3 AND 200
);

DROP POLICY IF EXISTS "Service role deletes expired reports" ON public.reports;
CREATE POLICY "Service role deletes expired reports"
ON public.reports FOR DELETE
TO service_role
USING (true);

CREATE TABLE IF NOT EXISTS public.shelters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  phone text,
  lat double precision NOT NULL,
  lng double precision NOT NULL
);

ALTER TABLE public.shelters ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.shelters TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read shelters" ON public.shelters;
CREATE POLICY "Public can read shelters"
ON public.shelters FOR SELECT
TO anon, authenticated
USING (true);

CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_type ON public.reports (type);
CREATE INDEX IF NOT EXISTS idx_reports_expires_at ON public.reports (expires_at);
CREATE INDEX IF NOT EXISTS idx_reports_description_trgm ON public.reports USING gin (description extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_shelters_location ON public.shelters (lat, lng);

CREATE OR REPLACE FUNCTION public.delete_expired_reports()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count integer;
BEGIN
  DELETE FROM public.reports WHERE expires_at <= now();
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.delete_expired_reports() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_expired_reports() TO anon, authenticated, service_role;