import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (db) return db;

  const dbPath =
    process.env.DB_PATH || path.join(process.cwd(), "data", "ajaia-docs.db");

  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      owner_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS document_shares (
      id TEXT PRIMARY KEY,
      document_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE (document_id, user_id),
      FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  seedDemoData(db);
  return db;
}

export function resetDbForTests(): void {
  if (db) {
    db.close();
    db = null;
  }
}

function seedDemoData(conn: DatabaseSync): void {
  const row = conn.prepare("SELECT COUNT(*) as count FROM users").get() as {
    count: number;
  };
  if (row.count > 0) return;

  const addUser = conn.prepare(
    "INSERT INTO users (id, name, email) VALUES (?, ?, ?)"
  );
  addUser.run("user-aarav", "Aarav Sharma", "aarav@ajaia.dev");
  addUser.run("user-priya", "Priya Patel", "priya@ajaia.dev");
  addUser.run("user-rohan", "Rohan Verma", "rohan@ajaia.dev");

  const now = new Date().toISOString();
  const addDoc = conn.prepare(
    "INSERT INTO documents (id, title, content, owner_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
  );

  addDoc.run(
    "doc-welcome",
    "Q1 Product Roadmap",
    "<h1>Q1 Product Roadmap</h1><p>Welcome to <strong>Ajaia Docs</strong>. This is a shared document.</p><h2>Priorities</h2><ul><li><p>Rich-text editing</p></li><li><p>File import (.txt and .md)</p></li><li><p>Simple document sharing</p></li></ul>",
    "user-aarav",
    now,
    now
  );

  addDoc.run(
    "doc-notes",
    "Onboarding Checklist",
    "<h1>Onboarding Checklist</h1><p>Steps for new team members:</p><ol><li><p>Clone the repo</p></li><li><p>Run <strong>npm install</strong> and <strong>npm run dev</strong></p></li></ol>",
    "user-priya",
    now,
    now
  );

  conn
    .prepare(
      "INSERT INTO document_shares (id, document_id, user_id, created_at) VALUES (?, ?, ?, ?)"
    )
    .run("share-1", "doc-welcome", "user-priya", now);
}
