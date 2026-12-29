import crypto from "node:crypto";
import { getDb } from "./db";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  content: string;
  owner_id: string;
  owner_name: string;
  created_at: string;
  updated_at: string;
  is_owner: boolean;
}

export interface ShareItem {
  id: string;
  document_id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  created_at: string;
}

export function listUsers(): User[] {
  const db = getDb();
  return db
    .prepare("SELECT id, name, email FROM users ORDER BY name ASC")
    .all() as any[];
}

export function getUserById(userId: string): User | null {
  if (!userId) return null;
  const db = getDb();
  const user = db
    .prepare("SELECT id, name, email FROM users WHERE id = ?")
    .get(userId) as any;
  return user || null;
}

export function listDocumentsForUser(userId: string): DocumentItem[] {
  const db = getDb();

  const owned = db
    .prepare(
      `SELECT d.id, d.title, d.content, d.owner_id, u.name as owner_name,
              d.created_at, d.updated_at, 1 as is_owner
       FROM documents d
       JOIN users u ON d.owner_id = u.id
       WHERE d.owner_id = ?
       ORDER BY d.updated_at DESC`
    )
    .all(userId) as any[];

  const shared = db
    .prepare(
      `SELECT d.id, d.title, d.content, d.owner_id, u.name as owner_name,
              d.created_at, d.updated_at, 0 as is_owner
       FROM document_shares s
       JOIN documents d ON s.document_id = d.id
       JOIN users u ON d.owner_id = u.id
       WHERE s.user_id = ?
       ORDER BY d.updated_at DESC`
    )
    .all(userId) as any[];

  return [...owned, ...shared].map((doc) => ({
    ...doc,
    is_owner: Boolean(doc.is_owner),
  }));
}

export function getDocumentForUser(
  documentId: string,
  userId: string
): DocumentItem | null {
  const db = getDb();

  const doc = db
    .prepare(
      `SELECT d.id, d.title, d.content, d.owner_id, u.name as owner_name,
              d.created_at, d.updated_at
       FROM documents d
       JOIN users u ON d.owner_id = u.id
       WHERE d.id = ?`
    )
    .get(documentId) as any;

  if (!doc) return null;
  if (doc.owner_id === userId) return { ...doc, is_owner: true };

  const share = db
    .prepare(
      "SELECT id FROM document_shares WHERE document_id = ? AND user_id = ?"
    )
    .get(documentId, userId);

  return share ? { ...doc, is_owner: false } : null;
}

export function createDocument(input: {
  title: string;
  content?: string;
  ownerId: string;
}): DocumentItem {
  const db = getDb();
  const id = `doc-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const title = input.title.trim() || "Untitled Document";
  const content = input.content || "<p></p>";

  db.prepare(
    "INSERT INTO documents (id, title, content, owner_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, title, content, input.ownerId, now, now);

  return getDocumentForUser(id, input.ownerId)!;
}

export function updateDocument(
  documentId: string,
  userId: string,
  updates: { title?: string; content?: string }
) {
  const existing = getDocumentForUser(documentId, userId);
  if (!existing) {
    return { ok: false as const, status: 404, error: "Document not found" };
  }

  const title =
    updates.title !== undefined
      ? updates.title.trim() || "Untitled Document"
      : existing.title;
  const content = updates.content ?? existing.content;
  const now = new Date().toISOString();

  getDb()
    .prepare(
      "UPDATE documents SET title = ?, content = ?, updated_at = ? WHERE id = ?"
    )
    .run(title, content, now, documentId);

  return { ok: true as const, document: getDocumentForUser(documentId, userId)! };
}

export function deleteDocument(documentId: string, userId: string) {
  const existing = getDocumentForUser(documentId, userId);
  if (!existing) {
    return { ok: false as const, status: 404, error: "Document not found" };
  }
  if (!existing.is_owner) {
    return { ok: false as const, status: 403, error: "Only owner can delete" };
  }

  getDb().prepare("DELETE FROM documents WHERE id = ?").run(documentId);
  return { ok: true as const };
}

export function listSharesForDocument(documentId: string, userId: string) {
  const doc = getDocumentForUser(documentId, userId);
  if (!doc) {
    return { ok: false as const, status: 404, error: "Document not found" };
  }

  const shares = getDb()
    .prepare(
      `SELECT s.id, s.document_id, s.user_id, u.name as user_name,
              u.email as user_email, s.created_at
       FROM document_shares s
       JOIN users u ON s.user_id = u.id
       WHERE s.document_id = ?
       ORDER BY u.name ASC`
    )
    .all(documentId) as any[];

  return { ok: true as const, shares };
}

export function shareDocument(
  documentId: string,
  ownerId: string,
  targetUserId: string
) {
  const doc = getDocumentForUser(documentId, ownerId);
  if (!doc) {
    return { ok: false as const, status: 404, error: "Document not found" };
  }
  if (!doc.is_owner) {
    return { ok: false as const, status: 403, error: "Only owner can share" };
  }
  if (targetUserId === ownerId) {
    return { ok: false as const, status: 400, error: "Cannot share with self" };
  }
  if (!getUserById(targetUserId)) {
    return { ok: false as const, status: 404, error: "User not found" };
  }

  const db = getDb();
  const existing = db
    .prepare(
      "SELECT id FROM document_shares WHERE document_id = ? AND user_id = ?"
    )
    .get(documentId, targetUserId);

  if (!existing) {
    db.prepare(
      "INSERT INTO document_shares (id, document_id, user_id, created_at) VALUES (?, ?, ?, ?)"
    ).run(
      `share-${crypto.randomUUID().slice(0, 8)}`,
      documentId,
      targetUserId,
      new Date().toISOString()
    );
  }

  return listSharesForDocument(documentId, ownerId);
}

export function revokeShare(
  documentId: string,
  ownerId: string,
  targetUserId: string
) {
  const doc = getDocumentForUser(documentId, ownerId);
  if (!doc) {
    return { ok: false as const, status: 404, error: "Document not found" };
  }
  if (!doc.is_owner) {
    return { ok: false as const, status: 403, error: "Only owner can revoke" };
  }

  getDb()
    .prepare(
      "DELETE FROM document_shares WHERE document_id = ? AND user_id = ?"
    )
    .run(documentId, targetUserId);

  return listSharesForDocument(documentId, ownerId);
}
