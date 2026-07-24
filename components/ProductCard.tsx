import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/product";
import { AVAILABILITY_LABELS, LISTING_STATUS_LABELS, PRICE_TYPE_LABELS } from "@/types/product";
import { formatRupiah } from "@/lib/format";
import VerificationBadge from "@/components/VerificationBadge";
import ProfileAvatar from "@/components/ProfileAvatar";

function priceText(product: Product) {
  if (product.price_type === "contact") return "Hubungi pemilik";
  if (product.price_type === "free") return "Gratis";
  return formatRupiah(product.price);
}

export default function ProductCard({
  product,
  dashboard = false,
  children,
}: {
  product: Product;
  dashboard?: boolean;
  children?: React.ReactNode;
}) {
  const availability = product.availability_status ?? (product.stock > 0 ? "available" : "unavailable");
  const availabilityClass = availability === "available" ? "bg-emerald-500" : availability === "limited" ? "bg-amber-500" : "bg-slate-300";
  const status = product.listing_status ?? "published";
  const detailHref = dashboard && status !== "published" ? `/dashboard/products/${product.id}/edit` : `/products/${product.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-black/10 bg-white transition duration-300 hover:-translate-y-1 hover:border-black/20 hover:shadow-[0_22px_55px_rgba(24,38,32,.11)]">
      <Link href={detailHref} className="relative block aspect-[4/3] overflow-hidden bg-[#e7ebe8]">
        <Image src={product.image_url} alt={product.name} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover transition duration-500 group-hover:scale-[1.035]" />
        <span className="absolute left-3 top-3 max-w-[75%] truncate rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#35433d] backdrop-blur">{product.category}</span>
        {dashboard && <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-black ${status === "published" ? "bg-emerald-100 text-emerald-700" : status === "draft" ? "bg-amber-100 text-amber-700" : "bg-slate-200 text-slate-700"}`}>{LISTING_STATUS_LABELS[status]}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3 text-[11px] font-semibold text-[#6a756f]">
          <span className="flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${availabilityClass}`} />{AVAILABILITY_LABELS[availability]}</span>
          <span>{product.stock > 0 ? `${product.stock} slot` : "—"}</span>
        </div>
        <Link href={detailHref}><h3 className="text-lg font-bold leading-6 tracking-[-0.025em] text-[#111827] group-hover:text-[#3157c8]">{product.name}</h3></Link>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#65706c]">{product.description}</p>
        {!dashboard && product.owner && (
          <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2">
            <Link href={`/sellers/${product.owner.id}`} className="flex min-w-0 flex-1 items-center gap-2.5 text-slate-700 hover:text-blue-700">
              <ProfileAvatar src={product.owner.avatar_url} name={product.owner.full_name} size="xs" profileId={product.owner.id} />
              <span className="truncate text-xs font-black">{product.owner.full_name}</span>
            </Link>
            {product.owner.verification_status === "verified" && <VerificationBadge compact />}
          </div>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-black/[0.07] pt-4 sm:pt-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#89918e]">{PRICE_TYPE_LABELS[product.price_type ?? "starting_from"]}</p>
            <p className="mt-1 break-words text-base font-bold tracking-[-0.02em] sm:text-lg">{priceText(product)}</p>
          </div>
          {!dashboard && <Link href={detailHref} aria-label={`Lihat ${product.name}`} className="grid h-10 w-10 place-items-center rounded-full bg-[#edf2ff] text-[#3157c8] group-hover:bg-[#3157d5] group-hover:text-white">↗</Link>}
        </div>
        {dashboard && <div className="mt-4 flex flex-wrap gap-2">{children}</div>}
      </div>
    </article>
  );
}
