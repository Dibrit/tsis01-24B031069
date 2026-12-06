# tsis01-24B031069
website for finding lost pets

HTML is used for the **frontend**, and SQL is used for the **backend**.
**src** — management and components of an HTML project
**bolt** — memory and prompt (the task mentioned saving them, but I couldn't find any instructions in the submission guide on where to save them)
**supabase** - database creation
**small files** - HTML configurations


## Getting Started (Local Setup)
### Prerequisites
- **Node.js**  and **npm**
- A **Supabase** project 
```bash
npm install

VITE_SUPABASE_URL=<your-supabase-project-url>
VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>

The database schema, extensions, seed data, and storage bucket are defined in SQL migrations:

-   Enable `pg_trgm` in the `extensions` schema (`CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;`).
    
-   Create the `reports` and `shelters` tables, indexes, Row Level Security (RLS) policies, and the `delete_expired_reports()` function.
    
-   Enable `pg_cron` to schedule daily cleanup (`0 3 * * *`) of reports older than 90 days and seed the initial `shelters` records (idempotent insert).
    
-   Create and configure the public `report-photos` storage bucket (up to 8 MB, `uploads/` prefix, allowed image MIME types).

npm run dev
