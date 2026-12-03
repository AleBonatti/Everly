# Cutover: Supabase → Render Postgres + AWS S3

One-off checklist for moving production off Supabase. Branch `feature/render-db` holds the new schema
(`apps/api/drizzle/0000_init.sql`) and the S3 storage code: **don't merge it before step 3**.

Production **starts from scratch**: no data or pictures are copied (Supabase only holds test rows).
Every account has to register again, including the Play Console demo login (see step 5).

## Before the day

- [ ] **Render database:** copy the instance's **internal** and **external** URLs (Render → the Postgres instance → Connect) and change the database name at the end to `/everly` (it was created with an external client, so Render's dashboard doesn't list it; same main user).
  Under **Access Control**, allow your current IP, so the migration can run from your Mac.
- [ ] **Render API service env vars**, added with **"Save only"** (no deploy yet):
  `S3_REGION=eu-north-1`, `S3_BUCKET=everlylist-images`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
  The code currently live ignores them, so this is harmless.

## The day

1. **Create the schema on Render** (from `apps/api`, on branch `feature/render-db`):
   ```bash
   DATABASE_URL='<render external url>?sslmode=require' npx drizzle-kit migrate
   ```
   Render's external connections require SSL: without `?sslmode=require`, drizzle-kit exits silently after "Using 'postgres' driver" and applies nothing.
2. **Point production at the new database:**
   - Render API service → `DATABASE_URL` = **internal** URL, **"Save only"**.
   - GitHub → repo Settings → Secrets → Actions → `PRODUCTION_DATABASE_URL` = **external** URL **with `?sslmode=require`**
     (the `migrate-production` job runs on GitHub's machines).
3. **Deploy:** merge `feature/render-db` into `main` (this repo has no `develop`).
   CI runs the tests, `migrate-production` (a no-op: the schema is already there), then triggers the Render deploy,
   which starts the new code with the new env vars.
4. **Smoke test** on web and on the Play build: register, log in, create / edit / search items,
   upload / replace / delete a picture (check `everlylist-images` in the S3 console), then delete a throwaway account.
   On the phone, log out first: the old login points at a user that no longer exists (the app now logs out on 401 by itself).
5. **Recreate the Play Console demo account** with the same email and password given in
   Play Console → App content → App access, so Google's reviewers can still log in.

## If something goes wrong

- Render → API service → **Rollback** to the previous deploy, and set `DATABASE_URL` back to the Supabase URL.
  Supabase is untouched, so everything is as before.
- Revert the GitHub secret `PRODUCTION_DATABASE_URL` too.

## A week later

- [ ] Remove the `SUPABASE_*` env vars from Render.
- [ ] Delete the Supabase project (database and storage).
