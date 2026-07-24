# SideHustle Poliwangi

SideHustle Poliwangi adalah aplikasi katalog produk dan layanan mahasiswa Politeknik Negeri Banyuwangi. Pengunjung dapat menjelajahi listing tanpa login, sedangkan mahasiswa terverifikasi dapat mengelola listing miliknya. Admin bertugas memverifikasi mahasiswa dan memoderasi listing.

Proyek ini dikembangkan sesuai ketentuan tugas full-stack menggunakan **Next.js, Supabase, Cloudinary, dan Vercel**.

## Fitur utama

### Pengunjung

- Melihat katalog tanpa login.
- Mencari listing berdasarkan nama atau deskripsi.
- Memfilter berdasarkan delapan kategori.
- Melihat detail, galeri, harga, ketersediaan, dan lokasi.
- Melihat profil pemilik dan badge mahasiswa terverifikasi.
- Menghubungi pemilik melalui WhatsApp atau Instagram.
- Menggunakan tema terang atau gelap.

### Mahasiswa

- Registrasi, login, logout, dan proteksi dashboard.
- Mengisi profil mahasiswa dan mengganti foto profil.
- Mengajukan verifikasi dengan bukti mahasiswa.
- Menyimpan listing sebagai draft.
- Mempublikasikan listing setelah diverifikasi admin.
- Menambah, melihat, mengedit, dan menghapus listing milik sendiri.
- Mengunggah cover dan maksimal empat foto galeri melalui Cloudinary.
- Melihat status listing yang dinonaktifkan admin tanpa dapat memublikasikannya kembali.

### Admin

- Dashboard statistik sederhana.
- Melihat daftar pengguna.
- Menyetujui atau menolak verifikasi mahasiswa dengan alasan.
- Melihat seluruh listing.
- Menonaktifkan dan mengaktifkan kembali listing.
- Menghapus listing secara permanen beserta aset Cloudinary.

## Stack

| Bagian | Teknologi |
|---|---|
| Framework | Next.js 16 App Router + TypeScript |
| Antarmuka | React 19 + Tailwind CSS 4 + Radix UI |
| Autentikasi dan database | Supabase Auth + PostgreSQL + Row Level Security |
| Media | Cloudinary |
| Validasi | Zod |
| Deployment | Vercel |

## Struktur utama

```text
app/
├── (auth)/login dan register
├── products/[id]
├── sellers/[id]
├── dashboard/
├── admin/
├── api/products/
├── api/profile/
├── api/verification/
├── api/admin/
└── api/upload/
components/
lib/
sql/
public/
```

## Persiapan lokal

### 1. Instal dependency

```bash
npm install
```

### 2. Siapkan Supabase

1. Buat project baru di Supabase.
2. Buka **SQL Editor**.
3. Untuk database baru, jalankan `sql/00_complete_setup.sql`.
4. Untuk database SideHustle yang sudah dibuat selama pengembangan, jalankan sekali `sql/02_security_hardening_existing_project.sql`.
5. Nonaktifkan konfirmasi email sementara bila diperlukan untuk pengujian lokal.
6. Registrasikan akun admin melalui aplikasi.
7. Ubah email pada `sql/01_make_admin.sql`, lalu jalankan file tersebut bila akun belum berstatus admin.

SQL lengkap membuat tabel, trigger profil, fungsi verifikasi, fungsi moderasi, view profil publik, index, hak akses kolom, seluruh RLS policy, dan validasi kepemilikan referensi Cloudinary.

### 3. Siapkan Cloudinary

Buat API key Cloudinary dengan akses yang dapat mengunggah dan menghapus media. Simpan API Secret hanya pada environment server.

### 4. Environment variables

Salin `.env.example` menjadi `.env.local`, kemudian isi:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Gunakan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` untuk key baru. `NEXT_PUBLIC_SUPABASE_ANON_KEY` hanya diperlukan sebagai fallback untuk project yang masih menggunakan legacy anon key; mengisi keduanya dengan publishable key yang sama juga didukung.

Jangan menambahkan `.env.local` ke repository.

### 5. Jalankan aplikasi

```bash
npm run dev
```

Buka alamat yang muncul di terminal, biasanya `http://localhost:3000`.

## Pemeriksaan kualitas

```bash
npm run lint
npm run build
```

Build produksi harus selesai tanpa TypeScript error sebelum deployment.

## Keamanan

- Dashboard dilindungi oleh sesi Supabase.
- Pengguna hanya dapat mengubah dan menghapus listing miliknya.
- Listing yang diblokir admin tidak dapat diedit atau dipublikasikan ulang oleh pemilik.
- Publik hanya dapat membaca listing berstatus `published` dan lolos moderasi.
- Status verifikasi dan role admin tidak dapat diubah oleh mahasiswa.
- Operasi sensitif Cloudinary dijalankan melalui route handler server.
- Aset listing baru ditempatkan pada folder Cloudinary berdasarkan `user_id`.
- Trigger database menolak referensi Cloudinary baru yang tidak sesuai dengan pemilik akun.
- API Secret Cloudinary tidak memakai prefix `NEXT_PUBLIC_`.

## Deployment ke Vercel

1. Push repository ke GitHub atau GitLab.
2. Import repository pada Vercel.
3. Tambahkan semua environment variables pada **Project Settings → Environment Variables**.
4. Deploy.
5. Uji registrasi, login, upload, CRUD, verifikasi, moderasi, dan tampilan mobile pada URL produksi.

## Checklist pengujian

- [ ] Pengguna baru dapat registrasi.
- [ ] Pengguna dapat login dan logout.
- [ ] Dashboard tidak dapat dibuka tanpa login.
- [ ] Profil dan foto mahasiswa dapat disimpan.
- [ ] Pengajuan verifikasi dapat dikirim.
- [ ] Admin dapat menyetujui dan menolak verifikasi.
- [ ] Listing dapat dibuat dengan gambar Cloudinary.
- [ ] URL dan `public_id` tersimpan di Supabase.
- [ ] Katalog dapat dibuka tanpa login.
- [ ] Pengguna hanya dapat mengedit dan menghapus listing sendiri.
- [ ] Harga dan stok negatif ditolak.
- [ ] Listing yang diblokir admin tidak tampil di katalog.
- [ ] Tampilan nyaman pada desktop dan mobile.
- [ ] `npm run build` berhasil.
- [ ] Seluruh fitur berjalan pada URL Vercel.

## Alur demo presentasi

1. Buka katalog sebagai pengunjung.
2. Gunakan pencarian dan filter kategori.
3. Buka detail listing dan profil pemilik.
4. Login sebagai mahasiswa belum terverifikasi dan tunjukkan publikasi terkunci.
5. Lengkapi profil dan ajukan verifikasi.
6. Login sebagai admin, lalu setujui pengajuan.
7. Login kembali sebagai mahasiswa, buat dan publikasikan listing.
8. Edit listing dan ganti gambar.
9. Tunjukkan moderasi admin.
10. Hapus listing dan cek data Supabase serta aset Cloudinary.
