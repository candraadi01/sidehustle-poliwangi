"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  userId?: string;
  profileName?: string;
  compact?: boolean;
};

export default function AdminActionButtons({ userId, profileName = "mahasiswa", compact = false }: Props) {
  const router = useRouter();
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState<"approved" | "rejected" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function review(decision: "approved" | "rejected") {
    if (!userId) return;
    if (decision === "rejected" && reason.trim().length < 5) {
      setError("Alasan penolakan minimal 5 karakter.");
      return;
    }

    setLoading(decision);
    setError(null);

    try {
      const response = await fetch("/api/admin/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, decision, reason }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Proses verifikasi gagal.");
      router.refresh();
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : "Proses verifikasi gagal.");
    } finally {
      setLoading(null);
    }
  }

  if (!userId) {
    return (
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${compact ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm"} rounded-lg bg-emerald-600 font-black text-white`}>Setujui</button>
        <button type="button" className={`${compact ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm"} rounded-lg border border-red-200 bg-white font-black text-red-700`}>Tolak</button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={loading !== null} onClick={() => review("approved")} className={`${compact ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm"} rounded-lg bg-emerald-600 font-black text-white hover:bg-emerald-700 disabled:opacity-60`}>
          {loading === "approved" ? "Memproses..." : "Setujui"}
        </button>
        <button type="button" disabled={loading !== null} onClick={() => setShowReject((current) => !current)} className={`${compact ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm"} rounded-lg border border-red-200 bg-white font-black text-red-700 hover:bg-red-50 disabled:opacity-60`}>
          Tolak
        </button>
      </div>

      {showReject && (
        <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 p-4">
          <label className="text-xs font-black uppercase tracking-[0.12em] text-red-700">Alasan penolakan {profileName}</label>
          <textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={3} maxLength={500} placeholder="Contoh: Foto KTM kurang jelas." className="mt-2 w-full rounded-xl border border-red-200 bg-white px-3 py-2 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100" />
          <button type="button" disabled={loading !== null} onClick={() => review("rejected")} className="mt-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-black text-white hover:bg-red-700 disabled:opacity-60">
            {loading === "rejected" ? "Memproses..." : "Konfirmasi penolakan"}
          </button>
        </div>
      )}

      {error && <p className="mt-3 text-sm font-bold text-red-600">{error}</p>}
    </div>
  );
}
