import { redirect } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { createClient } from "@/lib/supabase/server";
import type { VerificationStatus } from "@/types/product";

export default async function NewProductPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("verification_status, role")
    .eq("id", user.id)
    .single();

  if (profile?.role === "admin") redirect("/admin");

  const verificationStatus = (profile?.verification_status ?? "unverified") as VerificationStatus;
  const canPublish = verificationStatus === "verified";

  return (
    <section>
      <div className="my-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Buat listing</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] text-slate-950 sm:text-4xl sm:tracking-[-0.045em]">Tampilkan usaha atau keahlianmu.</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-500">Produk dan jasa menggunakan satu format listing. Simpan sebagai draft kapan saja, lalu publikasikan setelah akun diverifikasi admin.</p>
      </div>
      <ProductForm mode="create" canPublish={canPublish} verificationStatus={verificationStatus} />
    </section>
  );
}
