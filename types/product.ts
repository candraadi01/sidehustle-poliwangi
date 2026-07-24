export type GalleryImage = {
  url: string;
  public_id: string | null;
};

export type VerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "rejected"
  | "suspended";

export type ListingStatus = "draft" | "published" | "inactive" | "rejected";
export type ModerationStatus = "approved" | "blocked";
export type AvailabilityStatus = "available" | "limited" | "unavailable";
export type PriceType = "fixed" | "starting_from" | "per_package" | "per_hour" | "per_item" | "contact" | "free";

export type PublicProfile = {
  id: string;
  full_name: string;
  email: string;
  nim?: string;
  program_study: string;
  cohort: string;
  bio: string;
  avatar_url: string | null;
  whatsapp: string | null;
  instagram: string | null;
  verification_status: VerificationStatus;
  verification_note?: string | null;
  submitted_at?: string | null;
  verified_at?: string | null;
};

export type Product = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
  image_public_id: string | null;
  gallery: GalleryImage[];
  contact_whatsapp: string | null;
  contact_instagram: string | null;
  created_at: string;
  updated_at: string;
  listing_status?: ListingStatus;
  availability_status?: AvailabilityStatus;
  availability_note?: string | null;
  price_type?: PriceType;
  location?: string | null;
  moderation_status?: ModerationStatus;
  moderation_reason?: string | null;
  moderated_at?: string | null;
  moderated_by?: string | null;
  owner?: PublicProfile;
};

export const HUSTLE_CATEGORIES = [
  "Makanan dan Minuman",
  "Desain dan Kreatif",
  "Fotografi dan Video",
  "Jasa Akademik",
  "Teknologi",
  "Fashion dan Kerajinan",
  "Produk Digital",
  "Lainnya",
] as const;

export type HustleCategory = (typeof HUSTLE_CATEGORIES)[number];

export const PRICE_TYPE_LABELS: Record<PriceType, string> = {
  fixed: "Harga tetap",
  starting_from: "Mulai dari",
  per_package: "Per paket",
  per_hour: "Per jam",
  per_item: "Per item",
  contact: "Hubungi pemilik",
  free: "Gratis",
};

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  available: "Tersedia",
  limited: "Terbatas",
  unavailable: "Tidak tersedia",
};

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  draft: "Draft",
  published: "Dipublikasikan",
  inactive: "Nonaktif",
  rejected: "Ditolak",
};

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  unverified: "Belum mengajukan",
  pending: "Menunggu verifikasi",
  verified: "Terverifikasi",
  rejected: "Verifikasi ditolak",
  suspended: "Akun ditangguhkan",
};
