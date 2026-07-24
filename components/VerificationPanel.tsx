"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { VerificationStatus } from "@/types/product";

const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;
const ALLOWED_DOCUMENT_TYPES = ["image/jpeg", "image/png", "image/webp"];

type Props = {
  status: VerificationStatus;
  rejectionReason?: string | null;
  submittedAt?: string | null;
  profileComplete: boolean;
};

function formatSubmittedAt(value?: string | null) {
  if (!value) return null;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function VerificationPanel({
  status,
  rejectionReason,
  submittedAt,
  profileComplete,
}: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function changeFile(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;
    setMessage(null);
    setError(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (!ALLOWED_DOCUMENT_TYPES.includes(selectedFile.type)) {
      setFile(null);
      event.target.value = "";
      setError("Gunakan foto JPG, PNG, atau WebP.");
      return;
    }

    if (selectedFile.size > MAX_DOCUMENT_SIZE) {
      setFile(null);
      event.target.value = "";
      setError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setFile(selectedFile);
  }

  async function submit() {
    if (!file) {
      setError("Pilih foto KTM atau bukti mahasiswa terlebih dahulu.");
      return;
    }

    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData();
    formData.set("document", file);

    try {
      const response = await fetch("/api/verification", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as { error?: string; message?: string };

      if (!response.ok) {
        throw new Error(result.error ?? "Pengajuan verifikasi gagal dikirim.");
      }

      setMessage(result.message ?? "Pengajuan verifikasi berhasil dikirim.");
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Pengajuan verifikasi gagal dikirim.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (status === "verified") {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-emerald-700">Verifikasi selesai</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Identitas mahasiswa telah disetujui admin.</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">Badge mahasiswa terverifikasi aktif dan kamu dapat mempublikasikan listing ke katalog.</p>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-amber-700">Menunggu pemeriksaan admin</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Bukti mahasiswa sudah dikirim.</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">Selama proses pemeriksaan, kamu dapat membuat dan mengedit draft tetapi belum dapat mempublikasikannya.</p>
        {submittedAt && <p className="mt-4 text-xs font-bold text-amber-800">Dikirim: {formatSubmittedAt(submittedAt)}</p>}
      </div>
    );
  }

  if (status === "suspended") {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-rose-700">Akun ditangguhkan</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Publikasi listing sedang dinonaktifkan.</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">Hubungi admin SideHustle Poliwangi untuk meminta peninjauan akun.</p>
      </div>
    );
  }

  if (!profileComplete) {
    return (
      <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-700">Profil belum lengkap</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Lengkapi profil sebelum mengajukan verifikasi.</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">Nama, NIM, program studi, angkatan, dan bio harus terisi agar admin dapat memeriksa identitasmu.</p>
        <Button asChild className="mt-5"><Link href="/dashboard/profile">Lengkapi profil</Link></Button>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      {status === "rejected" && (
        <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-rose-700">Pengajuan sebelumnya ditolak</p>
          <p className="mt-2 text-sm leading-6 text-slate-700">{rejectionReason || "Bukti mahasiswa belum dapat diverifikasi. Silakan unggah foto yang lebih jelas."}</p>
        </div>
      )}

      <p className="text-sm font-black text-slate-950">Unggah bukti mahasiswa</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">Gunakan foto KTM atau bukti aktif mahasiswa yang menampilkan nama dan identitas dengan jelas. Dokumen ini tidak ditampilkan kepada publik.</p>

      {message && <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">{message}</div>}
      {error && <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">{error}</div>}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={changeFile}
        className="mt-5 w-full overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-xs file:font-black file:text-white sm:px-4 sm:py-4 sm:text-sm sm:file:mr-4 sm:file:px-4 sm:file:text-sm"
      />
      <p className="mt-2 text-xs text-slate-400">JPG, PNG, atau WebP. Maksimal 5 MB.</p>
      {file && <p className="mt-3 text-sm font-bold text-slate-700">File dipilih: {file.name}</p>}

      <Button type="button" onClick={submit} disabled={loading || !file} className="mt-5">
        {loading ? "Mengunggah dan mengirim..." : status === "rejected" ? "Ajukan ulang verifikasi" : "Ajukan verifikasi"}
      </Button>
    </div>
  );
}
