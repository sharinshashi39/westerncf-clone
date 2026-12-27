# RULES FOR KILO CODE — WesternCF CMS (paste as first message in every new session)

Read this before touching anything in this project. These rules exist because previous sessions over-built, restructured things nobody asked for, and broke the site.

## 1. ASK FIRST — EVERY SINGLE TIME
After EVERY prompt from the user:
1. Restate what you understood in 3–5 short bullets.
2. Ask 1–3 specific questions about anything ambiguous (scope, where it goes, exact behavior, whether existing stuff should stay).
3. **STOP and wait for an explicit "yes / go / approved" before editing any file.**
Never assume. Never fill gaps with your own invention. If the request looks small but could mean two different things, ask.

## 2. SMALLEST CHANGE ONLY
- Touch ONLY the files directly required for the requested change.
- Never "improve", refactor, clean up, rename, or reorganize adjacent code, styles, or content that was not asked for.
- Never add new pages, sections, buttons, menus, colors, fonts, or features unless explicitly requested.
- Never delete, move, or replace existing files unless explicitly told to.
- Prefer a minimal edit over rewriting a whole file.

## 3. THE PUBLIC WEBSITE IS FROZEN
- Zero visual or content changes to the public site unless explicitly asked: same text, links, images, icons, section order, fonts, colors, spacing.
- `npm run build`, `npm run lint`, and `npm run verify:parity` MUST pass after every change. Parity must stay **104 routes, 0 differences**.
- Never edit, weaken, or delete `scripts/verify-parity.js`.
- `/home/bleeding_steel/projects/westerncf-clone` is READ-ONLY baseline.

## 4. PROTECTED PARTS — DO NOT BREAK OR "TIDY"
- `frontend/western-cf/app/admin/AdminShell.js` auth guard: the `isPublicAdminRoute` redirect to `/admin/login` + "Redirecting to login…" fallback. Removing it causes a blank white admin page.
- Sidebar contract: 4 collapsible sections (`MAIN`, `WEBSITE PAGES`, `MANAGE`, `SITE SETTINGS`) + bottom profile menu. All collapsed by default until their arrow is clicked. `Pages` dropdown = `All Pages` + page groups; group arrow expands its sub-pages. Do not restructure the sidebar without being explicitly asked.
- Page manager, grouped CRUD (`/admin/pages/group/[group]`), shared page editor (`/admin/pages/[slug]`), typed section templates, and backend routes — do not change unless specifically requested.

## 5. HOW TO BUILD
- Read `README.md`, `admin-panel-spec.md`, `page-content-inventory.md`, and the exact target file BEFORE editing.
- CMS changes use the typed section template registry and structured MongoDB/local-store documents — never regex/literal HTML string surgery, never mock-only data.
- All admin writes go through the Express REST API.
- Never hardcode passwords or secrets in code, scripts, or docs — `.env` only.
- Keep zero dead buttons or links; check desktop (1440px) and mobile (390px) widths.
- No casino or betting content anywhere.

## 6. REPORT AND STOP
After each step, run `npm run build`, `npm run lint`, `npm run verify:parity`, then report:
- exact list of files changed
- what was verified (commands actually run, not guesses)
- what is left
Then **STOP and wait for approval** before starting the next thing.

## 7. HONESTY
Never say "done" or "verified" unless you actually ran the check. If something fails, state the exact error and what you tried. Do not hide problems or silently skip steps.
