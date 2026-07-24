import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";
import { HUSTLE_CATEGORIES, type Product } from "@/types/product";

const categoryLabels: Record<string, string> = {
  "Makanan dan Minuman": "Makanan & Minuman",
  "Desain dan Kreatif": "Desain & Kreatif",
  "Fotografi dan Video": "Foto & Video",
  "Jasa Akademik": "Jasa Akademik",
  Teknologi: "Teknologi",
  "Fashion dan Kerajinan": "Fashion & Kriya",
  "Produk Digital": "Produk Digital",
  Lainnya: "Lainnya",
};

function CategoryIcon({ category }: { category: string }) {
  const iconClass = "h-7 w-7 fill-none stroke-current";
  const commonProps = { viewBox: "0 0 24 24", className: iconClass, strokeWidth: 1.8 };

  switch (category) {
    case "Semua":
      return <svg {...commonProps}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>;
    case "Desain dan Kreatif":
      return <svg {...commonProps}><path d="m14.7 5.3 4 4L8.4 19.6l-4.8.8.8-4.8L14.7 5.3Z" /><path d="m13 7 4 4M4 4h6M7 1v6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    case "Teknologi":
      return <svg {...commonProps}><path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    case "Fotografi dan Video":
      return <svg {...commonProps}><rect x="3" y="6" width="14" height="12" rx="3" /><path d="m17 10 4-2v8l-4-2M7 6l1.5-2h3L13 6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    case "Fashion dan Kerajinan":
      return <svg {...commonProps}><path d="M7 8V6a5 5 0 0 1 10 0v2M4 8h16l-1 13H5L4 8Z" strokeLinecap="round" strokeLinejoin="round" /><path d="M9 11v1M15 11v1" strokeLinecap="round" /></svg>;
    case "Produk Digital":
      return <svg {...commonProps}><path d="M6 3h9l3 3v15H6V3Z" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 3v4h4M9 13h6M9 17h4" strokeLinecap="round" /></svg>;
    case "Lainnya":
      return <svg {...commonProps}><circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" /></svg>;
    case "Makanan dan Minuman":
      return <svg {...commonProps}><path d="M6 3v8M3 3v5a3 3 0 0 0 6 0V3M6 11v10M15 3v18M15 3c3 1 5 4 5 8h-5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    case "Jasa Akademik":
      return <svg {...commonProps}><path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H11v17H7.5A3.5 3.5 0 0 0 4 22V5.5ZM20 5.5A3.5 3.5 0 0 0 16.5 2H13v17h3.5A3.5 3.5 0 0 1 20 22V5.5Z" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    default:
      return <svg {...commonProps}><path d="M12 3 9.5 8.5 4 11l5.5 2.5L12 19l2.5-5.5L20 11l-5.5-2.5L12 3Z" /><path d="m19 3 .8 1.7L21.5 5.5l-1.7.8L19 8l-.8-1.7-1.7-.8 1.7-.8L19 3Z" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
}

export default async function Home({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = params?.category ?? "Semua";
  const searchQuery = params?.q?.trim() ?? "";
  let products: Product[] = [];
  let error: { message: string } | null = null;

  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("*")
    .eq("listing_status", "published")
    .eq("moderation_status", "approved")
    .order("created_at", { ascending: false });

  if (activeCategory !== "Semua") query = query.eq("category", activeCategory);
  if (searchQuery) {
    const safeQuery = searchQuery.replace(/[,%()]/g, " ").trim();
    if (safeQuery) query = query.or(`name.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`);
  }

  const result = await query;
  const productRows = (result.data ?? []) as Product[];
  error = result.error;

  if (!error && productRows.length > 0) {
    const ownerIds = [...new Set(productRows.map((product) => product.user_id))];
    const ownerResult = await supabase
      .from("public_profiles")
      .select("id, full_name, program_study, cohort, bio, whatsapp, instagram, avatar_url, verification_status")
      .in("id", ownerIds);

    if (ownerResult.error) {
      error = ownerResult.error;
    } else {
      const ownerMap = new Map(
        (ownerResult.data ?? []).map((owner) => [
          owner.id,
          {
            id: owner.id,
            email: "",
            full_name: owner.full_name || "Mahasiswa Poliwangi",
            program_study: owner.program_study || "Mahasiswa Poliwangi",
            cohort: owner.cohort || "—",
            bio: owner.bio || "",
            avatar_url: owner.avatar_url,
            whatsapp: owner.whatsapp,
            instagram: owner.instagram,
            verification_status: "verified" as const,
          },
        ]),
      );

      products = productRows
        .map((product) => ({ ...product, owner: ownerMap.get(product.user_id) }))
        .filter((product) => Boolean(product.owner));
    }
  }

  return (
    <main className="overflow-hidden bg-[#f6f8fc] text-[#111827]">
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,80,128,.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,80,128,.045)_1px,transparent_1px)] bg-[size:40px_40px]" />
        <div className="absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-[#FFD500]/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 sm:py-20 lg:px-8 lg:py-28">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#FFD500]" />
            Poliwangi Student Hub
          </div>
          <h1 className="mx-auto mt-6 max-w-5xl text-4xl font-semibold leading-[1.04] tracking-[-0.05em] sm:mt-7 sm:text-5xl md:text-6xl lg:text-[4.65rem]">
            Temukan Talenta Dan Bisnis Kreatif Mahasiswa Poliwangi.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-7 text-slate-600 sm:mt-6 sm:text-lg sm:leading-8">
            Jelajahi jasa, karya, dan usaha mahasiswa Politeknik Negeri Banyuwangi. Temukan talenta terdekat untuk kebutuhan dan kolaborasimu.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:mt-9 sm:flex-row">
            <a href="#explore" className="inline-flex items-center justify-center rounded-lg bg-[#005080] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_30px_rgba(0,80,128,.18)] hover:bg-[#003f66]">Jelajahi Student Hub</a>
            <Link href="/register" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 hover:border-[#005080]/40 hover:text-[#005080]">Bagikan Usahamu <span aria-hidden="true">→</span></Link>
          </div>
          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 divide-x divide-slate-200 border-y border-slate-200 py-4 sm:mt-14 sm:py-5">
            <div><p className="text-xl font-semibold tracking-tight text-[#005080] sm:text-2xl">{products.length}+</p><p className="mt-1 px-1 text-[10px] leading-4 text-slate-500 sm:text-xs">Listing mahasiswa</p></div>
            <div><p className="text-xl font-semibold tracking-tight text-[#005080] sm:text-2xl">{HUSTLE_CATEGORIES.length}</p><p className="mt-1 px-1 text-[10px] leading-4 text-slate-500 sm:text-xs">Kategori utama</p></div>
            <div><p className="text-xl font-semibold tracking-tight text-[#005080] sm:text-2xl">100%</p><p className="mt-1 px-1 text-[10px] leading-4 text-slate-500 sm:text-xs">Student-powered</p></div>
          </div>
        </div>
      </section>


      <section className="border-b border-blue-950/[0.08] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#3157c8]">Jelajahi kategori</p>
              <h2 className="mt-2 text-xl font-semibold tracking-[-0.025em] text-[#111827]">Apa yang kamu butuhkan hari ini?</h2>
            </div>
            <p className="text-xs text-[#78817e]">Pilih kategori untuk menyaring etalase</p>
          </div>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-9 lg:overflow-visible lg:px-0 lg:pb-0">
            {["Semua", ...HUSTLE_CATEGORIES].map((category) => (
              <Link
                key={category}
                href={category === "Semua" ? "/#explore" : `/?category=${encodeURIComponent(category)}#explore`}
                aria-current={activeCategory === category ? "page" : undefined}
                className={`group relative flex min-h-32 w-[8.25rem] sm:min-h-36 sm:w-[8.75rem] shrink-0 snap-start flex-col justify-between rounded-2xl border p-4 transition duration-200 lg:w-auto ${activeCategory === category ? "border-blue-200 bg-[#eef3ff] text-[#3157c8] shadow-[0_10px_30px_rgba(49,87,213,.09)]" : "border-blue-950/[0.08] bg-white text-[#111827] hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_10px_28px_rgba(30,58,138,.07)]"}`}
              >
                {activeCategory === category && <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-[#3157d5] ring-4 ring-blue-100" />}
                <span className={`grid h-12 w-12 place-items-center rounded-[0.9rem] transition ${activeCategory === category ? "bg-[#3157d5] text-white shadow-[0_8px_20px_rgba(49,87,213,.18)]" : "bg-blue-50 text-[#3d63d6] group-hover:bg-blue-100"}`}>
                  <CategoryIcon category={category} />
                </span>
                <span className="mt-6 text-sm font-bold leading-5">{category === "Semua" ? "Semua Karya" : categoryLabels[category]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="explore" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <div className="mb-9 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#3157c8]">{searchQuery ? "Hasil pencarian" : "Etalase terbaru"}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl lg:text-5xl">{searchQuery ? `Hasil untuk “${searchQuery}”` : "Temukan yang pas untukmu."}</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#65706c]">Pilih listing mahasiswa terverifikasi, lihat detail dan profil pemilik, lalu hubungi secara langsung.</p>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">{error.message}</div>
        ) : products.length ? (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-black/20 bg-white p-7 text-center sm:p-12">
            <p className="font-bold">{searchQuery ? "Karya yang kamu cari belum ditemukan." : "Belum ada karya di kategori ini."}</p>
            <p className="mt-2 text-sm text-[#65706c]">{searchQuery ? "Coba gunakan kata kunci yang lebih singkat." : "Coba pilih kategori lainnya."}</p>
          </div>
        )}
      </section>

      <section id="about" className="bg-[#172554] text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#93c5fd]">Cara kerjanya</p>
            <h2 className="mt-4 max-w-sm text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">Dari mahasiswa, untuk kebutuhan di sekitar kita.</h2>
          </div>
          <div className="grid gap-px overflow-hidden rounded-2xl bg-white/15 sm:grid-cols-3">
            {[
              ["01", "Temukan", "Cari jasa atau produk berdasarkan kebutuhanmu."],
              ["02", "Kenali", "Lihat portofolio, harga, dan ketersediaannya."],
              ["03", "Hubungi", "Bicara langsung dengan pemilik usaha mahasiswa."],
            ].map(([number, title, description]) => (
              <div key={number} className="bg-[#172554] p-6 sm:min-h-56">
                <p className="font-mono text-xs text-[#93c5fd]">{number}</p>
                <h3 className="mt-12 text-xl font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/60">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#e7efff]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#3157c8]">Punya keahlian atau usaha?</p>
            <h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-[-0.035em] sm:text-3xl lg:text-4xl">Buat etalasemu dan mulai dikenal di lingkungan kampus.</h2>
          </div>
          <Link href="/register" className="shrink-0 rounded-full bg-[#3157d5] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_30px_rgba(49,87,213,.2)] hover:bg-[#2547b8]">Mulai tampilkan karya →</Link>
        </div>
      </section>

      <footer className="bg-[#101b3d] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div>
            <div className="inline-flex rounded-xl bg-white px-3 py-2"><Image src="/sidehustle-logo.svg" alt="SideHustle" width={170} height={40} className="h-9 w-auto" /></div>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/50">Ruang untuk menemukan, mendukung, dan menumbuhkan karya mahasiswa Politeknik Negeri Banyuwangi.</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-white/65">
            <Link href="/#explore" className="hover:text-white">Jelajahi</Link>
            <Link href="/#about" className="hover:text-white">Tentang</Link>
            <Link href="/dashboard" className="hover:text-white">Dashboard</Link>
          </div>
        </div>
        <div className="mx-auto max-w-7xl border-t border-white/10 px-4 py-5 text-xs text-white/40 sm:px-6 lg:px-8">© 2026 SideHustle. Dibangun untuk komunitas Poliwangi.</div>
      </footer>
    </main>
  );
}
