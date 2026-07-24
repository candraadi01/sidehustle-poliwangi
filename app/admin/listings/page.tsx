import AdminListingAction from "@/components/AdminListingAction";
import { createClient } from "@/lib/supabase/server";
import {
  LISTING_STATUS_LABELS,
  type ListingStatus,
  type ModerationStatus,
} from "@/types/product";

type ModeratedProduct = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: string;
  listing_status: ListingStatus;
  moderation_status: ModerationStatus;
  moderation_reason: string | null;
  owner_name: string;
  owner_email: string;
};

const statusClasses: Record<ListingStatus, string> = {
  draft: "bg-slate-100 text-slate-600",
  published: "bg-emerald-100 text-emerald-700",
  inactive: "bg-amber-100 text-amber-700",
  rejected: "bg-red-100 text-red-700",
};

export default async function AdminListingsPage() {
  const supabase = await createClient();

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, user_id, name, description, category, listing_status, moderation_status, moderation_reason, created_at")
    .order("created_at", { ascending: false });

  const ownerIds = [...new Set((products ?? []).map((product) => product.user_id))];
  const { data: profiles } = ownerIds.length
    ? await supabase.from("profiles").select("id, full_name, email").in("id", ownerIds)
    : { data: [] };

  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));

  const listings: ModeratedProduct[] = (products ?? []).map((product) => {
    const owner = profileMap.get(product.user_id);
    return {
      id: product.id,
      user_id: product.user_id,
      name: product.name,
      description: product.description,
      category: product.category,
      listing_status: product.listing_status as ListingStatus,
      moderation_status: (product.moderation_status ?? "approved") as ModerationStatus,
      moderation_reason: product.moderation_reason,
      owner_name: owner?.full_name || "Mahasiswa",
      owner_email: owner?.email || "",
    };
  });

  return (
    <section>
      <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Moderasi listing</p>
      <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] sm:text-4xl sm:tracking-[-0.045em] text-slate-950">Jaga katalog tetap relevan dan aman.</h1>
      <p className="mt-3 max-w-3xl leading-7 text-slate-500">
        Listing yang dinonaktifkan admin tetap terlihat oleh pemilik sebagai riwayat, tetapi terkunci dan tidak tampil di katalog publik. Hapus permanen akan menghilangkan data dari semua halaman.
      </p>

      {productsError ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-bold text-red-700">
          Gagal mengambil listing: {productsError.message}
        </div>
      ) : listings.length > 0 ? (
        <div className="mt-8 space-y-4">
          {listings.map((product) => (
            <article key={product.id} className="grid gap-5 rounded-3xl border border-slate-200 bg-white p-5 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-black text-slate-950">{product.name}</h2>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-black ${statusClasses[product.listing_status]}`}>
                    {LISTING_STATUS_LABELS[product.listing_status]}
                  </span>
                  {product.moderation_status === "blocked" && (
                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-black text-red-700">Dinonaktifkan admin</span>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-500">{product.owner_name}{product.owner_email ? ` · ${product.owner_email}` : ""} · {product.category}</p>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{product.description}</p>
                {product.moderation_reason && <p className="mt-2 text-xs font-bold text-red-600">Alasan: {product.moderation_reason}</p>}
              </div>

              <AdminListingAction productId={product.id} currentStatus={product.listing_status} moderationStatus={product.moderation_status} />
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <h2 className="text-xl font-black text-slate-950">Belum ada listing untuk dikelola.</h2>
          <p className="mt-2 text-sm text-slate-500">Listing mahasiswa akan muncul otomatis di halaman ini.</p>
        </div>
      )}
    </section>
  );
}
