# Panduan Presentasi SideHustle Poliwangi

## Durasi yang disarankan: 3–5 menit

### 1. Pembukaan

SideHustle Poliwangi adalah katalog produk dan layanan mahasiswa Politeknik Negeri Banyuwangi. Aplikasi mengintegrasikan Next.js, Supabase, Cloudinary, dan Vercel dalam satu alur full-stack.

### 2. Demo sebagai pengunjung

- Buka landing page tanpa login.
- Tunjukkan pencarian dan filter kategori.
- Buka detail listing.
- Tunjukkan galeri, harga, ketersediaan, profil pemilik, badge verifikasi, dan tombol kontak.

### 3. Demo autentikasi dan mahasiswa

- Registrasi atau login melalui Supabase Auth.
- Tunjukkan bahwa dashboard terlindungi.
- Buka profil mahasiswa dan jelaskan foto disimpan di Cloudinary, sedangkan URL disimpan di Supabase.
- Tunjukkan akun belum terverifikasi hanya dapat menyimpan draft.
- Ajukan verifikasi mahasiswa.

### 4. Demo admin

- Login sebagai admin.
- Buka antrean verifikasi.
- Setujui atau tolak pengajuan dengan alasan.
- Tunjukkan halaman pengguna dan moderasi listing.

### 5. Demo CRUD dan Cloudinary

- Buat listing dengan cover dan galeri.
- Tunjukkan data di tabel `products` Supabase.
- Edit listing dan ganti gambar.
- Hapus listing dan jelaskan aset Cloudinary ikut dibersihkan.

### 6. Keamanan

- Row Level Security membatasi pengguna agar hanya mengelola data miliknya.
- Publik hanya membaca listing yang dipublikasikan dan lolos moderasi.
- API Secret Cloudinary hanya digunakan pada server.
- Role dan status verifikasi tidak dapat diubah sendiri oleh mahasiswa.

### 7. Penutup

Tunjukkan URL Vercel, repository, README, dan hasil `npm run build` tanpa TypeScript error.

## Jawaban singkat pertanyaan refleksi

**Mengapa Cloudinary API Secret harus berada di server?**  
Karena secret memberikan hak untuk mengelola aset. Jika dikirim ke browser, orang lain dapat menyalahgunakannya.

**Apa fungsi RLS Supabase?**  
RLS menjalankan aturan akses pada database, sehingga pengguna hanya dapat membaca atau mengubah data yang diizinkan.

**Apa perbedaan Server Component dan Client Component?**  
Server Component berjalan di server dan cocok untuk membaca data atau menjaga rahasia. Client Component berjalan di browser dan digunakan untuk interaksi, state, serta event pengguna.

**Mengapa URL gambar disimpan di database?**  
File media dikelola Cloudinary, sedangkan database hanya menyimpan referensinya. Database menjadi lebih ringan dan gambar dapat dioptimalkan oleh Cloudinary.

**Kendala saat deployment ke Vercel?**  
Biasanya environment variables, URL redirect Supabase, konfigurasi domain gambar, atau perbedaan build lokal dan produksi. Solusinya adalah menyamakan environment variables dan menguji seluruh alur pada URL produksi.
