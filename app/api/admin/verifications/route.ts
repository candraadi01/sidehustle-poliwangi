import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const reviewSchema = z.discriminatedUnion("decision", [
  z.object({
    userId: z.string().uuid(),
    decision: z.literal("approved"),
    reason: z.string().optional(),
  }),
  z.object({
    userId: z.string().uuid(),
    decision: z.literal("rejected"),
    reason: z.string().trim().min(5, "Alasan penolakan minimal 5 karakter.").max(500),
  }),
]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Kamu harus login terlebih dahulu." }, { status: 401 });
  }

  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (adminProfile?.role !== "admin") {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Data permintaan tidak valid." }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data verifikasi tidak valid." },
      { status: 400 },
    );
  }

  const { error } = await supabase.rpc("admin_review_verification", {
    p_user_id: parsed.data.userId,
    p_decision: parsed.data.decision,
    p_reason: parsed.data.reason ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    message: parsed.data.decision === "approved" ? "Mahasiswa berhasil diverifikasi." : "Pengajuan berhasil ditolak.",
  });
}
