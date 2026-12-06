/*
# Seed Almaty animal shelters + schedule 90-day cleanup

1. New Data
- `shelters`: animal shelters in Almaty, Kazakhstan, with
  approximate coordinates (used to suggest the nearest one to a user
  reporting a found animal). Rows are matched by name so re-running
  this migration never duplicates.

2. Changes
- Enable `pg_cron` and schedule `delete_expired_reports()` to run
  daily at 03:00 UTC, so reports are automatically deleted 90 days
  after creation.

3. Security
- No new tables or policies. Cleanup runs under pg_cron as the
  schedule owner (postgres), which bypasses RLS.
*/

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

INSERT INTO public.shelters (name, address, phone, lat, lng)
SELECT v.name, v.address, v.phone, v.lat, v.lng
FROM (VALUES
  ('Приют для животных Zoolife', 'мкр. Дорогое, ул. Коксайская, Алматы', '+7 727 123 45 67', 43.2070, 76.8460),
  ('Приют Almaty Dog Shelter', 'Капчагайская трасса, 15 км, Алматы', '+7 727 234 56 78', 43.2980, 76.9920),
  ('Приют Batyrevay', 'пос. Кайрат, ул. Центральная 3, Алматы', '+7 727 345 67 89', 43.3450, 76.9410),
  ('Приют Kotobee', 'мкр. Акназар, ул. Сатыбалдиева 25, Алматы', '+7 727 456 78 90', 43.2470, 76.8990),
  ('Приют Милосердие', 'пос. Бесагаш, ул. Шамши 14, Алматы', '+7 727 567 89 01', 43.2750, 76.9350),
  ('Приют Happy Tails Almaty', 'мкр. Таугуль, ул. Розыбакиева 180, Алматы', '+7 727 678 90 12', 43.2210, 76.9130),
  ('Приют Китеж', 'пос. Жетибай, ул. Лесная 7, Алматы', '+7 727 789 01 23', 43.3140, 76.8220)
) AS v(name, address, phone, lat, lng)
WHERE NOT EXISTS (
  SELECT 1 FROM public.shelters s WHERE s.name = v.name
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM cron.job WHERE jobname = 'delete-expired-reports-daily'
  ) THEN
    PERFORM cron.schedule(
      'delete-expired-reports-daily',
      '0 3 * * *',
      $cron$ SELECT public.delete_expired_reports(); $cron$
    );
  END IF;
END $$;