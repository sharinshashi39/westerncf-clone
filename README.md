# WesternCF Admin CMS

A zero-change CMS for the WesternCF website. The public site is served from structured `pages` data through the existing HTML skeleton, so the rendered output stays byte-identical to the original templates (verified by `npm run verify:parity`: 104 routes, 0 differences). Editing happens in the admin panel at `/admin`.

## Stack
- **Frontend:** Next.js 16 (App Router) + Tailwind v4 — `frontend/western-cf/` (port 3000)
- **Backend:** Express API — `backend/` (port 4000)
- **Database:** MongoDB (Atlas via `backend/.env`); falls back to a local JSON store at `backend/data/local-db.json` when no URI is set
- **Auth:** jose JWT in an httpOnly cookie, bcryptjs, role-based (`requireAuth` / `requireRole`)

## Setup
```bash
npm run install:all        # installs backend + frontend deps
cp .env.local.example backend/.env   # then fill in MONGODB_URI (optional) and secrets
```

## Scripts
| Command | What it does |
|---|---|
| `npm run install:all` | Install backend + frontend dependencies |
| `npm run dev` | Run backend + frontend together |
| `npm run dev:backend` / `npm run dev:frontend` | Run one side |
| `npm run build` | Production build (frontend) |
| `npm run lint` | ESLint (frontend) |
| `npm run seed` | Seed the database |
| `npm run verify:parity` | Compare all 104 public routes against the baseline (must be 104/104, 0 diffs) |

## Admin
- URL: `/admin` (e.g. `http://localhost:3000/admin`)
- Default admin: `admin@westerncf.com` / `Admin@12345` — **change before going live** (`DEFAULT_ADMIN_*` in `backend/.env`).

## Environment variables
See `.env.local.example`. Key ones:
| Variable | Purpose |
|---|---|
| `MONGODB_URI` | Atlas connection string (blank → local fallback) |
| `MONGODB_DB` | Database name (`westerncf_cms`) |
| `ADMIN_SESSION_SECRET` | JWT signing secret (change before going live) |
| `DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD` | Seeded admin |
| `PORT` | Backend port (4000) |
| `FRONTEND_ORIGIN` | CORS origin (`http://localhost:3000`) |
| `BACKEND_URL` | Frontend → backend base URL |
