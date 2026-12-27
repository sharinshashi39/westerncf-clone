# AMENDMENT TO THE ORIGINAL PROMPT — paste this as your next Kilo Code message

Step 1 is APPROVED (independently verified: 104/104 parity, build + lint clean, baseline untouched).
Do NOT continue with the original Step 2 order. The build order, public rendering architecture, Tailwind scope, and database target are AMENDED below. These overrides supersede `KILO_CODE_PROMPT.md` wherever they conflict.

---

## 1. NEW PRIORITY — BUILD THE ADMIN FIRST
Stop the public-site work. Build the full `/admin` CMS FIRST, working end-to-end against Express + MongoDB:

**Step A (do this now):** Admin shell, routing, real auth (`bcryptjs` + `jose` signed httpOnly session, roles Super Admin / Editor, login/logout/profile/change password), dashboard, and the **shared page editor** from `admin-panel-spec.md` — complete for every page:
- page list with search, create new page, delete page (confirmation), duplicate page, Draft / Published / Unsaved status, View live page, Save draft, Publish
- editor: breadcrumb, section cards in website order with drag reorder, show/hide, duplicate, delete (confirmation), "+ Add section" (Hero, Text + Image, Cards, Statistics, Table, Gallery, Video, FAQ, Form, Call to Action), form for selected section, live Desktop/Mobile preview with click-to-edit red outline, unsaved-changes warning, success toast
- every text, image, button label, button link, icon, and list item editable; add/edit/delete/reorder for every list; page title, URL slug, meta description, share image
- Global settings + header/menu editor + footer editor so topbar, logo, phone, WhatsApp, socials, copyright are editable immediately
- Media Library (upload/select/delete via `multer`)

Seeded data is fine to edit during Step A, but all writes MUST go through the Express REST API → MongoDB, with no mock/local-only state left behind.

**Step B (after admin is approved):** Public site migration to React + Tailwind (see §2).
**Step C:** Remaining admin screens — Blog CRUD (no casino/betting), forms builder, appointments, submissions inbox, admin users, final QA.

After EACH step: run `npm run build`, `npm run lint`, `npm run verify:parity`, fix all errors, STOP, report done/left, and wait for approval.

---

## 2. PUBLIC SITE — FULL TAILWIND + CLEAN NEXT.JS ROUTES (NO `.html` URLs)
The current `/index.html` redirect, `/:page.html` rewrite, and `app/site/[page]/route.js` proxy are **temporary Step 1 scaffolding — remove them in Step B**.

- Public pages must be **real Next.js App Router pages with clean URLs**: `/`, `/who-we-are`, `/team`, `/study-in-canada`, `/blog`, etc. (slug = baseline filename minus `.html`). No `.html` in any URL, no HTML-file proxy.
- Public pages must be **React components built fully with Tailwind CSS v4 utilities**, driven by structured MongoDB section documents. No serving baseline HTML, no `shellHead`/`shellTail`, no `{{FIELD:id}}` skeletons, no `replaceAllLiteral` / `applySettings` string replacement.
- Map `css/tokens.css` 1:1 into Tailwind `@theme` variables (colors, fonts `--font-sans`/`--font-serif`, spacing, radii, shadows). Build reusable section components (Hero, Text + Image, Cards, Statistics, Table, Gallery, Video, FAQ, Form, Call to Action, Header/Topbar, Footer, Floating CTA, Back-to-Top) that emit **visually identical** output to the baseline.
- Keep `public/assets/img/*` and baseline `public/js/*` verbatim where JS behavior is needed; baseline CSS stays as the visual reference/token source, not loaded as the public styling layer once Tailwind components replace it.
- **ZERO visual or content change still applies:** exact same text, links, images, icons, section order, colors, fonts, spacing, and computed styles at desktop (1440px) and mobile (390px). `scripts/verify-parity.js` MUST remain at **0/104 differences** — that is the proof that full Tailwind did not alter the design. Do not delete or weaken the parity script.
- Do not import casino/betting posts. Show admin warnings for known content problems, never silently change them.

---

## 3. MONGODB ATLAS — ACTUAL DATABASE, NO HARDCODED SECRETS
Target Atlas cluster (password is a placeholder here — take the real password from `backend/.env` or ask me; never hardcode a password in source code, scripts, or docs):

```
MONGODB_URI=mongodb+srv://sharinshashi39_db_user:<db_password>@cluster0.7mc2lrh.mongodb.net/
MONGODB_DB=westerncf_cms
```

- Put the real URI in `backend/.env` only (gitignored). Keep `<db_password>` as a placeholder everywhere else.
- Add root `.gitignore` NOW covering `node_modules/`, `.env`, `.env.local`, `backend/.env`, `frontend/western-cf/.env`.
- Seed Atlas with all 104 pages + settings + menus + default admin, and prove real persistence: edit something in `/admin`, publish, refresh, restart backend, verify the change survives in Atlas. `local-db.json` may remain as an explicit dev fallback only when `MONGODB_URI` is empty.

---

## 4. UNCHANGED RULES
- `/home/bleeding_steel/projects/westerncf-clone` stays READ-ONLY — baseline for parity only
- No redesign, no copy rewrites, no added/removed sections on the public site
- No dead buttons or links; check desktop and mobile widths
- Stop after each step and wait for my approval
