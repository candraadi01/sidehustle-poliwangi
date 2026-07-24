import { NextResponse } from "next/server";
import { getCloudinary } from "@/lib/cloudinary";
import {
  collectProductPublicIds,
  extractPublicIdsFromUnknown,
  isUserListingAsset,
} from "@/lib/cloudinary-assets";
import { createClient } from "@/lib/supabase/server";
import { productSchema } from "@/lib/validations";

async function cleanupAssets(publicIds: string[], userId: string) {
  const ownedIds = [...new Set(publicIds)].filter((publicId) => isUserListingAsset(publicId, userId));
  if (ownedIds.length === 0) return;

  const cloudinary = getCloudinary();
  await Promise.allSettled(ownedIds.map((publicId) => cloudinary.uploader.destroy(publicId)));
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Kamu harus login untuk membuat listing." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data listing tidak valid." }, { status: 400 });
  }

  const uploadedIds = extractPublicIdsFromUnknown(body);
  const parsed = productSchema.safeParse(body);

  if (!parsed.success) {
    await cleanupAssets(uploadedIds, user.id);
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
      { status: 400 },
    );
  }

  const assetIds = collectProductPublicIds(parsed.data);
  if (assetIds.some((publicId) => !isUserListingAsset(publicId, user.id))) {
    await cleanupAssets(assetIds, user.id);
    return NextResponse.json({ error: "Aset gambar tidak sesuai dengan akun yang sedang login." }, { status: 403 });
  }

  if (parsed.data.listing_status === "published") {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("verification_status")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.verification_status !== "verified") {
      await cleanupAssets(assetIds, user.id);
      return NextResponse.json(
        { error: "Akun harus diverifikasi admin sebelum listing dapat dipublikasikan." },
        { status: 403 },
      );
    }
  }

  const automaticAvailabilityStatus =
    parsed.data.stock <= 0 ? "unavailable" : parsed.data.stock <= 3 ? "limited" : "available";

  const { data: createdProduct, error } = await supabase
    .from("products")
    .insert({
      ...parsed.data,
      availability_status: automaticAvailabilityStatus,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error) {
    await cleanupAssets(assetIds, user.id);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(
    {
      id: createdProduct.id,
      message:
        parsed.data.listing_status === "published"
          ? "Listing berhasil dipublikasikan."
          : "Listing berhasil disimpan sebagai draft.",
    },
    { status: 201 },
  );
}
