/*
# Create public photo storage bucket for report photos

1. Storage
- New public bucket `report-photos`, limited to image files up to 8 MB.
  Photo files live independently of report rows; each report row in the
  `reports` table stores its photo URL and is deleted 90 days after
  creation by the pg_cron cleanup job.

2. Security
- RLS on `storage.objects`: anyone (anon or authenticated) can upload
  into the `report-photos` bucket (needed since the app has no
  accounts), and anyone can read the public photos.
- INSERT policy validates the path starts with `uploads/` and limits
  files to images up to 8 MB.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'report-photos',
  'report-photos',
  true,
  8388608,
  ARRAY['image/jpeg'::text, 'image/png'::text, 'image/webp'::text, 'image/gif'::text, 'image/heic'::text, 'image/heif'::text]
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 8388608,
    allowed_mime_types = ARRAY['image/jpeg'::text, 'image/png'::text, 'image/webp'::text, 'image/gif'::text, 'image/heic'::text, 'image/heif'::text];

DROP POLICY IF EXISTS "Public can read report photos" ON storage.objects;
CREATE POLICY "Public can read report photos"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'report-photos');

DROP POLICY IF EXISTS "Anyone can upload report photos" ON storage.objects;
CREATE POLICY "Anyone can upload report photos"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'report-photos'
  AND (storage.filename(name) LIKE 'uploads/%')
  AND (metadata->>'size' IS NULL OR (metadata->>'size')::bigint <= 8388608)
);