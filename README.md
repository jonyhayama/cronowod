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

Only the Edge Function tests need the secret key: after `npm run supabase:start`, copy `SECRET_KEY` from `npx supabase status` into `LOCAL_SUPABASE_SECRET_KEY` in `.env`.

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

## Deploy

A push to `main` runs, in order: the tests, the database migrations on the hosted project, the `admin-users` Edge Function deploy, then the static build published to GitHub Pages at `https://cronowod.jony.dev`. A failing step stops everything after it. Pushes to other branches only run the tests.

| Name | Kind | What it is |
|---|---|---|
| `SUPABASE_ACCESS_TOKEN` | Secret | Supabase personal access token, lets the CLI link, migrate and deploy |
| `SUPABASE_DB_PASSWORD` | Secret | Database password of the hosted project |
| `SUPABASE_PROJECT_ID` | Variable | Project ref of the hosted project |
| `NUXT_PUBLIC_SUPABASE_URL` | Variable | API URL of the hosted project |
| `NUXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Variable | Publishable key of the hosted project |
| `NUXT_PUBLIC_TURNSTILE_SITE_KEY` | Variable | Site key of the Turnstile widget |

Scope the access token to the hosted project with Project settings, API keys, API key secrets and Connection pooling read only, plus Edge Functions read and write. GitHub's runners have no IPv6, so `db push` reaches the database through the pooler, and the CLI looks up the pooler's address with the Connection pooling permission. Without it, `link` succeeds silently and `db push` fails with "IPv6 is not supported on your current network".

The deploy stops before touching the database when any of the four variables is empty.

### Setting up the hosted project

1. Create the Supabase project.
2. From a Mac, run `supabase link` and `supabase db push --remote` once, so the sign-up hook function exists before the dashboard needs it.
3. In the dashboard's Auth settings: enable the before-user-created hook `private.allow_only_anonymous_sign_ups` before or together with "Allow new users to sign up", turn anonymous sign-ins on, turn confirm email off, set the minimum password length to 8, enable Turnstile CAPTCHA with the real secret, and set the site URL to `https://cronowod.jony.dev`.
4. Create the Turnstile widget in Non-interactive or Invisible mode: a TV remote can't click a challenge.
5. Add the secrets and variables above to the GitHub repo, set the Pages source to "GitHub Actions" and the custom domain to `cronowod.jony.dev`.

Don't use `supabase config push`: it would send the local `site_url` and the always-pass test CAPTCHA secret to the hosted project, so the auth settings only go through the dashboard.
