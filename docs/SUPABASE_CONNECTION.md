# Supabase connection — Shule

The supplied Supabase project URL and publishable key have been added to:

- `apps/web/.env.local` for the Next.js web app
- `apps/mobile/.env.local` for the Expo mobile app

These are publishable/client-side credentials. Do not add a Supabase secret key or service-role key to either file.

## Still required in the Supabase dashboard

The database schema has **not** been applied automatically. Open the Supabase project's SQL Editor, create a new query, paste the contents of `supabase/migrations/0001_initial_schema.sql`, and run it.

Then start the web app from the repository root:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, then test the connection at:

`http://localhost:3000/api/supabase-check`

A successful connection test requires the migration to have been run and the `profiles` table to exist.

## Important

The mobile app currently remains an initial shell. Its environment file is prepared, but mobile Supabase authentication/data workflows still need implementation. The web starter also remains an MVP foundation, not a production-ready platform.
