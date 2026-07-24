import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudinary } from "@/lib/cloudinary";
import { createClient } from "@/lib/supabase/server";

const moderationSchema = z.object({
  productId: z.string().uuid("ID listing tidak valid."),
  action: z.enum(["block", "restore"]),
});

const deleteSchema = z.object({
  productId: z.string().uuid("ID listing tidak valid."),
});

type DeletedAssets = {
  image_public_id?: string | null;
  gallery?: Array<{ public_id?: string | null }>;
};

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, error: NextResponse.json({ error: "Kamu harus login terlebih dahulu." }, { status: 401 }) };
  }

  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (adminProfile?.role !== "admin") {
    return { supabase, error: NextResponse.json({ error: "Akses admin diperlukan." }, { status: 403 }) };
  }

  return { supabase, error: null };
}

export async function POST(request: Request) {
  const { supabase, error: accessError } = await requireAdmin();
  if (accessError) return accessError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data permintaan tidak valid." }, { status: 400 });
  }

  const parsed = moderationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data moderasi tidak valid." }, { status: 400 });
  }

  const { error } = await supabase.rpc("admin_set_listing_moderation", {
    p_product_id: parsed.data.productId,
    p_action: parsed.data.action,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({
    success: true,
    message: parsed.data.action === "block"
      ? "Listing dikunci dan disembunyikan dari katalog publik. Pemilik tetap dapat melihat statusnya di dashboard."
      : "Listing berhasil diaktifkan kembali oleh admin.",
  });
}

export async function DELETE(request: Request) {
  const { supabase, error: accessError } = await requireAdmin();
  if (accessError) return accessError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data permintaan tidak valid." }, { status: 400 });
  }

  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "ID listing tidak valid." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("admin_delete_listing", {
    p_product_id: parsed.data.productId,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const assets = (data ?? {}) as DeletedAssets;
  const publicIds = [
    assets.image_public_id,
    ...(assets.gallery ?? []).map((item) => item.public_id),
  ].filter((publicId): publicId is string => Boolean(publicId));

  let cleanupWarning: string | null = null;
  try {
    await Promise.all(publicIds.map((publicId) => getCloudinary().uploader.destroy(publicId)));
  } catch {
    cleanupWarning = "Data listing sudah dihapus, tetapi sebagian aset Cloudinary perlu dibersihkan manual.";
  }

  return NextResponse.json({
    success: true,
    message: "Listing berhasil dihapus permanen oleh admin.",
    warning: cleanupWarning,
  });
}
