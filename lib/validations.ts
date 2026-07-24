import { z } from "zod";
import { HUSTLE_CATEGORIES } from "@/types/product";

export const MAX_GALLERY_IMAGES = 4;

const cloudinaryUrlSchema = z
  .string()
  .url("URL gambar tidak valid")
  .refine((value) => {
    try {
      return new URL(value).hostname === "res.cloudinary.com";
    } catch {
      return false;
    }
  }, "Gambar harus berasal dari Cloudinary");

const galleryImageSchema = z.object({
  url: cloudinaryUrlSchema,
  public_id: z.string().min(1, "Public ID foto galeri tidak valid"),
});

export const productSchema = z.object({
  name: z.string().trim().min(3, "Nama usaha minimal 3 karakter").max(100, "Nama usaha maksimal 100 karakter"),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(2000, "Deskripsi maksimal 2.000 karakter"),
  price: z.coerce.number().min(0, "Harga tidak boleh negatif").max(999999999, "Harga maksimal Rp999.999.999"),
  category: z.enum(HUSTLE_CATEGORIES, { message: "Kategori tidak valid" }),
  stock: z.coerce.number().int().min(0, "Kapasitas tidak boleh negatif").max(9999, "Kapasitas maksimal 9.999"),
  price_type: z.enum(["fixed", "starting_from", "per_package", "per_hour", "per_item", "contact", "free"]).optional().default("starting_from"),
  availability_status: z.enum(["available", "limited", "unavailable"]).optional().default("available"),
  availability_note: z.string().trim().max(80, "Keterangan ketersediaan maksimal 80 karakter").nullable().optional(),
  location: z.string().trim().max(120, "Lokasi terlalu panjang").nullable().optional(),
  listing_status: z.enum(["draft", "published", "inactive", "rejected"]).optional().default("draft"),
  image_url: cloudinaryUrlSchema,
  image_public_id: z.string().min(1, "Public ID gambar utama tidak valid"),
  gallery: z.array(galleryImageSchema).max(MAX_GALLERY_IMAGES, `Maksimal ${MAX_GALLERY_IMAGES} foto tambahan`).optional().default([]),
  contact_whatsapp: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, "Nomor WhatsApp tidak valid, contoh: 6281234567890")
    .nullable()
    .optional()
    .or(z.literal("")),
  contact_instagram: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9._]{1,30}$/, "Username Instagram tidak valid")
    .nullable()
    .optional()
    .or(z.literal("")),
});

export type ProductInput = z.infer<typeof productSchema>;
