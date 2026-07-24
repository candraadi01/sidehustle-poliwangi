import Image from "next/image";
import AdminActionButtons from "@/components/AdminActionButtons";
import ProfileAvatar from "@/components/ProfileAvatar";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function AdminVerificationsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, nim, program_study, cohort, avatar_url, submitted_at, verification_document_url")
    .eq("role", "student")
    .eq("verification_status", "pending")
    .order("submitted_at", { ascending: true });

  const requests = (data ?? []).map((profile) => ({
    id: profile.id,
    full_name: profile.full_name ?? "Mahasiswa",
    email: profile.email ?? "",
    nim: profile.nim ?? "—",
    program_study: profile.program_study ?? "—",
    cohort: profile.cohort ?? "—",
    avatar_url: profile.avatar_url ?? null,
    submitted_at: profile.submitted_at ?? null,
    verification_document_url: profile.verification_document_url ?? null,
  }));

  return (
    <section>
      <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Verifikasi mahasiswa</p>
      <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] sm:text-4xl sm:tracking-[-0.045em] text-slate-950">Antrean pemeriksaan identitas.</h1>
      <p className="mt-3 max-w-3xl leading-7 text-slate-500">Badge hanya aktif setelah admin menyetujui dokumen. Dokumen verifikasi tidak ditampilkan ke halaman publik.</p>

      {requests.length > 0 ? (
        <div className="mt-8 space-y-5">
          {requests.map((profile) => (
            <article key={profile.id} className="rounded-3xl border border-slate-200 bg-white p-6">
              <div className="grid gap-6 xl:grid-cols-[1fr_18rem]">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <ProfileAvatar src={profile.avatar_url} name={profile.full_name} size="sm" profileId={profile.id} />
                    <div>
                      <h2 className="text-xl font-black text-slate-950">{profile.full_name}</h2>
                      <p className="mt-1 text-xs text-slate-500">{profile.email}</p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-700">Menunggu</span>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
                    <p><strong className="block text-slate-900">NIM</strong>{profile.nim}</p>
                    <p><strong className="block text-slate-900">Program studi</strong>{profile.program_study}</p>
                    <p><strong className="block text-slate-900">Angkatan</strong>{profile.cohort}</p>
                    <p><strong className="block text-slate-900">Diajukan</strong>{profile.submitted_at ? formatDate(profile.submitted_at) : "—"}</p>
                  </div>

                  <div className="mt-5">
                    <AdminActionButtons userId={profile.id} profileName={profile.full_name} />
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  {profile.verification_document_url ? (
                    <a href={profile.verification_document_url} target="_blank" rel="noopener noreferrer" className="block">
                      <Image src={profile.verification_document_url} alt={`Bukti mahasiswa ${profile.full_name}`} width={720} height={480} className="h-52 w-full object-contain p-3" />
                      <p className="border-t border-slate-200 bg-white px-4 py-3 text-center text-xs font-black text-blue-700">Buka dokumen ukuran penuh</p>
                    </a>
                  ) : (
                    <div className="grid h-64 place-items-center p-6 text-center text-sm font-bold text-slate-400">Dokumen belum tersedia.</div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <h2 className="text-xl font-black text-slate-950">Tidak ada pengajuan yang menunggu.</h2>
          <p className="mt-2 text-sm text-slate-500">Pengajuan baru akan muncul di halaman ini secara otomatis.</p>
        </div>
      )}
    </section>
  );
}
