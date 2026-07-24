import ProfileAvatar from "@/components/ProfileAvatar";
import VerificationBadge from "@/components/VerificationBadge";
import { createClient } from "@/lib/supabase/server";
import type { VerificationStatus } from "@/types/product";
import { VERIFICATION_STATUS_LABELS } from "@/types/product";

type StudentProfile = {
  id: string;
  full_name: string;
  email: string;
  nim: string | null;
  program_study: string | null;
  cohort: string | null;
  avatar_url: string | null;
  verification_status: VerificationStatus;
};

function StatusBadge({ status }: { status: VerificationStatus }) {
  if (status === "verified") return <VerificationBadge compact />;

  const className =
    status === "pending"
      ? "bg-amber-100 text-amber-700"
      : status === "rejected"
        ? "bg-red-100 text-red-700"
        : status === "suspended"
          ? "bg-slate-200 text-slate-700"
          : "bg-slate-100 text-slate-600";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-black ${className}`}>
      {VERIFICATION_STATUS_LABELS[status]}
    </span>
  );
}

export default async function AdminUsersPage() {
  let profiles: StudentProfile[] = [];
  let loadError = "";

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, nim, program_study, cohort, avatar_url, verification_status")
    .eq("role", "student")
    .order("created_at", { ascending: false });

  if (error) {
    loadError = error.message;
  } else {
    profiles = (data ?? []).map((profile) => ({
      id: profile.id,
      full_name: profile.full_name || "Mahasiswa",
      email: profile.email || "—",
      nim: profile.nim ?? null,
      program_study: profile.program_study ?? null,
      cohort: profile.cohort ?? null,
      avatar_url: profile.avatar_url ?? null,
      verification_status: profile.verification_status as VerificationStatus,
    }));
  }

  return (
    <section>
      <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Manajemen pengguna</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black tracking-[-0.04em] sm:text-4xl sm:tracking-[-0.045em] text-slate-950">Daftar akun mahasiswa.</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">Data pada halaman ini diambil langsung dari tabel profiles Supabase.</p>
        </div>
        <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-black text-blue-700">
          {profiles.length} mahasiswa
        </span>
      </div>

      {loadError ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
          Data pengguna gagal dimuat: {loadError}
        </div>
      ) : profiles.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <h2 className="text-xl font-black text-slate-950">Belum ada akun mahasiswa.</h2>
          <p className="mt-2 text-sm text-slate-500">Akun baru akan muncul setelah pengguna melakukan registrasi.</p>
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <div className="hidden grid-cols-[1.3fr_1fr_.55fr_.8fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-slate-500 md:grid">
            <span>Mahasiswa</span>
            <span>Program studi</span>
            <span>Angkatan</span>
            <span>Status</span>
          </div>

          {profiles.map((profile) => (
            <div
              key={profile.id}
              className="grid gap-4 border-b border-slate-100 px-5 py-5 last:border-0 md:grid-cols-[1.3fr_1fr_.55fr_.8fr] md:items-center"
            >
              <div className="flex min-w-0 items-center gap-3">
                <ProfileAvatar src={profile.avatar_url} name={profile.full_name} size="sm" profileId={profile.id} />
                <div className="min-w-0">
                  <p className="truncate font-black text-slate-950">{profile.full_name}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{profile.email}</p>
                  <p className="mt-1 text-xs font-bold text-slate-400">NIM: {profile.nim || "Belum diisi"}</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.12em] text-slate-400 md:hidden">Program studi</p>
                <p className="mt-1 text-sm text-slate-600 md:mt-0">{profile.program_study || "Belum diisi"}</p>
              </div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.12em] text-slate-400 md:hidden">Angkatan</p>
                <p className="mt-1 text-sm font-bold text-slate-700 md:mt-0">{profile.cohort || "—"}</p>
              </div>

              <div>
                <p className="mb-1 text-[10px] font-black uppercase tracking-[0.12em] text-slate-400 md:hidden">Status</p>
                <StatusBadge status={profile.verification_status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
