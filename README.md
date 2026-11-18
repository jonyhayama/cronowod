# CronoWOD

Workout timer for a CrossFit box: coaches control the gym TVs from their phones.

## Running locally

Requires Node 24 and Docker.

```bash
npm install
cp .env.example .env
cp supabase/.env.example supabase/.env
npm run supabase:start
npm run dev
```

`.env.example` holds the local stack's URL and publishable key, which are the same on every machine. The app runs at `http://localhost:3100`. Stop the local Supabase stack with `npm run supabase:stop`.

### CAPTCHA

Sign-ins and sign-ups go through Cloudflare Turnstile. Locally, both env files hold Cloudflare's published always-pass test keys: the site key in `.env` and the secret in `supabase/.env`, which the Supabase CLI reads for `config.toml`. Supabase Auth still checks every token with Cloudflare, so signing in locally needs an internet connection.

### Coach accounts

Nobody can sign up: an admin adds coaches on `/admin/coaches`, and the `admin-users` Edge Function creates the account with a temporary password that the coach changes on first sign-in. `npm run supabase:start` serves the function locally.

Sign-ups are switched on in `supabase/config.toml` only because TVs sign in anonymously. The `before_user_created` hook (`private.allow_only_anonymous_sign_ups`) rejects every other sign-up, while accounts created through the admin API never reach it.

### Local logins (local only)

`supabase/seed.sql` loads a gym, an admin, a coach, a paired TV and sample workouts into the local database. These accounts exist only there: `supabase db push` skips the seed unless it gets `--include-seed`, so never pass that flag.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@cronowod.test` | `admin-local-password` |
| Coach | `coach@cronowod.test` | `coach-local-password` |

A second, unpaired TV holds the pairing code `PAREAR23`, valid for 30 days after each `npm run supabase:reset`.

## Scripts

| Script | What it does |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | Type checks the app |
| `npm test` | Runs the `node:test` specs |
| `npm run supabase:reset` | Rebuilds the local database from migrations and seed |
| `npm run supabase:test` | Runs the pgTAP database tests in `supabase/tests` |
| `npm run supabase:test:functions` | Calls the locally served Edge Functions as each kind of user (needs `npm run supabase:start`) |
| `npm run supabase:types` | Regenerates `shared/types/database.ts` from the local database |
