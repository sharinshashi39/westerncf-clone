# Western Consulting Firm CMS (Development2)

Structured into two clean folders:
- **`backend/`** — Express.js + MongoDB Atlas API & HTML template renderer (port `4000`)
- **`frontend/western-cf/`** — Next.js 16 (`.js` + Tailwind CSS v4, no React Compiler) + original public CSS/JS/assets (port `3000`)

## Run Both Together (from root `Development2`)
```bash
npm run dev
```

## Or Run Separately in Two Terminals
Terminal 1 (Backend):
```bash
cd backend
npm run dev
```
Terminal 2 (Frontend):
```bash
cd frontend/western-cf
npm run dev
```

## MongoDB Atlas Setup
Edit `.env.local` in `Development2` (or `backend/.env`) and paste your connection string into `MONGODB_URI=`.
While `MONGODB_URI` is empty, `backend/data/local-db.json` is used automatically as a local fallback.

## URLs
- **Public Website:** `http://localhost:3000`
- **Team Page:** `http://localhost:3000/team.html`
- **Hidden Admin Panel:** `http://localhost:3000/admin` (`admin@westerncf.com` / `Admin@12345`)
