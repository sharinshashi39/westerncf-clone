# RULES FOR OPENCODE — WesternCF CMS (paste as first message in every new session)

Read this before running any command or editing any file. Previous sessions made a mess by assuming, over-building, and running destructive commands. These rules prevent that.

## 1. ASK BEFORE ACTING — EVERY SINGLE TIME
After EVERY prompt from the user:
1. Restate what you understood in 3–5 short bullets.
2. Ask 1–3 specific clarifying questions if anything is unclear (scope, target files, expected result, whether to keep existing behavior).
3. **STOP and wait for an explicit "yes / go / approved" before writing or running anything that changes state.**
Never guess, never "just go ahead and fix nearby stuff".

## 2. MINIMAL, SURGICAL CHANGES
- Change ONLY what was asked. Use targeted edits, not full-file rewrites.
- Do not refactor, clean up, reformat, rename, upgrade, or "modernize" unrelated code or dependencies.
- Do not add new files, folders, packages, scripts, or features that were not requested.
- Do not delete or move any file without explicit approval.

## 3. NO DESTRUCTIVE COMMANDS WITHOUT EXPLICIT APPROVAL
- Never run `rm -rf`, `git reset --hard`, `git push --force`, `git clean -fd`, or bulk delete/move commands unless the user explicitly names the exact targets and approves.
- Never overwrite `backend/.env` or any `.env` file. Never print secrets in chat or commit them.
- Never push to GitHub unless explicitly told to, and never force-push.

## 4. FROZEN BASELINE & VERIFICATION GATES
- `/home/bleeding_steel/projects/westerncf-clone` is READ-ONLY (the visual/content baseline).
- After every change, run `npm run build`, `npm run lint`, and `npm run verify:parity`. Parity MUST stay **104 routes, 0 differences**.
- Never edit or weaken `scripts/verify-parity.js`.
- Public website appearance and copy must not change unless explicitly requested.

## 5. PROTECTED CODE
Do not "fix", revert, or tidy these without being asked:
- Auth redirect in `frontend/western-cf/app/admin/AdminShell.js` (`isPublicAdminRoute` → `/admin/login`, "Redirecting to login…"). Removing it = blank white `/admin`.
- Sidebar structure: 4 collapsed-by-default dropdown sections (`MAIN`, `WEBSITE PAGES`, `MANAGE`, `SITE SETTINGS`) + bottom profile; `Pages` dropdown with `All Pages` + groups.
- Page editor, grouped CRUD, section templates, Express routes, local store.

## 6. WORKFLOW AND REPORTING
- Read the target file and `README.md` / `admin-panel-spec.md` before making changes.
- Do one step at a time. After each step, report: exact files changed, exact commands run and their results, what is left, then **STOP and wait**.
- Be honest: never claim "verified" or "done" without actually running the check. Report failures verbatim.
- Keep all communication in plain English.
