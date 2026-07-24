"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ListingStatus, ModerationStatus } from "@/types/product";

type Props = {
  productId: string;
  currentStatus: ListingStatus;
  moderationStatus: ModerationStatus;
};

type RunningAction = "moderation" | "delete" | null;

export default function AdminListingAction({ productId, currentStatus, moderationStatus }: Props) {
  const router = useRouter();
  const [runningAction, setRunningAction] = useState<RunningAction>(null);
  const [error, setError] = useState<string | null>(null);

  const isBlocked = moderationStatus === "blocked";
  const canModerate = currentStatus === "published" || isBlocked;

  async function moderateListing() {
    const action = isBlocked ? "restore" : "block";
    const confirmation = isBlocked
      ? "Aktifkan kembali listing ini dan tampilkan ke katalog publik?"
      : "Nonaktifkan listing ini? Listing tidak akan tampil di katalog publik, tetapi tetap terlihat dan terkunci di dashboard pemilik.";

    if (!window.confirm(confirmation)) return;

    setRunningAction("moderation");
    setError(null);

    try {
      const response = await fetch("/api/admin/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, action }),
      });

      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Moderasi listing gagal.");
      router.refresh();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Moderasi listing gagal.");
    } finally {
      setRunningAction(null);
    }
  }

  async function deleteListing() {
    if (!window.confirm("Hapus listing ini secara permanen? Data Supabase dan seluruh gambarnya di Cloudinary akan dihapus. Listing juga akan hilang dari dashboard pemilik. Tindakan ini tidak dapat dibatalkan.")) return;

    setRunningAction("delete");
    setError(null);

    try {
      const response = await fetch("/api/admin/listings", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Penghapusan listing gagal.");
      router.refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Penghapusan listing gagal.");
    } finally {
      setRunningAction(null);
    }
  }

  return (
    <div className="lg:text-right">
      <div className="flex flex-wrap gap-2 lg:justify-end">
        {canModerate && (
          <button
            type="button"
            onClick={moderateListing}
            disabled={runningAction !== null}
            className={`rounded-xl px-4 py-3 text-sm font-black disabled:cursor-not-allowed disabled:opacity-60 ${isBlocked ? "border border-emerald-200 text-emerald-700 hover:bg-emerald-50" : "border border-amber-200 text-amber-700 hover:bg-amber-50"}`}
          >
            {runningAction === "moderation" ? "Memproses..." : isBlocked ? "Aktifkan kembali" : "Nonaktifkan"}
          </button>
        )}

        <button
          type="button"
          onClick={deleteListing}
          disabled={runningAction !== null}
          className="rounded-xl border border-red-200 px-4 py-3 text-sm font-black text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {runningAction === "delete" ? "Menghapus..." : "Hapus permanen"}
        </button>
      </div>
      {error && <p className="mt-2 max-w-sm text-xs font-bold text-red-600">{error}</p>}
    </div>
  );
}
