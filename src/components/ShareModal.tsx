"use client";

import { useEffect, useState } from "react";
import { X, UserPlus, Trash2 } from "lucide-react";
import type { ShareItem, User } from "@/lib/documents";

interface ShareModalProps {
  documentId: string;
  documentTitle: string;
  currentUserId: string;
  users: User[];
  onClose: () => void;
}

export default function ShareModal({
  documentId,
  documentTitle,
  currentUserId,
  users,
  onClose,
}: ShareModalProps) {
  const otherUsers = users.filter((u) => u.id !== currentUserId);
  const [selectedUserId, setSelectedUserId] = useState(
    otherUsers[0]?.id ?? ""
  );
  const [shares, setShares] = useState<ShareItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadShares() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/documents/${documentId}/share`, {
          headers: { "x-user-id": currentUserId },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load shares");
        if (active) setShares(Array.isArray(data.shares) ? data.shares : []);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load shares");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadShares();
    return () => {
      active = false;
    };
  }, [documentId, currentUserId]);

  async function handleShare(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUserId) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/documents/${documentId}/share`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUserId,
        },
        body: JSON.stringify({ userId: selectedUserId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to share document");
      setShares(Array.isArray(data.shares) ? data.shares : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to share document");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRevoke(targetUserId: string) {
    setError(null);
    try {
      const res = await fetch(
        `/api/documents/${documentId}/share?userId=${encodeURIComponent(
          targetUserId
        )}`,
        {
          method: "DELETE",
          headers: { "x-user-id": currentUserId },
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to revoke access");
      setShares(Array.isArray(data.shares) ? data.shares : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke access");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Share Document
            </h2>
            <p className="text-xs text-gray-500 truncate max-w-[300px]">
              {documentTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleShare} className="mb-5 flex gap-2">
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            {otherUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={submitting || !selectedUserId}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? "Sharing..." : "Share"}
          </button>
        </form>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
            People with access
          </h3>

          {loading ? (
            <p className="text-xs text-gray-500">Loading...</p>
          ) : shares.length === 0 ? (
            <p className="text-xs text-gray-500">
              Not shared with anyone yet.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100 rounded-md border border-gray-200">
              {shares.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-gray-800">{s.user_name}</p>
                    <p className="text-xs text-gray-500">{s.user_email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRevoke(s.user_id)}
                    className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    title="Remove access"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
