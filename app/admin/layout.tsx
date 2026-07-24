import { redirect } from "next/navigation";
import PortalSidebar from "@/components/PortalSidebar";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") redirect("/dashboard");

  const admin = {
    name: profile.full_name || "Admin SideHustle",
    email: profile.email || user.email || "",
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#eef3f9]">
      <div className="mx-auto grid max-w-[1500px] gap-4 px-3 py-4 sm:gap-5 sm:px-5 sm:py-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-6 lg:px-8 lg:py-8">
        <PortalSidebar mode="admin" admin={admin} />
        <main className="min-w-0 rounded-[1.25rem] border border-slate-200/80 bg-white p-4 shadow-[0_16px_50px_rgba(15,23,42,.05)] sm:rounded-[1.5rem] sm:p-6 lg:rounded-[1.75rem] lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
