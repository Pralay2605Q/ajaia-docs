# AI-Native Workflow Note

## AI Tools Used
- **Antigravity (AI Coding Assistant):** Used for project scaffolding, generating initial TypeScript boilerplate for Next.js API routes, TipTap toolbar wiring, and Vitest test cases.

## Where AI Materially Speed Up Work
- **Boilerplate & UI Components:** Quickly generated the TipTap toolbar buttons, Share modal, and Upload modal with Tailwind styling so I could focus on data flow and access control.
- **Test Setup:** Helped structure in-memory SQLite test isolation (`DB_PATH=":memory:"`) for fast Vitest runs.

## What AI Output Was Changed or Rejected
- **Database Choice:** Avoided heavy ORM/migration setups (e.g., Prisma with external DB dependencies) in favor of Node's built-in `node:sqlite` so reviewers can run the project locally with a single `npm install && npm run dev`.
- **Scope Trimming:** Removed extra role-based sharing tiers (`viewer`/`editor` roles) and unused UI/schema fields to keep the app strictly focused on the core requirements.
- **HTML Escaping on `.txt` Upload:** Added explicit HTML escaping for `.txt` imports so raw `<script>` or angle brackets render safely as text rather than HTML.

## Verification & Quality Checks
- **Automated Tests:** Ran `npm test` (`vitest run`) covering document CRUD, sharing & revocation rules, and file import validation.
- **Build Verification:** Ran `npm run build` to verify TypeScript types and Next.js production bundling.
- **Manual End-to-End Check:** Verified creating, renaming, formatting, refreshing, importing `.md`/`.txt` files, and switching between Aarav, Priya, and Rohan in the browser.
