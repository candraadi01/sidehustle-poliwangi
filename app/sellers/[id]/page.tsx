import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import VerificationBadge from "@/components/VerificationBadge";
import ProfileAvatar from "@/components/ProfileAvatar";
import { createClient } from "@/lib/supabase/server";
import type { Product, PublicProfile } from "@/types/product";

export default async function SellerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: profileRow, error: profileError } = await supabase
    .from("public_profiles")
    .select("id, full_name, program_study, cohort, bio, whatsapp, instagram, avatar_url, verification_status")
    .eq("id", id)
    .maybeSingle();

  if (profileError || !profileRow) notFound();

  const profile: PublicProfile = {
    id: profileRow.id,
    email: "",
    full_name: profileRow.full_name || "Mahasiswa Poliwangi",
    program_study: profileRow.program_study || "Mahasiswa Poliwangi",
    cohort: profileRow.cohort || "—",
    bio: profileRow.bio || "Belum ada bio.",
    avatar_url: profileRow.avatar_url,
    whatsapp: profileRow.whatsapp,
    instagram: profileRow.instagram,
    verification_status: "verified",
  };

  const { data: productRows, error: productError } = await supabase
    .from("products")
    .select("*")
    .eq("user_id", id)
    .eq("listing_status", "published")
    .eq("moderation_status", "approved")
    .order("created_at", { ascending: false });

  if (productError) notFound();
  const products: Product[] = ((productRows ?? []) as Product[]).map((product) => ({
    ...product,
    owner: profile,
  }));

  return (
    <section className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
      <Link href="/#explore" className="text-sm font-black text-blue-600">← Kembali ke katalog</Link>
      <div className="mt-5 overflow-hidden rounded-2xl sm:mt-7 sm:rounded-3xl border border-slate-200 bg-white">
        <div className="grid gap-5 p-5 sm:gap-8 sm:p-8 lg:grid-cols-[auto_1fr_auto] lg:items-center">
          <ProfileAvatar src={profile.avatar_url} name={profile.full_name} size="lg" className="rounded-3xl border-4 border-blue-50" profileId={profile.id} />
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-black tracking-[-0.035em] sm:text-3xl sm:tracking-[-0.04em] text-slate-950">{profile.full_name}</h1>
              <VerificationBadge />
            </div>
            <p className="mt-2 font-bold text-blue-700">{profile.program_study} · Angkatan {profile.cohort}</p>
            <p className="mt-4 max-w-3xl leading-7 text-slate-600">{profile.bio}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:flex lg:flex-col">
            {profile.whatsapp && <a href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noreferrer" className="w-full rounded-xl bg-blue-600 px-5 py-3 text-center text-sm font-black text-white">WhatsApp</a>}
            {profile.instagram && <a href={`https://instagram.com/${profile.instagram}`} target="_blank" rel="noreferrer" className="w-full rounded-xl border border-slate-300 px-5 py-3 text-center text-sm font-black text-slate-700">Instagram</a>}
          </div>
        </div>
      </div>
      <div className="mt-9 sm:mt-12">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600">Listing aktif</p>
        <h2 className="mt-3 text-2xl font-black tracking-[-0.035em] sm:text-3xl sm:tracking-[-0.04em] text-slate-950">Produk dan layanan dari {profile.full_name.split(" ")[0]}</h2>
      </div>
      {products.length ? (
        <div className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Belum ada listing aktif.</div>
      )}
    </section>
  );
}
