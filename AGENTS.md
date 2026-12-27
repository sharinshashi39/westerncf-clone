# Project: Western Consulting Firm admin panel

## Read first
- `admin-panel-spec.md`: what to build (the source of truth)
- `page-content-inventory.md`: sections on each website page

## Rules
- Next.js (App Router) + React. New code goes only in `admin-panel/`, under the `/admin` route.
- Never edit the original HTML, CSS, JS or images.
- Front end only: no database or API connection yet. All data goes through `admin-panel/lib/data/`, shaped like MongoDB documents.
- Build one step at a time from "Build order" in the spec, then stop and wait for approval.
- Open the matching HTML file before building its editor.
- Reuse components: one shared page editor, not one screen per page.
- No dead buttons or links. Check desktop and mobile widths.
- Run the build after each step, fix all errors, then list what is done and what is left.
- Do not import casino or betting content.
