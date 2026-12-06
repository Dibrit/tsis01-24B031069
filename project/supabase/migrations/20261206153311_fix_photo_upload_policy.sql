/*
# Fix photo upload policy path check

1. Changes
- The INSERT policy on storage.objects for the `report-photos` bucket
  used `storage.filename(name) LIKE 'uploads/%'`, but `storage.filename()`
  returns only the bare file name (e.g. `123-abc.jpg`), so the check
  never matched and every upload failed with "new row violates row-level
  security policy".
- Replaced with a direct path prefix check: `name LIKE 'uploads/%'`.

2. Security
- Policy scope unchanged: still limited to the `report-photos` bucket,
  anon + authenticated, images up to 8 MB under the `uploads/` folder.
*/

DROP POLICY IF EXISTS "Anyone can upload report photos" ON storage.objects;
CREATE POLICY "Anyone can upload report photos"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'report-photos'
  AND name LIKE 'uploads/%'
  AND (metadata->>'size' IS NULL OR (metadata->>'size')::bigint <= 8388608)
);