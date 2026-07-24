import Link from "next/link";
import { redirect } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import DeleteButton from "@/components/DeleteButton";
import VerificationBadge from "@/components/VerificationBadge";
import { createClient } from "@/lib/supabase/server";
import type { Product, PublicProfile, VerificationStatus } from "@/types/product";
import { formatRupiah } from "@/lib/format";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: databaseProfile } = await supabase
    .from("profiles")
    .select("id, email, full_name, nim, program_study, cohort, bio, whatsapp, instagram, avatar_url, verification_status, submitted_at, verified_at, rejection_reason")
    .eq("id", user.id)
    .maybeSingle();

  const profile: PublicProfile = {
    id: user.id,
    email: databaseProfile?.email ?? user.email ?? "",
    full_name: databaseProfile?.full_name || user.email?.split("@")[0] || "Mahasiswa",
    nim: databaseProfile?.nim ?? "",
    program_study: databaseProfile?.program_study ?? "Profil belum lengkap",
    cohort: databaseProfile?.cohort ?? "—",
    bio: databaseProfile?.bio ?? "",
    avatar_url: databaseProfile?.avatar_url ?? null,
    whatsapp: databaseProfile?.whatsapp ?? null,
    instagram: databaseProfile?.instagram ?? null,
    verification_status: (databaseProfile?.verification_status ?? "unverified") as VerificationStatus,
    verification_note: databaseProfile?.rejection_reason ?? null,
    submitted_at: databaseProfile?.submitted_at ?? null,
    verified_at: databaseProfile?.verified_at ?? null,
  };

  const displayName = profile.full_name.split(" ")[0] || "Hustler";

  const result = await supabase
    .from("products")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const products = (result.data ?? []) as Product[];
  const error = result.error;

  const manageableProducts = products.filter((item) => item.moderation_status !== "blocked");
  const blockedProducts = products.filter((item) => item.moderation_status === "blocked");
  const published = manageableProducts.filter((item) => (item.listing_status ?? "published") === "published");
  const drafts = manageableProducts.filter((item) => item.listing_status === "draft");
  const totalSlots = manageableProducts.reduce((sum, item) => sum + item.stock, 0);
  const lowestPrice = manageableProducts.length ? Math.min(...manageableProducts.map((item) => item.price)) : 0;
  const verified = profile.verification_status === "verified";

  return (
    <section>
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Dashboard mahasiswa</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-black tracking-[-0.04em] sm:text-4xl sm:tracking-[-0.045em] text-slate-950">Halo, {displayName}.</h1>
            {verified && <VerificationBadge />}
          </div>
          <p className="mt-3 max-w-2xl leading-7 text-slate-500">Kelola profil, status verifikasi, dan seluruh listing milikmu dalam satu dashboard.</p>
        </div>
        <Link href="/dashboard/products/new" className="inline-flex w-full justify-center rounded-xl bg-blue-600 px-6 py-3.5 sm:w-auto text-sm font-black text-white hover:bg-blue-700">+ Buat listing</Link>
      </div>

      {profile.verification_status !== "verified" && (
        <div className="mt-8 grid gap-5 rounded-3xl border border-amber-200 bg-amber-50 p-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-amber-700">Verifikasi diperlukan sebelum publikasi</p>
            <h2 className="mt-2 text-xl font-black text-slate-950">Listing dapat disimpan sebagai draft, tetapi belum tampil di katalog.</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Admin sedang memeriksa identitas mahasiswa. Setelah status akun terverifikasi, tombol publikasi akan otomatis tersedia.</p>
          </div>
          <Link href="/dashboard/verification" className="inline-flex justify-center rounded-xl bg-amber-600 px-5 py-3 text-sm font-black text-white hover:bg-amber-700">Lihat status verifikasi</Link>
        </div>
      )}

      {blockedProducts.length > 0 && (
        <div className="mt-8 rounded-3xl border border-red-200 bg-red-50 p-6">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-red-700">Perhatian moderasi</p>
          <h2 className="mt-2 text-xl font-black text-slate-950">{blockedProducts.length} listing sedang dinonaktifkan admin.</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Listing tetap terlihat di dashboard ini sebagai riwayat, tetapi tidak muncul di katalog publik dan tidak dapat diedit atau dipublikasikan ulang sampai admin mengaktifkannya kembali.</p>
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-black uppercase tracking-[0.13em] text-slate-400">Dipublikasikan</p><p className="mt-4 text-4xl font-black tracking-[-0.05em] text-slate-950">{published.length}</p><p className="mt-2 text-sm text-slate-500">Tampil di katalog publik</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-black uppercase tracking-[0.13em] text-slate-400">Draft listing</p><p className="mt-4 text-4xl font-black tracking-[-0.05em] text-slate-950">{drafts.length}</p><p className="mt-2 text-sm text-slate-500">Belum dipublikasikan</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-black uppercase tracking-[0.13em] text-slate-400">Total kapasitas</p><p className="mt-4 text-4xl font-black tracking-[-0.05em] text-slate-950">{totalSlots}</p><p className="mt-2 text-sm text-slate-500">Dari listing aktif</p></div>
        <div className="rounded-2xl bg-blue-950 p-5 text-white"><p className="text-xs font-black uppercase tracking-[0.13em] text-blue-300">Harga terendah</p><p className="mt-4 text-2xl font-black tracking-[-0.035em]">{formatRupiah(lowestPrice)}</p><p className="mt-2 text-sm leading-6 text-blue-100/60">Dari listing aktif milikmu</p></div>
      </div>

      <div className="mt-8 grid gap-3 sm:gap-4 md:mt-10 md:grid-cols-3">
        <Link href="/dashboard/profile" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm"><p className="text-sm font-black text-slate-950">Profil mahasiswa</p><p className="mt-2 text-sm leading-6 text-slate-500">Atur nama, program studi, bio, dan kontak publik.</p></Link>
        <Link href="/dashboard/verification" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm"><p className="text-sm font-black text-slate-950">Status verifikasi</p><p className="mt-2 text-sm leading-6 text-slate-500">Pantau pemeriksaan KTM dan identitas mahasiswa.</p></Link>
        <Link href="/#explore" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm"><p className="text-sm font-black text-slate-950">Lihat katalog publik</p><p className="mt-2 text-sm leading-6 text-slate-500">Periksa bagaimana listing terpublikasi tampil ke pengunjung.</p></Link>
      </div>

      <div id="my-listings" className="mt-12 scroll-mt-28 flex items-center justify-between border-b border-slate-300 pb-5">
        <div>
          <h2 className="text-2xl font-black tracking-[-0.03em] text-slate-950">Listing saya</h2>
          <p className="mt-1 text-sm text-slate-500">Listing aktif, draft, dan listing yang sedang dinonaktifkan admin.</p>
        </div>
      </div>

      {error && <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-700">Gagal mengambil data: {error.message}</div>}

      {!error && products.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {products.map((product) => {
            const isBlocked = product.moderation_status === "blocked";

            return (
              <ProductCard key={product.id} product={product} dashboard>
                {isBlocked ? (
                  <div className="w-full rounded-xl border border-red-200 bg-red-50 p-3">
                    <p className="text-xs font-black text-red-700">Produk sedang dinonaktifkan admin</p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">{product.moderation_reason || "Listing sedang diperiksa oleh admin."}</p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-500">Kamu tidak dapat mengedit atau mempublikasikannya kembali.</p>
                  </div>
                ) : (
                  <>
                    <Link href={`/dashboard/products/${product.id}/edit`} className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-black text-white hover:bg-blue-700">Edit</Link>
                    <DeleteButton productId={product.id} />
                    {product.listing_status === "published" && <Link href={`/products/${product.id}`} className="rounded-lg border border-blue-200 px-3.5 py-2 text-xs font-black text-blue-700 hover:border-blue-500">Lihat</Link>}
                  </>
                )}
              </ProductCard>
            );
          })}
        </div>
      ) : !error && (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h3 className="text-xl font-black text-slate-950">Belum ada listing.</h3>
          <p className="mt-2 text-slate-500">Buat draft pertamamu. Listing baru dapat dipublikasikan setelah akun diverifikasi admin.</p>
        </div>
      )}
    </section>
  );
}
