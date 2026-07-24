import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { createClient } from "@/lib/supabase/server";
import type { Product, VerificationStatus } from "@/types/product";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("verification_status, role")
    .eq("id", user.id)
    .single();

  if (profile?.role === "admin") redirect("/admin");

  const verificationStatus = (profile?.verification_status ?? "unverified") as VerificationStatus;
  const canPublish = verificationStatus === "verified";

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) notFound();
  const product = data as Product;

  if (product.moderation_status === "blocked") {
    return (
      <section className="py-8">
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-red-700">Dinonaktifkan admin</p>
          <h1 className="mt-3 text-2xl font-black tracking-[-0.035em] sm:text-3xl sm:tracking-[-0.04em] text-slate-950">Listing ini tidak dapat diedit.</h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-600">{product.moderation_reason || "Listing sedang dinonaktifkan oleh admin."} Listing tetap tersimpan di dashboard sebagai riwayat, tetapi tidak tampil di katalog publik.</p>
          <Link href="/dashboard#my-listings" className="mt-6 inline-flex rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-slate-800">Kembali ke Listing Saya</Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="my-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Edit listing</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] sm:text-4xl sm:tracking-[-0.045em] text-slate-950">Perbarui informasi listing.</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-500">Atur harga, ketersediaan, deskripsi, kategori, kontak, dan status publikasi.</p>
      </div>
      <ProductForm mode="edit" product={product} canPublish={canPublish} verificationStatus={verificationStatus} />
    </section>
  );
}
