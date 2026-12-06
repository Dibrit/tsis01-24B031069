/*
# Enable pg_trgm extension

1. Extensions
- Enable `pg_trgm` in the `extensions` schema (used for fast fuzzy text
  search over report descriptions via a GIN trigram index).

2. Security
- No new tables, policies, or grants. Extension setup only.
*/

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;