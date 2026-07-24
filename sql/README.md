# SQL SideHustle Poliwangi

## Database baru

Jalankan berurutan melalui Supabase SQL Editor:

1. `00_complete_setup.sql`
2. Registrasikan akun admin melalui aplikasi.
3. Ubah placeholder email pada `01_make_admin.sql`, lalu jalankan.

## Database yang sudah dibuat selama pengembangan

Database lama tidak perlu dibuat ulang. Jalankan sekali:

1. `02_security_hardening_existing_project.sql`

File ini hanya menambah validasi kepemilikan referensi Cloudinary dan memperketat fungsi pengajuan verifikasi. File tersebut tidak menghapus akun, profil, listing, atau aset.

## Keterangan

- `00_complete_setup.sql` bersifat idempotent dan juga dapat dijalankan kembali untuk menyelaraskan seluruh schema, function, trigger, privilege, dan RLS policy.
- `01_make_admin.sql` hanya mengubah akun yang sudah terdaftar menjadi admin.
- Jangan menyimpan kredensial Supabase atau Cloudinary di file SQL.
