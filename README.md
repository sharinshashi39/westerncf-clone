# Western Consulting Firm

Next.js website + admin CMS for Western Consulting Firm. The public site is
served from structured `pages` data in MongoDB through the existing HTML
skeleton (parity-checked against the original templates), and editing happens
in the admin panel at `/admin`.

## Project structure

```
.
├── src/
│   ├── app/            # Next.js App Router
│   │   ├── (site)/     #   public pages (home, who-we-are, services, …)
│   │   ├── admin/      #   admin panel routes (/admin)
│   │   └── site/       #   legacy-page renderer route (/site/[page])
│   ├── components/     # admin/, sections/, services/, site/
│   └── lib/            # api client, legacy renderer, section templates
├── public/             # static assets (assets/img, css, js)
├── backend/            # Express CMS API (port 4000) — see backend/src/
│   └── src/            #   config/ middleware/ routes/ services/ server.js
├── scripts/            # run-both, seed, parity verification
├── docs/               # specs, content inventory, screenshots, service-kit
├── next.config.mjs
├── jsconfig.json       # @/* -> ./src/*
└── .env.local          # local env (gitignored; copy from .env.local.example)
```

Imports inside `src/` use the `@/` alias (e.g. `@/lib/api`,
`@/components/admin/PagesManager`).

## Stack

- **Frontend:** Next.js 16 (App Router) + Tailwind v4, at the repo root (port 3000)
- **Backend:** Express API in `backend/` (port 4000), proxied by Next rewrites
  (`/api/*`, `/uploads/*` → `BACKEND_URL`)
- **Database:** MongoDB Atlas (`MONGODB_URI` in root `.env.local`); falls back
  to a local JSON store at `backend/data/local-db.json` when no URI is set
- **Auth:** jose JWT in an httpOnly cookie, bcryptjs, role-based
  (`requireAuth` / `requireRole`)

## Setup

```bash
npm run setup                  # install root (Next) + backend deps
cp .env.local.example .env.local   # then fill in MONGODB_URI and secrets
npm run dev                    # backend :4000 + frontend :3000
```

Then open http://localhost:3000 (site) and http://localhost:3000/admin (admin).

## Scripts

| Command | What it does |
|---|---|
| `npm run setup` | Install root + backend dependencies |
| `npm run dev` | Run backend + frontend together |
| `npm run dev:frontend` / `npm run dev:backend` | Run one side |
| `npm run build` | Production build (Next.js) |
| `npm start` | Run both in production mode (after `npm run build`) |
| `npm run lint` | ESLint (`src/`) |
| `npm run seed` | Seed the database from baseline templates |
| `npm run verify:parity` | Compare public routes against the baseline templates |
| `npm run verify:next-parity` | Parity check for migrated Next routes |

## Admin

- URL: `/admin` (e.g. http://localhost:3000/admin)
- Default admin is seeded from `DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD`
  in `.env.local` — **change both, and `ADMIN_SESSION_SECRET`, before going live.**

## Environment variables

One file, root `.env.local`, serves both apps. See `.env.local.example`:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | Atlas connection string (blank → local fallback) |
| `MONGODB_DB` | Database name (`westerncf_cms`) |
| `ADMIN_SESSION_SECRET` | JWT signing secret |
| `DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD` | Seeded admin |
| `PORT` | Backend port (4000) |
| `FRONTEND_ORIGIN` | CORS origin (`http://localhost:3000`) |
| `BACKEND_URL` | Next.js → backend base URL (`http://localhost:4000`) |
