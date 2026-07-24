import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const [pendingResult, verifiedResult, publishedResult, draftsResult] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("verification_status", "pending"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("verification_status", "verified").eq("role", "student"),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("listing_status", "published").eq("moderation_status", "approved"),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("listing_status", "draft"),
  ]);

  const pending = pendingResult.count ?? 0;
  const verified = verifiedResult.count ?? 0;
  const published = publishedResult.count ?? 0;
  const drafts = draftsResult.count ?? 0;

  return (
    <section>
      <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Dashboard admin</p>
      <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] sm:text-4xl sm:tracking-[-0.045em] text-slate-950">Kelola kepercayaan platform.</h1>
      <p className="mt-3 max-w-3xl leading-7 text-slate-500">Admin memverifikasi identitas mahasiswa dan menindak listing yang melanggar aturan tanpa mengelola transaksi pengguna.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-black uppercase tracking-[0.13em] text-slate-400">Menunggu verifikasi</p><p className="mt-4 text-4xl font-black text-slate-950">{pending}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-black uppercase tracking-[0.13em] text-slate-400">Mahasiswa terverifikasi</p><p className="mt-4 text-4xl font-black text-slate-950">{verified}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-black uppercase tracking-[0.13em] text-slate-400">Listing publik</p><p className="mt-4 text-4xl font-black text-slate-950">{published}</p></div>
        <div className="rounded-2xl bg-blue-950 p-5 text-white"><p className="text-xs font-black uppercase tracking-[0.13em] text-blue-300">Draft pengguna</p><p className="mt-4 text-4xl font-black">{drafts}</p></div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <Link href="/admin/verifications" className="rounded-3xl border border-amber-200 bg-amber-50 p-6 hover:shadow-sm"><p className="text-sm font-black text-amber-800">Periksa pengajuan terbaru</p><p className="mt-2 text-sm leading-6 text-slate-600">Bandingkan profil, NIM, program studi, dan dokumen bukti sebelum menyetujui.</p><p className="mt-5 text-sm font-black text-amber-700">Buka antrean →</p></Link>
        <Link href="/admin/listings" className="rounded-3xl border border-slate-200 bg-white p-6 hover:border-blue-300 hover:shadow-sm"><p className="text-sm font-black text-slate-950">Moderasi listing</p><p className="mt-2 text-sm leading-6 text-slate-500">Nonaktifkan listing yang melanggar aturan platform.</p><p className="mt-5 text-sm font-black text-blue-700">Kelola listing →</p></Link>
        <Link href="/admin/users" className="rounded-3xl border border-slate-200 bg-white p-6 hover:border-blue-300 hover:shadow-sm"><p className="text-sm font-black text-slate-950">Kelola pengguna</p><p className="mt-2 text-sm leading-6 text-slate-500">Lihat profil dan status verifikasi seluruh mahasiswa.</p><p className="mt-5 text-sm font-black text-blue-700">Lihat pengguna →</p></Link>
      </div>
    </section>
  );
}
