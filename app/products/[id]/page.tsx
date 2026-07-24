import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatRupiah } from "@/lib/format";
import type { Product } from "@/types/product";
import { AVAILABILITY_LABELS, PRICE_TYPE_LABELS } from "@/types/product";
import ProductGallery from "@/components/ProductGallery";
import VerificationBadge from "@/components/VerificationBadge";
import ProfileAvatar from "@/components/ProfileAvatar";

function priceText(product: Product) {
  if (product.price_type === "contact") return "Hubungi pemilik";
  if (product.price_type === "free") return "Gratis";
  return formatRupiah(product.price);
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("listing_status", "published")
    .eq("moderation_status", "approved")
    .single();

  if (error || !data) notFound();

  const { data: owner, error: ownerError } = await supabase
    .from("public_profiles")
    .select("id, full_name, program_study, cohort, bio, whatsapp, instagram, avatar_url, verification_status")
    .eq("id", data.user_id)
    .maybeSingle();

  if (ownerError || !owner) notFound();

  const product: Product = {
    ...(data as Product),
    owner: {
      id: owner.id,
      email: "",
      full_name: owner.full_name || "Mahasiswa Poliwangi",
      program_study: owner.program_study || "Mahasiswa Poliwangi",
      cohort: owner.cohort || "—",
      bio: owner.bio || "",
      avatar_url: owner.avatar_url,
      whatsapp: owner.whatsapp,
      instagram: owner.instagram,
      verification_status: "verified",
    },
  };

  const contactWhatsapp = product.contact_whatsapp || product.owner?.whatsapp;
  const contactInstagram = product.contact_instagram || product.owner?.instagram;

  const availability = product.availability_status ?? (product.stock > 0 ? "available" : "unavailable");
  const availabilityClass = availability === "available" ? "text-emerald-600" : availability === "limited" ? "text-amber-600" : "text-slate-400";
  const dotClass = availability === "available" ? "bg-emerald-500" : availability === "limited" ? "bg-amber-500" : "bg-slate-300";

  return (
    <section className="mx-auto flex max-w-7xl flex-col px-3 py-4 sm:px-6 sm:py-5 lg:min-h-[calc(100vh-88px)] lg:px-8 lg:py-2">
      <Link href="/#explore" className="text-sm font-black text-blue-600 hover:text-blue-700 lg:-ml-5">← Kembali ke katalog</Link>
      <div className="mt-3 grid gap-4 sm:mt-4 sm:gap-5 lg:h-[clamp(540px,calc(100vh-150px),650px)] lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch">
        <ProductGallery name={product.name} coverUrl={product.image_url} gallery={product.gallery ?? []} />
        <div className="flex h-full flex-col rounded-[1.35rem] border border-slate-200 bg-white p-4 sm:rounded-[1.6rem] sm:p-5 lg:rounded-[1.8rem] lg:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-black uppercase tracking-[0.08em] text-blue-700">{product.category}</span><span className={`flex items-center gap-2 text-xs font-black ${availabilityClass}`}><span className={`h-2 w-2 rounded-full ${dotClass}`} />{AVAILABILITY_LABELS[availability]}</span></div>
          <h1 className="mt-4 break-words text-3xl font-black leading-[1.08] tracking-[-0.04em] text-slate-950 sm:text-[2.35rem] lg:text-[2.7rem] xl:text-[2.9rem]">{product.name}</h1>
          <p className="mt-3 text-sm font-bold text-slate-400">{PRICE_TYPE_LABELS[product.price_type ?? "starting_from"]}</p>
          <p className="mt-1 text-3xl font-black tracking-[-0.03em] text-slate-950 sm:text-[2.5rem]">{priceText(product)}</p>

          <div className="mt-4 grid gap-4 border-y border-slate-200 py-3.5 md:grid-cols-3">
            <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">Ketersediaan</p><p title={product.availability_note || `${product.stock} stok/slot`} className="mt-1 line-clamp-3 break-words [overflow-wrap:anywhere] font-black text-slate-950">{product.availability_note || `${product.stock} stok/slot`}</p></div>
            <div><p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">Lokasi</p><p className="mt-1 break-words [overflow-wrap:anywhere] font-black text-slate-950">{product.location || "Hubungi pemilik"}</p></div>
            <div><p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">Dipublikasikan</p><p className="mt-1 break-words [overflow-wrap:anywhere] font-black text-slate-950">{formatDate(product.created_at)}</p></div>
          </div>

          <div className="mt-4 min-w-0"><p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">Tentang listing</p><p className="mt-2 break-words leading-7 text-slate-600">{product.description}</p></div>

          {product.owner && (
            <div className="mt-4 rounded-2xl bg-blue-950 p-4 text-white">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-300">Pemilik listing</p>
              <div className="mt-3 flex min-w-0 items-center gap-3">
                <ProfileAvatar src={product.owner.avatar_url} name={product.owner.full_name} size="md" className="border-blue-300/30" profileId={product.owner.id} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><Link href={`/sellers/${product.owner.id}`} className="break-words text-base font-black hover:text-blue-200 sm:text-lg">{product.owner.full_name}</Link>{product.owner.verification_status === "verified" && <VerificationBadge />}</div>
                  <p className="mt-1 break-words text-sm font-bold text-blue-100/80">{product.owner.program_study} · Angkatan {product.owner.cohort}</p>
                </div>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-400">Identitas mahasiswa telah diperiksa admin. Verifikasi tidak menjamin kualitas produk, layanan, atau transaksi.</p>
              <Link href={`/sellers/${product.owner.id}`} className="mt-3 inline-flex text-sm font-black text-blue-300 hover:text-white">Lihat profil mahasiswa →</Link>
            </div>
          )}

          <div className="mt-auto pt-3">
          {contactWhatsapp ? (
            <a href={`https://wa.me/${contactWhatsapp}?text=${encodeURIComponent(`Halo, saya tertarik dengan "${product.name}" yang dipublikasikan di SideHustle Poliwangi.`)}`} target="_blank" rel="noopener noreferrer" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-black text-white hover:bg-blue-700">Hubungi melalui WhatsApp</a>
          ) : contactInstagram ? (
            <a href={`https://instagram.com/${contactInstagram}`} target="_blank" rel="noopener noreferrer" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-black text-white hover:bg-blue-700">Hubungi melalui Instagram</a>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-3.5 text-center text-sm font-bold text-slate-400">Pemilik belum mencantumkan kontak.</p>
          )}
          {contactWhatsapp && contactInstagram && <a href={`https://instagram.com/${contactInstagram}`} target="_blank" rel="noopener noreferrer" className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-black text-slate-700 hover:border-slate-950">Lihat Instagram</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
