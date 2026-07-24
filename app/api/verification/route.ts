import { NextResponse } from "next/server";
import { getCloudinary } from "@/lib/cloudinary";
import { createClient } from "@/lib/supabase/server";

const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;
const ALLOWED_DOCUMENT_TYPES = ["image/jpeg", "image/png", "image/webp"];

function isProfileComplete(profile: {
  full_name: string | null;
  nim: string | null;
  program_study: string | null;
  cohort: string | null;
  bio: string | null;
}) {
  return Boolean(
    profile.full_name?.trim() &&
      profile.nim?.trim() &&
      profile.program_study?.trim() &&
      profile.cohort?.trim() &&
      profile.bio?.trim(),
  );
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Kamu harus login terlebih dahulu." }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "full_name, nim, program_study, cohort, bio, verification_status, verification_document_public_id",
    )
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return NextResponse.json({ error: "Profil mahasiswa tidak ditemukan." }, { status: 404 });
  }

  if (!isProfileComplete(profile)) {
    return NextResponse.json(
      { error: "Lengkapi profil mahasiswa sebelum mengajukan verifikasi." },
      { status: 400 },
    );
  }

  if (!["unverified", "rejected"].includes(profile.verification_status)) {
    return NextResponse.json(
      { error: "Pengajuan tidak dapat dikirim pada status akun saat ini." },
      { status: 409 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("document");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Foto bukti mahasiswa wajib dipilih." }, { status: 400 });
  }

  if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Gunakan foto JPG, PNG, atau WebP." },
      { status: 400 },
    );
  }

  if (file.size > MAX_DOCUMENT_SIZE) {
    return NextResponse.json({ error: "Ukuran foto maksimal 5 MB." }, { status: 400 });
  }

  const cloudinary = getCloudinary();
  const buffer = Buffer.from(await file.arrayBuffer());

  let uploadedPublicId: string | null = null;

  try {
    const uploaded = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `sidehustle-poliwangi/verifications/${user.id}`,
          resource_type: "image",
          transformation: [{ quality: "auto", fetch_format: "auto" }],
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error("Upload bukti mahasiswa gagal."));
            return;
          }
          resolve({ secure_url: result.secure_url, public_id: result.public_id });
        },
      );
      stream.end(buffer);
    });

    uploadedPublicId = uploaded.public_id;

    const { error: submitError } = await supabase.rpc("submit_verification", {
      p_document_url: uploaded.secure_url,
      p_document_public_id: uploaded.public_id,
    });

    if (submitError) {
      throw new Error(submitError.message);
    }

    const previousPublicId = profile.verification_document_public_id;
    if (previousPublicId && previousPublicId !== uploaded.public_id) {
      await cloudinary.uploader.destroy(previousPublicId, { resource_type: "image" }).catch(() => undefined);
    }

    return NextResponse.json({
      success: true,
      message: "Pengajuan verifikasi berhasil dikirim.",
    });
  } catch (error) {
    if (uploadedPublicId) {
      await cloudinary.uploader.destroy(uploadedPublicId, { resource_type: "image" }).catch(() => undefined);
    }

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Pengajuan verifikasi gagal dikirim.",
      },
      { status: 500 },
    );
  }
}
