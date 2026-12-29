# Ajaia Docs — Lightweight Collaborative Document Editor

A full-stack collaborative document editor built with **Next.js (App Router)**, **TypeScript**, **TipTap**, **Tailwind CSS**, and **SQLite (`node:sqlite`)**.

- **Live Demo:** https://ajaia-docs-21ud.onrender.com/
- **GitHub Repository:** https://github.com/Pralay2605Q/ajaia-docs

## Features

1. **Document Creation & Rich-Text Editing**
   - Create, rename, edit, save, and reopen documents.
   - Rich-text formatting: **Bold**, *Italic*, <u>Underline</u>, **Normal**, **Heading 1**, **Heading 2**, **Bulleted Lists**, and **Numbered Lists**.
2. **File Upload**
   - Import **`.txt`** or **`.md`** files (max **1 MB**) into a new editable document.
   - **Supported file types:** `.txt`, `.md` (up to 1 MB).
3. **Sharing**
   - Seeded demo accounts so reviewers can test sharing immediately:
     - **Aarav Sharma** (`aarav@ajaia.dev`)
     - **Priya Patel** (`priya@ajaia.dev`)
     - **Rohan Verma** (`rohan@ajaia.dev`)
   - Use the user dropdown in the top bar to switch accounts.
   - Owners can share documents with other users and revoke access.
   - Sidebar clearly separates **My Documents** (owned) and **Shared with Me** (shared, showing owner name).
4. **Persistence**
   - Stored in a local SQLite database (`data/ajaia-docs.db`) with `users`, `documents`, and `document_shares` tables.
   - Documents, formatting, and sharing data persist across page refreshes.

## Local Setup & Run Instructions

### Prerequisites
- **Node.js 22.5+** (uses Node's built-in `node:sqlite` module; no external database setup required)
- **npm**

### Commands
```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

```bash
# Run automated tests
npm test

# Production build
npm run build
npm start
```
