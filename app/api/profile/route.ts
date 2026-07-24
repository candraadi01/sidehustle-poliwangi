import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCloudinary } from "@/lib/cloudinary";
import { isPoliwangiProgramStudy } from "@/lib/poliwangi-programs";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function cleanText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeWhatsApp(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return digits;
}

function normalizeInstagram(value: string) {
  const clean = value.replace(/^@/, "").trim();
  return clean || null;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Kamu harus login." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const fullName = cleanText(formData.get("full_name"));
    const nim = cleanText(formData.get("nim"));
    const programStudy = cleanText(formData.get("program_study"));
    const cohort = cleanText(formData.get("cohort"));
    const bio = cleanText(formData.get("bio"));
    const whatsapp = normalizeWhatsApp(cleanText(formData.get("whatsapp")));
    const instagram = normalizeInstagram(cleanText(formData.get("instagram")));
    const removeAvatar = cleanText(formData.get("remove_avatar")) === "true";
    const avatar = formData.get("avatar");

    if (fullName.length < 3 || fullName.length > 100) {
      return NextResponse.json({ error: "Nama lengkap harus 3–100 karakter." }, { status: 400 });
    }
    if (!/^\d{5,20}$/.test(nim)) {
      return NextResponse.json({ error: "NIM harus berupa 5–20 angka." }, { status: 400 });
    }
    if (!isPoliwangiProgramStudy(programStudy)) {
      return NextResponse.json({ error: "Pilih program studi yang tersedia." }, { status: 400 });
    }
    if (!/^\d{4}$/.test(cohort)) {
      return NextResponse.json({ error: "Angkatan harus berupa 4 angka, misalnya 2023." }, { status: 400 });
    }
    if (bio.length < 10 || bio.length > 500) {
      return NextResponse.json({ error: "Bio harus 10–500 karakter." }, { status: 400 });
    }
    if (whatsapp && (whatsapp.length < 10 || whatsapp.length > 15)) {
      return NextResponse.json({ error: "Nomor WhatsApp tidak valid." }, { status: 400 });
    }
    if (instagram && !/^[A-Za-z0-9._]{1,30}$/.test(instagram)) {
      return NextResponse.json({ error: "Username Instagram tidak valid." }, { status: 400 });
    }

    const { data: oldProfile, error: oldProfileError } = await supabase
      .from("profiles")
      .select("avatar_url, avatar_public_id")
      .eq("id", user.id)
      .single();

    if (oldProfileError) {
      return NextResponse.json({ error: "Profil tidak ditemukan." }, { status: 404 });
    }

    let avatarUrl: string | null = oldProfile.avatar_url ?? null;
    let avatarPublicId: string | null = oldProfile.avatar_public_id ?? null;
    let newPublicId: string | null = null;

    if (avatar instanceof File && avatar.size > 0) {
      if (!ALLOWED_AVATAR_TYPES.has(avatar.type)) {
        return NextResponse.json({ error: "Foto harus JPG, PNG, atau WebP." }, { status: 400 });
      }
      if (avatar.size > MAX_AVATAR_SIZE) {
        return NextResponse.json({ error: "Ukuran foto maksimal 2 MB." }, { status: 400 });
      }

      const buffer = Buffer.from(await avatar.arrayBuffer());
      const cloudinary = getCloudinary();
      const uploaded = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `sidehustle-poliwangi/profiles/${user.id}`,
            resource_type: "image",
            transformation: [
              { width: 800, height: 800, crop: "fill", gravity: "auto" },
              { quality: "auto", fetch_format: "auto" },
            ],
          },
          (error, result) => {
            if (error || !result) return reject(error ?? new Error("Upload foto gagal."));
            resolve({ secure_url: result.secure_url, public_id: result.public_id });
          },
        );
        stream.end(buffer);
      });

      avatarUrl = uploaded.secure_url;
      avatarPublicId = uploaded.public_id;
      newPublicId = uploaded.public_id;
    } else if (removeAvatar) {
      avatarUrl = null;
      avatarPublicId = null;
    }

    const { data: updatedProfile, error: updateError } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        nim,
        program_study: programStudy,
        cohort,
        bio,
        whatsapp,
        instagram,
        avatar_url: avatarUrl,
        avatar_public_id: avatarPublicId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)
      .select("id, email, full_name, nim, program_study, cohort, bio, whatsapp, instagram, avatar_url, verification_status, submitted_at, verified_at, rejection_reason")
      .single();

    if (updateError) {
      if (newPublicId) {
        await getCloudinary().uploader.destroy(newPublicId).catch(() => undefined);
      }
      const message = updateError.code === "23505" ? "NIM sudah digunakan akun lain." : updateError.message;
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const oldPublicId = oldProfile.avatar_public_id as string | null;
    if (oldPublicId && oldPublicId !== avatarPublicId) {
      await getCloudinary().uploader.destroy(oldPublicId).catch(() => undefined);
    }

    return NextResponse.json({ profile: updatedProfile });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Profil gagal disimpan." },
      { status: 500 },
    );
  }
}
