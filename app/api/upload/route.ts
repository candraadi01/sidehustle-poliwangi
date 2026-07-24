import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudinary } from "@/lib/cloudinary";
import { isUserListingAsset, listingAssetPrefix } from "@/lib/cloudinary-assets";
import { createClient } from "@/lib/supabase/server";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const cleanupSchema = z.object({
  publicIds: z.array(z.string().min(1)).min(1).max(10),
});

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!user) {
      return NextResponse.json({ error: "Kamu harus login untuk upload gambar." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Gambar harus berformat JPG, PNG, atau WebP." }, { status: 400 });
    }

    if (file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ error: "Ukuran gambar maksimal 5 MB." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const cloudinary = getCloudinary();

    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: listingAssetPrefix(user.id).slice(0, -1),
          resource_type: "image",
          transformation: [{ quality: "auto", fetch_format: "auto" }],
        },
        (error, uploadResult) => {
          if (error || !uploadResult) {
            reject(error ?? new Error("Upload Cloudinary gagal."));
            return;
          }

          resolve({
            secure_url: uploadResult.secure_url,
            public_id: uploadResult.public_id,
          });
        },
      );

      stream.end(buffer);
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Terjadi kesalahan saat upload gambar." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    if (!user) {
      return NextResponse.json({ error: "Kamu harus login." }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = cleanupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Daftar aset tidak valid." }, { status: 400 });
    }

    const publicIds = [...new Set(parsed.data.publicIds)];
    if (publicIds.some((publicId) => !isUserListingAsset(publicId, user.id))) {
      return NextResponse.json({ error: "Aset bukan milik akun yang sedang login." }, { status: 403 });
    }

    const cloudinary = getCloudinary();
    await Promise.allSettled(publicIds.map((publicId) => cloudinary.uploader.destroy(publicId)));

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Pembersihan gambar gagal." },
      { status: 500 },
    );
  }
}
