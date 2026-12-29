"use client";

import { useEffect, useState } from "react";
import {
  FilePlus2,
  Upload,
  Share2,
  Save,
  Trash2,
  FileText,
  Users,
  Check,
} from "lucide-react";
import RichTextEditor from "@/components/RichTextEditor";
import ShareModal from "@/components/ShareModal";
import UploadModal from "@/components/UploadModal";
import type { DocumentItem, User } from "@/lib/documents";

export default function HomePage() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("<p></p>");
  const [dirty, setDirty] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showShare, setShowShare] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? null;
  const ownedDocs = documents.filter((d) => d.is_owner);
  const sharedDocs = documents.filter((d) => !d.is_owner);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.users) && data.users.length > 0) {
          setUsers(data.users);
          setCurrentUserId((prev) => {
            const exists = data.users.some((u: User) => u.id === prev);
            return exists ? prev : data.users[0].id;
          });
        }
      })
      .catch(() => setError("Could not load users."));
  }, []);

  async function loadDocuments(selectId?: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/documents", {
        headers: { "x-user-id": currentUserId },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load documents");

      const list: DocumentItem[] = data.documents;
      setDocuments(list);

      const next =
        list.find((d) => d.id === (selectId ?? activeDocId)) ?? list[0] ?? null;

      if (next) {
        setActiveDocId(next.id);
        setDraftTitle(next.title);
        setDraftContent(next.content);
        setDirty(false);
      } else {
        setActiveDocId(null);
        setDraftTitle("");
        setDraftContent("<p></p>");
        setDirty(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load documents");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!currentUserId) return;
    loadDocuments();
  }, [currentUserId]);

  function openDocument(doc: DocumentItem) {
    setActiveDocId(doc.id);
    setDraftTitle(doc.title);
    setDraftContent(doc.content);
    setDirty(false);
    setSavedNotice(false);
    setError(null);
  }

  async function handleNewDoc() {
    setError(null);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUserId,
        },
        body: JSON.stringify({ title: "Untitled Document", content: "<p></p>" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create document");
      await loadDocuments(data.document.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create document");
    }
  }

  async function handleSave() {
    if (!activeDoc) return;
    setSaving(true);
    setError(null);

    try {
      const res = await fetch(`/api/documents/${activeDoc.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUserId,
        },
        body: JSON.stringify({ title: draftTitle, content: draftContent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save document");

      setDocuments((prev) =>
        prev.map((d) => (d.id === data.document.id ? data.document : d))
      );
      setDraftTitle(data.document.title);
      setDirty(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save document");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(docId: string) {
    setError(null);
    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: "DELETE",
        headers: { "x-user-id": currentUserId },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete document");
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete document");
    }
  }

  return (
    <div className="flex h-screen flex-col bg-white text-gray-900">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-blue-600" />
          <span className="text-base font-semibold tracking-tight text-gray-900">
            Ajaia Docs
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            aria-label="Active User"
            value={currentUserId}
            onChange={(e) => {
              setCurrentUserId(e.target.value);
              setActiveDocId(null);
            }}
            className="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 focus:border-blue-500 focus:outline-none"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Import
          </button>

          <button
            type="button"
            onClick={handleNewDoc}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            New Document
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 shrink-0 overflow-y-auto border-r border-gray-200 bg-gray-50/60 p-3 space-y-6">
          <div>
            <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              My Documents ({ownedDocs.length})
            </div>

            {loading ? (
              <p className="px-2 text-xs text-gray-400">Loading...</p>
            ) : ownedDocs.length === 0 ? (
              <p className="px-2 text-xs text-gray-500">No documents yet.</p>
            ) : (
              <ul className="space-y-0.5">
                {ownedDocs.map((doc) => (
                  <li
                    key={doc.id}
                    className={`group flex items-center justify-between rounded-md px-2.5 py-1.5 text-sm ${
                      doc.id === activeDocId
                        ? "bg-blue-50 text-blue-700 font-medium"
                        : "text-gray-700 hover:bg-gray-200/60"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openDocument(doc)}
                      className="flex-1 truncate text-left"
                    >
                      {doc.id === activeDocId
                        ? draftTitle.trim() || "Untitled Document"
                        : doc.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(doc.id)}
                      className="ml-1 rounded p-1 text-gray-400 opacity-0 hover:text-red-600 group-hover:opacity-100"
                      title="Delete document"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              <Users className="h-3 w-3" />
              Shared with Me ({sharedDocs.length})
            </div>

            {loading ? (
              <p className="px-2 text-xs text-gray-400">Loading...</p>
            ) : sharedDocs.length === 0 ? (
              <p className="px-2 text-xs text-gray-500">Nothing shared yet.</p>
            ) : (
              <ul className="space-y-1">
                {sharedDocs.map((doc) => (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={() => openDocument(doc)}
                      className={`w-full rounded-md px-2.5 py-1.5 text-left ${
                        doc.id === activeDocId
                          ? "bg-blue-50 text-blue-700"
                          : "text-gray-700 hover:bg-gray-200/60"
                      }`}
                    >
                      <div className="truncate text-sm font-medium">
                        {doc.id === activeDocId
                        ? draftTitle.trim() || "Untitled Document"
                        : doc.title}
                      </div>
                      <div className="text-[11px] text-gray-500">
                        Owner: {doc.owner_name}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <main className="flex flex-1 flex-col overflow-hidden">
          {error && (
            <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          {!activeDoc ? (
            <div className="flex flex-1 flex-col items-center justify-center bg-gray-50 p-8 text-center">
              <FileText className="mb-2 h-8 w-8 text-gray-300" />
              <p className="text-sm font-medium text-gray-700">
                No document selected
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Create a new document or import a .txt / .md file.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 py-2.5">
                <div className="flex flex-1 items-center gap-2.5">
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => {
                      setDraftTitle(e.target.value);
                      setDirty(true);
                    }}
                    placeholder="Untitled Document"
                    className="w-full max-w-md rounded px-2 py-1 text-base font-semibold text-gray-900 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                  />
                  <span className="rounded bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                    {activeDoc.is_owner ? "Owner" : `Shared by ${activeDoc.owner_name}`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {savedNotice && (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
                      <Check className="h-3.5 w-3.5" />
                      Saved
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving || !dirty}
                    className="inline-flex items-center gap-1.5 rounded-md bg-gray-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-40"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : dirty ? "Save" : "Saved"}
                  </button>

                  {activeDoc.is_owner && (
                    <button
                      type="button"
                      onClick={() => setShowShare(true)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      Share
                    </button>
                  )}
                </div>
              </div>

              <RichTextEditor
                documentId={activeDoc.id}
                content={draftContent}
                onChange={(html) => {
                  setDraftContent(html);
                  setDirty(true);
                }}
              />
            </>
          )}
        </main>
      </div>

      {showShare && activeDoc && (
        <ShareModal
          documentId={activeDoc.id}
          documentTitle={activeDoc.title}
          currentUserId={currentUserId}
          users={users}
          onClose={() => setShowShare(false)}
        />
      )}

      {showUpload && (
        <UploadModal
          currentUserId={currentUserId}
          onUploaded={(doc) => {
            setShowUpload(false);
            loadDocuments(doc.id);
          }}
          onClose={() => setShowUpload(false)}
        />
      )}
    </div>
  );
}
