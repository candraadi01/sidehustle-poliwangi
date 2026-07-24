# Checklist sebelum deployment

- [ ] `.env.local` tidak ada di repository.
- [ ] `.gitignore` memuat `.env`, `.env.local`, `.env*.local`, `.next`, dan `node_modules`.
- [ ] API Key Cloudinary yang bocor sudah dinonaktifkan.
- [ ] `sql/00_complete_setup.sql` tersimpan di repository.
- [ ] `sql/02_security_hardening_existing_project.sql` sudah dijalankan pada database pengembangan.
- [ ] Akun admin telah dibuat melalui `sql/01_make_admin.sql`.
- [ ] Registrasi, login, logout, dan proteksi dashboard berhasil.
- [ ] Profil, foto profil, dan verifikasi mahasiswa berhasil.
- [ ] Tambah, edit, hapus, cover, dan galeri listing berhasil.
- [ ] Admin dapat approve/reject dan moderasi listing.
- [ ] Katalog publik hanya menampilkan listing aktif.
- [ ] Search, filter, mobile, dan tema berhasil.
- [ ] `npm run lint` berhasil.
- [ ] `npm run build` berhasil.
- [ ] Environment variables sudah dimasukkan ke Vercel.
- [ ] Seluruh alur diuji kembali pada URL Vercel.
