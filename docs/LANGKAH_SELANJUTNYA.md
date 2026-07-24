# Langkah setelah mengunduh release final

1. Salin `.env.local` dari proyek yang sekarang sudah berjalan ke root folder release ini.
2. Pada Supabase SQL Editor, jalankan sekali `sql/02_security_hardening_existing_project.sql`.
3. Jalankan pemeriksaan lokal:

```powershell
npm install
npm run lint
npm run build
npm run dev
```

4. Uji cepat: login, upload gambar, tambah/edit/hapus listing, verifikasi admin, moderasi, pencarian, tema, dan mobile.
5. Jika seluruh tes berhasil, push ke GitHub dan import repository tersebut ke Vercel.
6. Masukkan environment variables yang sama ke Vercel, tetapi jangan unggah `.env.local` ke repository.
