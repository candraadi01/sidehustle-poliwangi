"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { AvailabilityStatus, GalleryImage, ListingStatus, PriceType, Product, VerificationStatus } from "@/types/product";
import { HUSTLE_CATEGORIES, PRICE_TYPE_LABELS, AVAILABILITY_LABELS } from "@/types/product";
import { MAX_GALLERY_IMAGES } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Props = { mode: "create" | "edit"; product?: Product; canPublish?: boolean; verificationStatus?: VerificationStatus };
type UploadResponse = { secure_url: string; public_id: string };

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function validateImageFile(file: File) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Gambar harus berformat JPG, PNG, atau WebP.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "Ukuran setiap gambar maksimal 5 MB.";
  }
  return null;
}

export default function ProductForm({ mode, product, canPublish = true, verificationStatus = "verified" }: Props) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [category, setCategory] = useState(product?.category ?? HUSTLE_CATEGORIES[0]);
  const [stock, setStock] = useState(product ? String(product.stock) : "1");
  const [priceType, setPriceType] = useState<PriceType>(product?.price_type ?? "starting_from");
  const [availabilityNote, setAvailabilityNote] = useState(product?.availability_note ?? "");
  const [location, setLocation] = useState(product?.location ?? "");
  const [submitStatus, setSubmitStatus] = useState<ListingStatus>(product?.listing_status ?? "draft");
  const [whatsapp, setWhatsapp] = useState(product?.contact_whatsapp ?? "");
  const [instagram, setInstagram] = useState(product?.contact_instagram ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [keptGallery, setKeptGallery] = useState<GalleryImage[]>(product?.gallery ?? []);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadLabel, setUploadLabel] = useState("");

  const previewUrl = useMemo(() => !file ? product?.image_url ?? "" : URL.createObjectURL(file), [file, product?.image_url]);
  const galleryPreviews = useMemo(() => galleryFiles.map((item) => URL.createObjectURL(item)), [galleryFiles]);
  const totalGalleryCount = keptGallery.length + galleryFiles.length;
  const remainingSlots = MAX_GALLERY_IMAGES - totalGalleryCount;
  const automaticAvailabilityStatus: AvailabilityStatus = Number(stock) <= 0 ? "unavailable" : Number(stock) <= 3 ? "limited" : "available";

  function handleGalleryPick(fileList: FileList | null) {
    if (!fileList) return;

    const candidates = Array.from(fileList);
    const invalidFile = candidates.find((item) => validateImageFile(item));
    if (invalidFile) {
      setError(validateImageFile(invalidFile) ?? "Foto galeri tidak valid.");
      return;
    }

    const picked = candidates.slice(0, Math.max(remainingSlots, 0));
    if (picked.length < candidates.length) {
      setError(`Maksimal ${MAX_GALLERY_IMAGES} foto tambahan. Beberapa foto tidak ditambahkan.`);
    } else {
      setError("");
    }
    setGalleryFiles((prev) => [...prev, ...picked]);
  }

  function handleCoverPick(fileList: FileList | null) {
    const selectedFile = fileList?.[0] ?? null;
    if (!selectedFile) {
      setFile(null);
      return;
    }

    const validationError = validateImageFile(selectedFile);
    if (validationError) {
      setError(validationError);
      setFile(null);
      return;
    }

    setError("");
    setFile(selectedFile);
  }

  function removeKeptGalleryItem(index: number) {
    setKeptGallery((prev) => prev.filter((_, i) => i !== index));
  }

  function removeNewGalleryItem(index: number) {
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function uploadImage(selectedFile: File, onProgress?: (percent: number) => void): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", selectedFile);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/upload");

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress?.(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        try {
          const result = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(result);
          } else {
            reject(new Error(result.error ?? "Upload gambar gagal"));
          }
        } catch {
          reject(new Error("Upload gambar gagal"));
        }
      };

      xhr.onerror = () => reject(new Error("Upload gambar gagal, periksa koneksi internet"));

      xhr.send(formData);
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const requestedStatus: ListingStatus = submitter?.value === "published" ? "published" : "draft";
    setSubmitStatus(requestedStatus);
    setIsLoading(true);
    setError("");
    setSuccess("");
    if (requestedStatus === "published" && !canPublish) {
      setError("Akun harus diverifikasi admin sebelum listing dapat dipublikasikan.");
      setIsLoading(false);
      return;
    }
    const uploadedThisAttempt: string[] = [];
    let submittedToDatabase = false;

    try {
      let imageUrl = product?.image_url ?? "";
      let imagePublicId = product?.image_public_id ?? null;
      if (file) {
        setUploadLabel("Mengunggah cover usaha...");
        const uploaded = await uploadImage(file, setUploadProgress);
        imageUrl = uploaded.secure_url;
        imagePublicId = uploaded.public_id;
        uploadedThisAttempt.push(uploaded.public_id);
        setUploadProgress(null);
      }
      if (!imageUrl) throw new Error("Cover usaha wajib diupload");

      const newGalleryImages: GalleryImage[] = [];
      for (let i = 0; i < galleryFiles.length; i += 1) {
        setUploadLabel(`Mengunggah foto galeri ${i + 1} dari ${galleryFiles.length}...`);
        const uploaded = await uploadImage(galleryFiles[i], setUploadProgress);
        newGalleryImages.push({ url: uploaded.secure_url, public_id: uploaded.public_id });
        uploadedThisAttempt.push(uploaded.public_id);
        setUploadProgress(null);
      }
      setUploadLabel("");

      const payload = {
        name,
        description,
        price: Number(price),
        category,
        stock: Number(stock),
        price_type: priceType,
        availability_status: automaticAvailabilityStatus,
        availability_note: availabilityNote.trim() || null,
        location: location.trim() || null,
        listing_status: requestedStatus,
        image_url: imageUrl,
        image_public_id: imagePublicId,
        gallery: [...keptGallery, ...newGalleryImages],
        contact_whatsapp: whatsapp.trim() || null,
        contact_instagram: instagram.trim() || null,
      };
      const endpoint = mode === "create" ? "/api/products" : `/api/products/${product?.id}`;
      submittedToDatabase = true;
      const response = await fetch(endpoint, { method: mode === "create" ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Gagal menyimpan listing");
      setSuccess(`${result.message ?? "Berhasil disimpan"}${result.warning ? ` ${result.warning}` : ""}`);
      router.refresh();
      setTimeout(() => router.push("/dashboard"), 600);
    } catch (err) {
      if (!submittedToDatabase && uploadedThisAttempt.length > 0) {
        await fetch("/api/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicIds: uploadedThisAttempt }),
        }).catch(() => undefined);
      }
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setIsLoading(false);
      setUploadProgress(null);
      setUploadLabel("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-5 sm:px-8"><p className="font-black text-slate-950">Business information</p><p className="mt-1 text-sm text-slate-500">Informasi ini akan tampil pada katalog publik.</p></div>
      <div className="space-y-6 p-6 sm:p-8">
        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
        {success && <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">{success}</div>}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="mb-2 block text-sm font-black text-slate-700">Nama usaha / layanan</label><Input value={name} onChange={(e) => setName(e.target.value)} required minLength={3} placeholder="Contoh: Studio Nanda — Graphic Design" /></div>
          <div><label className="mb-2 block text-sm font-black text-slate-700">Harga</label><Input value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, "").slice(0, 9))} required inputMode="numeric" pattern="[0-9]*" maxLength={9} type="text" placeholder="25000" /><p className="mt-2 text-xs text-slate-400">Masukkan nominal dasar produk atau layanan, maksimal Rp999.999.999.</p></div>
          <div><label className="mb-2 block text-sm font-black text-slate-700">Keterangan harga</label><select value={priceType} onChange={(e) => setPriceType(e.target.value as PriceType)} className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100">{Object.entries(PRICE_TYPE_LABELS).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>
          <div><label className="mb-2 block text-sm font-black text-slate-700">Jumlah stok / slot</label><Input value={stock} onChange={(e) => setStock(e.target.value)} required min={0} type="number" placeholder="4" /><p className="mt-2 text-xs text-slate-400">Gunakan 0 apabila sedang tidak menerima pesanan.</p></div>
          <div><label className="mb-2 block text-sm font-black text-slate-700">Status ketersediaan otomatis</label><div className="flex h-12 items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-black text-slate-700">{AVAILABILITY_LABELS[automaticAvailabilityStatus]}</div><p className="mt-2 text-xs text-slate-400">0 = Tidak tersedia, 1–3 = Terbatas, 4+ = Tersedia.</p></div>
          <div className="sm:col-span-2"><label className="mb-2 block text-sm font-black text-slate-700">Kategori</label><select value={category} onChange={(e) => setCategory(e.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100">{HUSTLE_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</select></div>
          <div className="sm:col-span-2"><label className="mb-2 block text-sm font-black text-slate-700">Tentang listing</label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} required minLength={10} rows={6} placeholder="Jelaskan produk atau layanan, cara pemesanan, estimasi pengerjaan, dan informasi penting lainnya." /></div>
          <div><label className="mb-2 block text-sm font-black text-slate-700">Keterangan ketersediaan <span className="font-normal text-slate-400">(opsional)</span></label><Input value={availabilityNote} onChange={(e) => setAvailabilityNote(e.target.value)} maxLength={80} placeholder="Contoh: tersisa 2 slot minggu ini" /><div className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-400"><span>Maksimal 80 karakter agar tampilan tetap rapi.</span><span className="shrink-0 font-semibold">{availabilityNote.length}/80</span></div></div>
          <div><label className="mb-2 block text-sm font-black text-slate-700">Lokasi / cakupan layanan <span className="font-normal text-slate-400">(opsional)</span></label><Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Online atau area kampus Poliwangi" /></div>
          <div><label className="mb-2 block text-sm font-black text-slate-700">WhatsApp <span className="font-normal text-slate-400">(opsional)</span></label><Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="6281234567890" /><p className="mt-2 text-xs text-slate-400">Format 62xxxxxxxxxx, tanpa spasi atau tanda +.</p></div>
          <div><label className="mb-2 block text-sm font-black text-slate-700">Instagram <span className="font-normal text-slate-400">(opsional)</span></label><Input value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="username_usaha" /><p className="mt-2 text-xs text-slate-400">Tanpa tanda @, contoh: pixel.studio.pwg</p></div>
        </div>

        {/* Cover image */}
        <div>
          <label className="mb-2 block text-sm font-black text-slate-700">Cover usaha</label>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { handleCoverPick(e.target.files); e.target.value = ""; }} className="w-full overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-xs file:font-black file:text-white hover:border-blue-400 sm:px-4 sm:py-4 sm:text-sm sm:file:mr-4 sm:file:px-4 sm:file:text-sm" />
          <p className="mt-2 text-xs text-slate-400">Foto utama yang tampil di katalog dan kartu produk. JPG, PNG, WEBP, maksimal 5MB.</p>
        </div>
        {previewUrl && <div className="relative h-56 overflow-hidden sm:h-72 rounded-2xl border border-slate-200 bg-slate-100"><Image src={previewUrl} alt="Preview cover usaha" fill className="object-cover" /></div>}

        {/* Gallery images */}
        <div className="border-t border-slate-200 pt-6">
          <label className="mb-2 block text-sm font-black text-slate-700">Foto tambahan / galeri <span className="font-normal text-slate-400">(opsional, maks. {MAX_GALLERY_IMAGES} foto)</span></label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={remainingSlots <= 0}
            onChange={(e) => { handleGalleryPick(e.target.files); e.target.value = ""; }}
            className="w-full overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-xs file:font-black file:text-white hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:py-4 sm:text-sm sm:file:mr-4 sm:file:px-4 sm:file:text-sm"
          />
          <p className="mt-2 text-xs text-slate-400">Tambahkan foto proses kerja, hasil karya lain, atau sudut pandang berbeda. {totalGalleryCount}/{MAX_GALLERY_IMAGES} foto terpakai.</p>

          {(keptGallery.length > 0 || galleryFiles.length > 0) && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {keptGallery.map((item, index) => (
                <div key={`kept-${item.url}-${index}`} className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <Image src={item.url} alt={`Galeri ${index + 1}`} fill className="object-cover" />
                  <button
                    type="button"
                    onClick={() => removeKeptGalleryItem(index)}
                    className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-slate-950/80 text-xs font-black text-white opacity-100 transition sm:h-6 sm:w-6 sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label="Hapus foto ini"
                  >
                    ×
                  </button>
                </div>
              ))}
              {galleryPreviews.map((url, index) => (
                <div key={`new-${index}`} className="group relative aspect-square overflow-hidden rounded-xl border border-blue-200 bg-slate-100">
                  <Image src={url} alt={`Foto baru ${index + 1}`} fill className="object-cover" />
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-black text-white">Baru</span>
                  <button
                    type="button"
                    onClick={() => removeNewGalleryItem(index)}
                    className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-slate-950/80 text-xs font-black text-white opacity-100 transition sm:h-6 sm:w-6 sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label="Batalkan foto ini"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {uploadProgress !== null && (
          <div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${uploadProgress}%` }} /></div>
            <p className="mt-1.5 text-xs font-bold text-slate-500">{uploadLabel} {uploadProgress}%</p>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-black text-slate-800">Status publikasi</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">Draft hanya terlihat oleh pemilik. Listing publik hanya tersedia untuk akun yang sudah diverifikasi admin.</p>
          {!canPublish && <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">Status akun: {verificationStatus === "pending" ? "menunggu verifikasi admin" : "belum terverifikasi"}. Kamu tetap dapat menyimpan draft.</p>}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Button type="submit" name="intent" value="draft" variant="outline" disabled={isLoading} className="w-full">{isLoading && submitStatus === "draft" ? "Menyimpan..." : "Simpan sebagai draft"}</Button>
          <Button type="submit" name="intent" value="published" disabled={isLoading || !canPublish} className="w-full">{isLoading && submitStatus === "published" ? (uploadLabel || "Mempublikasikan...") : "Publikasikan listing"}</Button>
        </div>
      </div>
    </form>
  );
}
