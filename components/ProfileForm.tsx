"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { PublicProfile } from "@/types/product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ProgramStudySelect from "@/components/ProgramStudySelect";
import ProfileAvatar from "@/components/ProfileAvatar";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProfileForm({ profile }: { profile: PublicProfile }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile.avatar_url);
  const [removeAvatar, setRemoveAvatar] = useState(false);

  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith("blob:")) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  function choosePhoto() {
    fileInputRef.current?.click();
  }

  function changePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setError(null);
    setMessage(null);
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setError("Gunakan file JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      setError("Ukuran foto maksimal 2 MB.");
      event.target.value = "";
      return;
    }

    if (avatarPreview?.startsWith("blob:")) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setRemoveAvatar(false);
  }

  function deletePhoto() {
    if (avatarPreview?.startsWith("blob:")) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(null);
    setAvatarPreview(null);
    setRemoveAvatar(true);
    setError(null);
    setMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData(event.currentTarget);
    if (avatarFile) formData.set("avatar", avatarFile);
    formData.set("remove_avatar", removeAvatar ? "true" : "false");

    try {
      const response = await fetch("/api/profile", { method: "POST", body: formData });
      const result = (await response.json()) as { error?: string; profile?: PublicProfile };
      if (!response.ok || !result.profile) throw new Error(result.error ?? "Profil gagal disimpan.");

      setAvatarFile(null);
      setRemoveAvatar(false);
      setAvatarPreview(result.profile.avatar_url);
      setMessage("Profil berhasil disimpan.");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Profil gagal disimpan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-5 sm:px-8">
        <p className="font-black text-slate-950">Informasi profil</p>
        <p className="mt-1 text-sm text-slate-500">Data publik akan tampil pada halaman profil pemilik listing.</p>
      </div>

      <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
        {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 sm:col-span-2">{message}</div>}
        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 sm:col-span-2">{error}</div>}

        <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:col-span-2">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <ProfileAvatar src={avatarPreview} name={profile.full_name} size="xl" className="border-4 border-white shadow-md" />
            <div className="min-w-0 flex-1">
              <p className="font-black text-slate-950">Foto profil mahasiswa</p>
              <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">Foto ini tampil pada sidebar, kartu listing, detail usaha, dan profil publik.</p>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={changePhoto} className="sr-only" />
              <div className="mt-4 flex flex-wrap gap-2">
                <Button type="button" onClick={choosePhoto} variant="outline">{avatarPreview ? "Ganti foto" : "Pilih foto"}</Button>
                {avatarPreview && <Button type="button" onClick={deletePhoto} variant="outline" className="text-rose-600 hover:text-rose-700">Hapus foto</Button>}
              </div>
              <p className="mt-3 text-xs text-slate-400">JPG, PNG, atau WebP. Maksimal 2 MB.</p>
            </div>
          </div>
        </section>

        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-black text-slate-700">Nama lengkap</label>
          <Input name="full_name" defaultValue={profile.full_name} minLength={3} maxLength={100} required />
        </div>
        <div>
          <label className="mb-2 block text-sm font-black text-slate-700">NIM</label>
          <Input name="nim" defaultValue={profile.nim ?? ""} inputMode="numeric" pattern="[0-9]{5,20}" required />
        </div>
        <div>
          <label className="mb-2 block text-sm font-black text-slate-700">Angkatan</label>
          <Input name="cohort" defaultValue={profile.cohort ?? ""} inputMode="numeric" pattern="[0-9]{4}" placeholder="2023" required />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="program-study" className="mb-2 block text-sm font-black text-slate-700">Program studi</label>
          <ProgramStudySelect id="program-study" name="program_study" defaultValue={profile.program_study ?? ""} required />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-black text-slate-700">Bio singkat</label>
          <Textarea name="bio" defaultValue={profile.bio ?? ""} rows={5} minLength={10} maxLength={500} required />
        </div>
        <div>
          <label className="mb-2 block text-sm font-black text-slate-700">WhatsApp</label>
          <Input name="whatsapp" defaultValue={profile.whatsapp ?? ""} placeholder="628xxxxxxxxxx" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-black text-slate-700">Instagram</label>
          <Input name="instagram" defaultValue={profile.instagram ?? ""} placeholder="username" />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={loading} className="w-full sm:w-auto">{loading ? "Menyimpan..." : "Simpan profil"}</Button>
        </div>
      </div>
    </form>
  );
}
