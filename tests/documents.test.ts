import { beforeEach, describe, expect, it } from "vitest";
import { resetDbForTests } from "@/lib/db";
import {
  createDocument,
  getDocumentForUser,
  listDocumentsForUser,
  revokeShare,
  shareDocument,
  updateDocument,
} from "@/lib/documents";
import { parseUploadedTextFile } from "@/lib/file-import";

describe("Ajaia Docs Core Logic", () => {
  beforeEach(() => {
    process.env.DB_PATH = ":memory:";
    resetDbForTests();
  });

  it("creates, reads, updates, and persists a document for the owner", () => {
    const created = createDocument({
      title: "Sprint Plan",
      content: "<p>Initial draft</p>",
      ownerId: "user-aarav",
    });

    expect(created.title).toBe("Sprint Plan");
    expect(created.is_owner).toBe(true);

    const updated = updateDocument(created.id, "user-aarav", {
      title: "Sprint Plan v2",
      content: "<h1>Sprint Plan</h1><p>Updated draft</p>",
    });

    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.document.title).toBe("Sprint Plan v2");
      expect(updated.document.content).toContain("<h1>Sprint Plan</h1>");
    }

    const reloaded = getDocumentForUser(created.id, "user-aarav");
    expect(reloaded?.title).toBe("Sprint Plan v2");
  });

  it("shares a document with another user and revokes access", () => {
    const doc = createDocument({
      title: "Design Spec",
      content: "<p>Spec body</p>",
      ownerId: "user-aarav",
    });

    expect(getDocumentForUser(doc.id, "user-rohan")).toBeNull();

    const shareRes = shareDocument(doc.id, "user-aarav", "user-rohan");
    expect(shareRes.ok).toBe(true);

    const rohanDocs = listDocumentsForUser("user-rohan");
    const sharedDoc = rohanDocs.find((d) => d.id === doc.id);
    expect(sharedDoc).toBeDefined();
    expect(sharedDoc?.is_owner).toBe(false);

    const rohanEdit = updateDocument(doc.id, "user-rohan", {
      content: "<p>Collaborated edit</p>",
    });
    expect(rohanEdit.ok).toBe(true);

    const nonOwnerRevoke = revokeShare(doc.id, "user-rohan", "user-priya");
    expect(nonOwnerRevoke.ok).toBe(false);

    revokeShare(doc.id, "user-aarav", "user-rohan");
    expect(getDocumentForUser(doc.id, "user-rohan")).toBeNull();
  });

  it("validates file types and converts .md and .txt files into HTML", () => {
    const invalid = parseUploadedTextFile("photo.png", "binary", 100);
    expect(invalid.ok).toBe(false);

    const tooLarge = parseUploadedTextFile("big.txt", "abc", 2 * 1024 * 1024);
    expect(tooLarge.ok).toBe(false);

    const md = parseUploadedTextFile("notes.md", "# Hello\n\n- Item 1", 20);
    expect(md.ok).toBe(true);
    if (md.ok) {
      expect(md.data.title).toBe("notes");
      expect(md.data.htmlContent).toContain("<h1>Hello</h1>");
      expect(md.data.htmlContent).toContain("<li>Item 1</li>");
    }

    const txt = parseUploadedTextFile("plain.txt", "Line 1\n<script>", 15);
    expect(txt.ok).toBe(true);
    if (txt.ok) {
      expect(txt.data.title).toBe("plain");
      expect(txt.data.htmlContent).toContain("&lt;script&gt;");
    }
  });
});
