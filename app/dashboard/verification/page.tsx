import { redirect } from "next/navigation";
import VerificationPanel from "@/components/VerificationPanel";
import { createClient } from "@/lib/supabase/server";
import {
  VERIFICATION_STATUS_LABELS,
  type VerificationStatus,
} from "@/types/product";

type ProfileData = {
  full_name: string;
  nim: string;
  program_study: string;
  cohort: string;
  bio: string;
  verification_status: VerificationStatus;
  rejection_reason: string | null;
  submitted_at: string | null;
};

function profileIsComplete(profile: ProfileData) {
  return Boolean(
    profile.full_name.trim() &&
      profile.nim.trim() &&
      profile.program_study.trim() &&
      profile.cohort.trim() &&
      profile.bio.trim(),
  );
}

export default async function VerificationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, nim, program_study, cohort, bio, verification_status, rejection_reason, submitted_at, role")
    .eq("id", user.id)
    .single();

  if (error || !data) redirect("/dashboard/profile");
  if (data.role === "admin") redirect("/admin");

  const profile: ProfileData = {
    full_name: data.full_name ?? "",
    nim: data.nim ?? "",
    program_study: data.program_study ?? "",
    cohort: data.cohort ?? "",
    bio: data.bio ?? "",
    verification_status: (data.verification_status ?? "unverified") as VerificationStatus,
    rejection_reason: data.rejection_reason ?? null,
    submitted_at: data.submitted_at ?? null,
  };

  const status = profile.verification_status;

  return (
    <section>
      <div className="my-4 sm:my-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Verifikasi mahasiswa</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] text-slate-950 sm:text-4xl sm:tracking-[-0.045em]">Pastikan katalog diisi mahasiswa yang valid.</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-500">Verifikasi hanya membuktikan identitas mahasiswa. Badge tidak menjamin kualitas produk, layanan, atau transaksi.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="rounded-3xl bg-blue-950 p-6 text-white">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-300">Status saat ini</p>
          <p className="mt-3 text-2xl font-black">{VERIFICATION_STATUS_LABELS[status]}</p>
          <div className="mt-6 space-y-4 text-sm leading-6 text-blue-100/70">
            <p><strong className="text-white">Nama:</strong><br />{profile.full_name || "Belum diisi"}</p>
            <p><strong className="text-white">NIM:</strong><br />{profile.nim || "Belum diisi"}</p>
            <p><strong className="text-white">Program studi:</strong><br />{profile.program_study || "Belum diisi"}</p>
            <p><strong className="text-white">Angkatan:</strong><br />{profile.cohort || "Belum diisi"}</p>
          </div>
        </aside>

        <VerificationPanel
          status={status}
          rejectionReason={profile.rejection_reason}
          submittedAt={profile.submitted_at}
          profileComplete={profileIsComplete(profile)}
        />
      </div>
    </section>
  );
}
