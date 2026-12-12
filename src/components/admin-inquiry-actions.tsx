"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminInquiryActions({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function setStatus(next: "new" | "read" | "archived") {
    setBusy(true);
    await fetch(`/api/admin/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    router.refresh();
    setBusy(false);
  }

  async function remove() {
    if (!window.confirm("Delete this inquiry?")) return;
    setBusy(true);
    await fetch(`/api/admin/inquiries/${id}`, { method: "DELETE" });
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {status === "new" ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => setStatus("read")}
          className="rounded-lg border border-ink-900/15 px-2.5 py-1 font-medium text-teal-700 hover:bg-sand-100 disabled:opacity-50"
        >
          Mark read
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => setStatus("new")}
          className="rounded-lg border border-ink-900/15 px-2.5 py-1 font-medium text-ink-700 hover:bg-sand-100 disabled:opacity-50"
        >
          Mark unread
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={remove}
        className="rounded-lg border border-red-200 px-2.5 py-1 font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
      >
        Delete
      </button>
    </div>
  );
}
