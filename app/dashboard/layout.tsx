import { redirect } from "next/navigation";
import PortalSidebar from "@/components/PortalSidebar";
import { createClient } from "@/lib/supabase/server";
import type { PublicProfile, VerificationStatus } from "@/types/product";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data } = await supabase
    .from("profiles")
    .select("id, email, full_name, nim, program_study, cohort, bio, whatsapp, instagram, avatar_url, verification_status, role, submitted_at, verified_at, rejection_reason")
    .eq("id", user.id)
    .single();

  if (data?.role === "admin") redirect("/admin");

  const profile: PublicProfile = {
    id: user.id,
    email: data?.email ?? user.email ?? "",
    full_name: data?.full_name ?? user.email?.split("@")[0] ?? "Mahasiswa",
    nim: data?.nim ?? "",
    program_study: data?.program_study ?? "Profil belum lengkap",
    cohort: data?.cohort ?? "—",
    bio: data?.bio ?? "",
    avatar_url: data?.avatar_url ?? null,
    whatsapp: data?.whatsapp ?? null,
    instagram: data?.instagram ?? null,
    verification_status: (data?.verification_status ?? "unverified") as VerificationStatus,
    verification_note: data?.rejection_reason ?? null,
    submitted_at: data?.submitted_at ?? null,
    verified_at: data?.verified_at ?? null,
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#f3f6fb]">
      <div className="mx-auto grid max-w-[1500px] gap-4 px-3 py-4 sm:gap-5 sm:px-5 sm:py-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-6 lg:px-8 lg:py-8">
        <PortalSidebar mode="student" profile={profile} />
        <main className="min-w-0 rounded-[1.25rem] border border-slate-200/80 bg-white p-4 shadow-[0_16px_50px_rgba(15,23,42,.05)] sm:rounded-[1.5rem] sm:p-6 lg:rounded-[1.75rem] lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
