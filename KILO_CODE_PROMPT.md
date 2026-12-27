# PROMPT FOR KILO CODE — Western Consulting Firm: Proper Stack Rebuild + Full CMS Admin

## 0. Read this first (absolute paths, READ-ONLY baseline)
Do NOT edit anything in `/home/bleeding_steel/projects/westerncf-clone`. It is the frozen visual/content baseline.

Read these before writing a single line of code:
- `/home/bleeding_steel/projects/westerncf-clone/backend/templates/*.html` — 104 baseline HTML pages (exact markup, text, images, links, icons, section order)
- `/home/bleeding_steel/projects/westerncf-clone/frontend/western-cf/public/css/*` — baseline CSS (verbatim)
- `/home/bleeding_steel/projects/westerncf-clone/frontend/western-cf/public/js/*` + `public/assets/img/*` — baseline JS + 77 images (verbatim)
- `/home/bleeding_steel/projects/westerncf-clone/admin-panel-spec.md` — source of truth for admin panel screens, sidebar, editor layout, and build order
- `/home/bleeding_steel/projects/westerncf-clone/page-content-inventory.md` — section inventory for every page
- `/home/bleeding_steel/projects/westerncf-clone/.env.local.example`, `backend/package.json`, `frontend/western-cf/package.json` — env vars + dependency pins

Working folder for all new code: `/home/bleeding_steel/projects/westerncf-proper`

---

## 1. THE #1 RULE — ZERO VISUAL OR CONTENT CHANGE
The public website must look and read **identically** to the baseline HTML pages.

HARD CONSTRAINTS:
1. **No redesign, no restyling, no UI changes to the public site.** Same fonts (Roboto + Roboto Slab), same CSS tokens/variables, same class names, same section order, same spacing, same colors, same header/topbar/footer/floating CTA/back-to-top.
2. **No content changes.** Every heading, paragraph, button label, link target, alt text, image source, table cell, FAQ, icon, and phone/address string stays verbatim. Do not rewrite copy, do not "improve" wording, do not add or remove sections.
3. **Copy `css/`, `js/`, and `assets/img/` byte-for-byte** from the baseline into the new frontend `public/` folder. Do not reformat, minify, or "modernize" them.
4. **Tailwind CSS v4 is installed and configured for the `/admin` panel only.** Do NOT apply Tailwind utility classes to public-facing pages or replace baseline CSS with Tailwind. Tailwind existing only in the project stack is fine; changing how the public site renders is not.
5. **Do NOT import casino or betting blog posts** (the ~20 `blog-post-1xbet*`, `amunra-casino*`, etc. files). Preserve baseline pages for parity checks, but flag them in the admin as excluded content — show a warning, never silently change or import them.
6. Show the admin a warning (do not auto-fix) for the known content problems listed in `admin-panel-spec.md` § "Known content problems".

The ONLY difference from baseline: content now comes from MongoDB via the Express API instead of hardcoded HTML files, and the admin panel can edit it.

---

## 2. TARGET STACK (real, clean, no half-measures)
- **Frontend:** Next.js 16 (App Router, `.js` + JSX, no React Compiler) + Tailwind CSS v4 (admin only) + baseline CSS/JS/assets verbatim for public pages
- **Backend:** Express.js REST API (port `4000`)
- **Database:** MongoDB Atlas via `MONGODB_URI` (`backend/.env`, see `.env.local.example`); `backend/data/local-db.json` local fallback for development only, same behavior as baseline
- **Root `package.json`:** `npm run dev` starts both backend + frontend; `npm run build`, `npm run lint`, `install:all` same shape as baseline
- Public site on `http://localhost:3000`, API on `http://localhost:4000`, admin on `http://localhost:3000/admin`

---

## 3. ARCHITECTURE — STRUCTURED CONTENT, NOT HTML STRING SURGERY
The baseline `backend/src/services/render.js` does regex/literal string replacement on raw HTML. **Do NOT copy that approach.** That is the mess we are replacing.

MongoDB collections (shaped like `admin-panel-spec.md`):
- `pages`: `{ _id: slug, type, title, status, seo: { title, description, shareImage }, sections: [ { id, type, order, visible, data: { ... } } ], publishedSections, updatedAt }` — typed structured section data, NOT raw HTML blobs
- `studyCountries`, `countryGuides`, `posts`, `courses`, `categories`, `tags`
- `settings` (site name, logo, favicon, topbar, header phone/hours/location link, footer columns, address/offices, WhatsApp, email, socials, copyright, floating CTA, breadcrumbs, default SEO)
- `menus` (nested nav items with order/label/href/visible + footer columns)
- `teams`, `teamMembers`, `items` (blog, certificates, success stories, testimonials, partners, videos), `leads`/`submissions`, `appointments`, `media`, `adminUsers`

Rules:
- Every public page is rendered from structured documents through reusable React section components that emit the **exact baseline HTML structure and CSS classes** (or from the preserved baseline shell with structured section injection — either way, zero visual/text delta).
- A raw `customHtml` field is allowed only as a last-resort escape hatch, never the primary editing path.
- All admin writes go through the Express REST API → MongoDB. No direct file writes to HTML templates. No mock-only data left behind.

---

## 4. ADMIN PANEL — FULL CONTROL OF EVERY PAGE
Follow `admin-panel-spec.md` and `page-content-inventory.md` exactly. The non-technical admin must understand within 5 seconds which page they are on, which part they are changing, and how to save it.

Required capabilities:
- **Auth:** login/logout, hashed passwords (`bcryptjs`), signed httpOnly session (`jose`), default admin from env, roles (Super Admin, Editor), profile + change password, forgot-password screen, confirmation on logout
- **Dashboard:** page counts, new submissions, recently edited pages, quick actions
- **Page manager (every page):** list, search, create new page, delete page (with confirmation), duplicate page, Draft / Published / Unsaved status, "View live page", "Save draft", "Publish", preview draft vs published
- **Shared page editor (one layout for all pages, per spec § "How every page editor works"):**
  - Top bar: breadcrumb, status, View live / Save draft / Publish
  - Left column: sections as numbered cards in website order, thumbnail, plain name, drag-handle reorder, show/hide switch, duplicate, delete (with confirmation)
  - Middle: form for the selected section only, clear labels + helper text + character counts + image hints
  - Right: live Desktop/Mobile preview, click a part to open its form, red outline on selected part
  - "+ Add section" offering: Hero, Text + Image, Cards, Statistics, Table, Gallery, Video, FAQ, Form, Call to Action
  - Unsaved-changes warning on leave; success toast after save
- **Every text, image, button label, button link, icon, and list item visible on a page is editable.** Every list supports add, edit, delete, reorder. Every page has title, URL slug, meta description, share image.
- **Site settings:** general, header & menu (nested sub-items, drag reorder, rename, link, hide), footer, contact/offices, social links, SEO, floating CTA, back-to-top, admin users
- **Manage screens:** Media Library (upload/select/delete via `multer`), Success Stories, Testimonials, Partners & Certificates, Videos, Form Submissions (unread badge), Appointments
- **Blog:** post list with search/filter/pagination, editor with rich text, featured image, category, tags, author, date, status; categories & tags CRUD; NO casino/betting imports
- **Forms & Appointments:** form builder (add/remove/reorder fields, label, type, options, required, button text, success message, notification email); appointment slots + bookings list
- **Study Abroad / Country Guides / Courses / Services / Legal:** data-driven templates + "Add new country"/"Duplicate country"
- **Zero dead buttons or links.** Check desktop and mobile widths on every screen.

Admin panel design can follow `admin-panel-spec.md` § Design (accent red `#E82030`, light MongoDB Atlas-style sidebar, Inter). That is the admin UI — it must NOT affect public site design.

---

## 5. BUILD ORDER — ONE STEP AT A TIME, STOP AFTER EACH
Do NOT build everything in one giant pass. After EACH step: run `npm run build`, fix all errors, verify every link/button, verify parity, then **STOP and report what is done and what is left, and wait for approval** before continuing.

1. **Scaffold + baseline import + parity harness** — folder structure, env, DB connection + local fallback, copy CSS/JS/assets byte-for-byte, seed structured data extracted from baseline HTML, and write `scripts/verify-parity.js` (see §6). Parity must pass on untouched seed data.
2. **Layout, admin shell, routing, auth** — sidebar, login/logout, profile menu, dashboard.
3. **Shared page editor + Home page** — full editor working end-to-end against Express + MongoDB, Home page rendering identically.
4. **Study Abroad + Country Guides** — one data-driven template each.
5. **All remaining public pages** — About, Services, Inquiries, Courses, Blog, Contact, Partners, Legal, Shop, etc., each editable from the admin.
6. **Global settings, menus, media, forms, appointments, submissions, admin users, final QA.**

---

## 6. DEFINITION OF DONE / ACCEPTANCE GATE
For every public route, `scripts/verify-parity.js` must compare the rendered HTML against the baseline `backend/templates/<slug>.html` and report ZERO differences in:
- visible text content (normalized whitespace)
- images (`src`, `alt`) and links (`href`, `title`)
- CSS class names and section order
- computed styling via the verbatim baseline CSS files

Manual check: open baseline and new build side by side at desktop (1440px) and mobile (390px) — no visual difference.

Additional gates:
- `npm run build` passes clean, `npm run lint` clean
- Every admin screen loads with no console errors, no dead buttons, and persists edits across refresh/restart (proving MongoDB, not local state)
- Editing a text field, changing an icon, reordering/hiding/adding/deleting a section in `/admin`, then publishing, visibly updates the public page — and reverting restores exact baseline parity
- No casino/betting content in the CMS data

---

## 7. WHAT NOT TO DO
- Do NOT "clean up" or redesign the public site
- Do NOT rewrite marketing copy or translate anything
- Do NOT use regex/literal HTML string surgery as the CMS layer
- Do NOT edit `/home/bleeding_steel/projects/westerncf-clone`
- Do NOT leave mock data behind once the API is wired
- Do NOT proceed past a build step without stopping for review
