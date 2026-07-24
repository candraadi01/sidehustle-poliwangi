import { redirect } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";
import VerificationBadge from "@/components/VerificationBadge";
import { createClient } from "@/lib/supabase/server";
import type { PublicProfile, VerificationStatus } from "@/types/product";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, nim, program_study, cohort, bio, whatsapp, instagram, avatar_url, verification_status, submitted_at, verified_at, rejection_reason")
    .eq("id", user.id)
    .single();

  if (error || !data) redirect("/dashboard");

  const profile: PublicProfile = {
    id: data.id,
    email: data.email ?? user.email ?? "",
    full_name: data.full_name ?? "",
    nim: data.nim ?? "",
    program_study: data.program_study ?? "",
    cohort: data.cohort ?? "",
    bio: data.bio ?? "",
    avatar_url: data.avatar_url ?? null,
    whatsapp: data.whatsapp ?? null,
    instagram: data.instagram ?? null,
    verification_status: data.verification_status as VerificationStatus,
    verification_note: data.rejection_reason ?? null,
    submitted_at: data.submitted_at ?? null,
    verified_at: data.verified_at ?? null,
  };

  return (
    <section>
      <div className="my-4 flex flex-wrap items-end justify-between gap-4 sm:my-8">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Profil mahasiswa</p>
          <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] text-slate-950 sm:text-4xl sm:tracking-[-0.045em]">Bangun identitas pemilik usaha.</h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-500">Profil publik membantu pengunjung mengenal mahasiswa di balik setiap listing.</p>
        </div>
        {profile.verification_status === "verified" && <VerificationBadge />}
      </div>
      <ProfileForm profile={profile} />
    </section>
  );
}
