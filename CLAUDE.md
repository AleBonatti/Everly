# Everly

Everly is a personal list of places and things to do. This npm-workspaces monorepo holds the API, the web app and the shared schemas. The mobile app lives in the sibling repo `../everly-mobile` (see its `CLAUDE.md`).

## Layout
- `apps/api`: Fastify 5 + `fastify-type-provider-zod`, Drizzle ORM (postgres-js), argon2, sharp (pictures resized to WebP), nodemailer. Routes in `src/routes/` (`auth`, `categories`, `items`), auth plugin in `src/plugins/authenticate.ts`, image storage in `src/lib/storage.ts` (AWS S3).
- `apps/web`: Vite + React 19, react-router, TanStack Query v5, Tailwind 4, react-leaflet.
- `packages/shared` (`@everly/shared`): Zod schemas and types used by API and web. The mobile app mirrors them in `src/lib/api/schemas.ts`.
- Auth: JWT (7 days). Web uses a `token` cookie; mobile sends a Bearer token (`X-Client: mobile` on login/register).

## Local development
- Node 24.18.0 via fnm (`.nvmrc`). Not Herd's Node.
- Postgres in Docker: `docker compose up -d`, on host port **5433** (5432 belongs to another project).
- `apps/api/.env` is local and git-ignored (see `.env.example`). `apps/api/.env.test` **is committed**: placeholders only, never real secrets. Tests and CI use it.
- API: `npm run dev -w @everly/api` (port 3000). Web: `npm run dev -w apps/web`.
- Checks from the root: `npm run typecheck`, `npm run lint`, `npm test`.

## Database
- Schema in `apps/api/src/db/schema.ts`. Constraints belong in the DB: `varchar` lengths, CHECKs, case-insensitive unique indexes (email, category name per user).
- Migrations: change the schema, then `npm run db:generate -w @everly/api` and review the SQL in `apps/api/drizzle/`. `db:migrate` applies to the local and test DBs.
- `categories.is_default` marks the 3 starter categories created at signup (several per user).
- Unique violations (Postgres `23505`) are mapped to 409 in the routes.

## CI, deploy and infrastructure
- GitHub Actions (`.github/workflows/ci.yml`): tests on every PR and push. On push to `main`: tests → `migrate-production` (`drizzle-kit migrate` with secret `PRODUCTION_DATABASE_URL`) → Render deploy hook.
- Branches (since 2026-12-08): work on `develop` (or a branch off it); merging into `main` deploys. Push `develop` freely: it only runs the tests.
- No `develop` branch here: feature branches merge into `main`, and every merge to `main` deploys.
- API on Render (paid). DB: database `everly` on a Render Postgres instance shared with another project (main user). Render's `DATABASE_URL` uses the internal URL.
- External DB URLs need `?sslmode=require`, both locally and in the GitHub secret. Without it, drizzle-kit fails silently.
- Pictures: AWS S3 `eu-north-1`, buckets `everlylist-images` (prod) and `everlylist-images-dev` (local), public read. IAM user `everly-api` can only touch those buckets. Env: `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
- Web on Vercel. `everlylist.com` DNS and email stay on Hostinger: don't propose solutions that need moving DNS.
- Email (nodemailer, `src/lib/email.ts`): production sends through **Hostinger SMTP** (Render env `SMTP_*`, `EMAIL_FROM`); local dev uses the **Mailtrap sandbox** (never delivers to real inboxes). Emails not arriving → Render logs (`sendMail info` / errors), then the SMTP password.

## Conventions
- Input limits: hardcoded inline in the shared schemas and web inputs (`.max(100)`, `maxLength={100}`), matching the DB lengths. No shared constants objects.
- Keep changes small and simple. No extra abstractions for small features.

## Working together
- Explain every code change (what, where, why) before writing it.
- The user runs installs, git commits/pushes and merges; give the commands. Read-only inspection is fine. Git is done in **GitKraken**, so describe steps that map to it.
- Commit messages: subject line **72 characters max**.
- When recommending an external service, list every production prerequisite (domain/DNS, cost, limits) up front.

## Docs
- `docs/PLANNING.md`: architecture decisions.
- `docs/CUTOVER.md`: the Supabase → Render + S3 move (done 2026-12-03).
- The backlog for both repos lives in `../everly-mobile/docs/BACKLOG.md`.
