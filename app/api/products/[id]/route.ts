import { NextResponse } from "next/server";
import { getCloudinary } from "@/lib/cloudinary";
import {
  collectProductPublicIds,
  extractPublicIdsFromUnknown,
  isUserListingAsset,
} from "@/lib/cloudinary-assets";
import { createClient } from "@/lib/supabase/server";
import { productSchema } from "@/lib/validations";
import type { Product } from "@/types/product";

type Context = {
  params: Promise<{ id: string }>;
};

async function getUserAndProduct(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, product: null, error: "Kamu harus login." };
  }

  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .eq("moderation_status", "approved")
    .single();

  if (error || !product) {
    return {
      supabase,
      user,
      product: null,
      error: "Listing tidak ditemukan, telah diblokir admin, atau bukan milik kamu.",
    };
  }

  return { supabase, user, product: product as Product, error: null };
}

async function cleanupAssets(publicIds: string[]) {
  if (publicIds.length === 0) return [];
  const cloudinary = getCloudinary();
  return Promise.allSettled([...new Set(publicIds)].map((publicId) => cloudinary.uploader.destroy(publicId)));
}

export async function PUT(request: Request, context: Context) {
  const { id } = await context.params;
  const { supabase, user, product, error: accessError } = await getUserAndProduct(id);

  if (accessError || !product || !user) {
    return NextResponse.json(
      { error: accessError },
      { status: accessError === "Kamu harus login." ? 401 : 404 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data listing tidak valid." }, { status: 400 });
  }

  const oldAssetIds = new Set(collectProductPublicIds(product));
  const attemptedIds = extractPublicIdsFromUnknown(body);
  const attemptedNewIds = attemptedIds.filter(
    (publicId) => isUserListingAsset(publicId, user.id) && !oldAssetIds.has(publicId),
  );

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    await cleanupAssets(attemptedNewIds);
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
      { status: 400 },
    );
  }

  const nextAssetIds = collectProductPublicIds(parsed.data);
  const hasUnauthorizedAsset = nextAssetIds.some(
    (publicId) => !oldAssetIds.has(publicId) && !isUserListingAsset(publicId, user.id),
  );

  if (hasUnauthorizedAsset) {
    await cleanupAssets(attemptedNewIds);
    return NextResponse.json({ error: "Aset gambar tidak sesuai dengan akun yang sedang login." }, { status: 403 });
  }

  const newlyUploadedIds = nextAssetIds.filter(
    (publicId) => !oldAssetIds.has(publicId) && isUserListingAsset(publicId, user.id),
  );

  if (parsed.data.listing_status === "published") {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("verification_status")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.verification_status !== "verified") {
      await cleanupAssets(newlyUploadedIds);
      return NextResponse.json(
        { error: "Akun harus diverifikasi admin sebelum listing dapat dipublikasikan." },
        { status: 403 },
      );
    }
  }

  const automaticAvailabilityStatus =
    parsed.data.stock <= 0 ? "unavailable" : parsed.data.stock <= 3 ? "limited" : "available";

  const { error } = await supabase
    .from("products")
    .update({
      ...parsed.data,
      availability_status: automaticAvailabilityStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    await cleanupAssets(newlyUploadedIds);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const nextAssetSet = new Set(nextAssetIds);
  const removedAssetIds = [...oldAssetIds].filter((publicId) => !nextAssetSet.has(publicId));
  const cleanupResults = await cleanupAssets(removedAssetIds);
  const cleanupFailed = cleanupResults.some((result) => result.status === "rejected");

  return NextResponse.json({
    message: "Listing berhasil diperbarui.",
    warning: cleanupFailed
      ? "Data sudah diperbarui, tetapi sebagian gambar lama perlu dibersihkan manual di Cloudinary."
      : null,
  });
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const { supabase, product, error: accessError } = await getUserAndProduct(id);

  if (accessError || !product) {
    return NextResponse.json(
      { error: accessError },
      { status: accessError === "Kamu harus login." ? 401 : 404 },
    );
  }

  const assetIds = collectProductPublicIds(product);
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const cleanupResults = await cleanupAssets(assetIds);
  const cleanupFailed = cleanupResults.some((result) => result.status === "rejected");

  return NextResponse.json({
    message: "Listing berhasil dihapus.",
    warning: cleanupFailed
      ? "Data sudah dihapus, tetapi sebagian gambar perlu dibersihkan manual di Cloudinary."
      : null,
  });
}
