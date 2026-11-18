# CronoWOD

Workout timer for a CrossFit box: coaches control the gym TVs from their phones.

## Running locally

Requires Node 24 and Docker.

```bash
npm install
npm run supabase:start
npm run dev
```

The app runs at `http://localhost:3000`. Stop the local Supabase stack with `npm run supabase:stop`.

## Scripts

| Script | What it does |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | Type checks the app |
| `npm test` | Runs the `node:test` specs |
| `npm run supabase:reset` | Rebuilds the local database from migrations and seed |
