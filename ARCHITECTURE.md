# Architecture Note — Ajaia Docs

## Goal & Prioritization
Given a 4–6 hour delivery constraint, I prioritized **end-to-end reliability, clean access control, and a coherent editing experience** over complex real-time synchronization.

### What Was Prioritized
1. **Reliable Rich-Text Editing (`TipTap`):** Used TipTap (ProseMirror) with StarterKit + Underline for clean HTML persistence, headings, lists, bold, italic, and underline.
2. **Relational Persistence (`SQLite`):** Used Node's built-in `node:sqlite` with `users`, `documents`, and `document_shares` tables and foreign keys. Keeps local setup zero-config.
3. **Server-Side Access Control:** Every API route checks the active user (`x-user-id`) and verifies document ownership or share access before reading, updating, or sharing.

## Intentional Scope Cuts & Tradeoffs
- **Simulated User Switcher instead of Full OAuth:** Lets reviewers test Owner and Shared flows in seconds without creating accounts. In production, `getRequestUser()` in `src/lib/request-user.ts` would be replaced with session/JWT auth.
- **Explicit Save instead of Real-Time CRDTs:** Real-time multi-cursor co-editing (Yjs/WebSockets) was intentionally deprioritized to focus on core CRUD, persistence, file import, and sharing.
- **`.txt` and `.md` Import (max 1 MB):** Focused on safe, reliable text and Markdown import rather than heavy binary `.docx` parsing.
- **Basic Sharing (Owner + Shared Access):** Kept sharing simple rather than building role-based permission tiers, focusing on clear ownership and access control.

## Current Status & Next Steps (With 2–4 More Hours)
- **Working:** Document creation, renaming, rich-text editing, save/reopen, `.txt`/`.md` import, sharing, SQLite persistence, and automated tests.
- **Next 2–4 Hours:**
  1. Move storage to hosted Postgres (Neon/Supabase) for multi-instance serverless deployments.
  2. Add debounced autosave and `.docx` import support.
  3. Add role-based sharing permissions (viewer vs. editor) and Markdown/PDF export.
