TASK: Build the design of 5 service pages exactly like the images in service-kit/design/, fully responsive.

WORKSPACE: this folder (Development4). Before changing anything, report the branch, commit and `git status`.
STACK: Next.js 16 App Router + Tailwind v4 (frontend/western-cf), Express :4000, MongoDB Atlas with local fallback. Read frontend/western-cf/AGENTS.md first.
INPUTS: service-kit/services-content.json (use this text exactly), service-kit/images/, service-kit/design/.
PAGES: training-professional-development, institutional-capacity-development, health-awareness-community-wellbeing, women-empowerment-gender-development, research-consultancy-project-management. Do not touch international-education-consultancy.

STEP 0 — Inspect only, no changes
- For each of the 5 slugs report: how it is rendered now (app/(site), app/site/[page], database page, or missing), and whether it was removed as a "Coming Soon" page.
- Record the current results of: npm run build, npm run lint, npm run verify:parity, npm run verify:next-parity. These are the baseline.
- Explain which parity results will change because these pages are redesigned or added.
ASK FIRST: (A, recommended) static Next.js pages now, admin editing in a later task; or (B) connect to the CMS database now. Wait for my answer and "go".

DO NOT TOUCH: components/site/SiteShell.js (navbar and footer, reuse as they are), existing files in app/(site) except training-professional-development, app/admin/**, backend/**, scripts/**, lib/sectionTemplates.js, .env files, package.json, package-lock.json, public/css, public/js, existing files in public/assets.

ALLOWED FILES
- frontend/western-cf/public/assets/img/services/ (new folder: copy the 10 kit images here)
- frontend/western-cf/components/services/ServicePage.js and ServicePage.module.css (one shared design)
- frontend/western-cf/components/services/services-content.json (copy of the kit file)
- frontend/western-cf/app/(site)/<each of the 5 slugs>/page.js
If anything else is needed (menu link, redirect, route list), explain why and ask first.

DESIGN (same for all 5, between the existing navbar and footer)
1. Banner: max width 1290px, centred, 440px high, 30px top margin, photo as cover with 50% black overlay. Centred white uppercase title (40px, 700, Roboto Slab), headline (19px), red pill button "Apply Now" linking to the existing apply-now page.
2. Introduction: max width 1140px, two columns. Left: title and paragraphs, first letter of the first paragraph large and red. Right: side image 440x360, object-fit cover.
3. Services: section heading, 2-column list. Each name is uppercase with a 3px dark red underline, text below.
4. Approach: heading, approachText, then steps in 3 columns with 52px red numbered circles. Hide the circles area if steps is empty.
5. Who We Serve: heading and text.
6. Call to action: dark red band, white heading on the left, "BOOK NOW" button on the right linking to the existing request-for-guidance page.
Colours: use the site's --brand and --brand-dark variables. Body text 16px, line height 1.75, grey. 64px space between sections.

RESPONSIVE
- Below 1024px: introduction becomes one column with the image under the text (full width); steps 2 columns.
- Below 768px: services and steps 1 column; banner height about 340px, title 26px; CTA stacks; 16px side padding.
- No horizontal scrolling at 390px, 768px or 1440px.

STEP 1 — Shared component + Training page only. Then gates, report, STOP.
STEP 2 — The other 4 pages using the same component. Then gates, report, STOP.

GATES after each step: npm run build, npm run lint, npm run verify:parity, npm run verify:next-parity, git diff --stat, git status. Only the expected differences from Step 0 are allowed.
ACCEPTANCE (PASS/FAIL each): matches the design image at 1440px; works at 768px and 390px; all text matches the JSON; all images load; buttons open real pages; zero console errors; navbar and footer unchanged.
REPORT: exact files changed, commands and outputs verbatim including failures, PASS/FAIL per criterion, what is left. Then STOP and wait for "go".

RULES
Smallest change only. No unrelated refactoring, renaming, cleanup, redesign or improvements. Do not add features. Never hardcode secrets. No commit, push or merge without my approval. Do not say "this is too big for one pass" without first trying the smallest slice. Never fabricate a PASS/FAIL result. Never silently skip a gate. Plain English only.
