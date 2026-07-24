import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">404</p>
      <h1 className="mt-4 text-4xl font-black tracking-[-0.045em] text-slate-950">Halaman atau listing tidak ditemukan.</h1>
      <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-500">Listing mungkin masih berupa draft, telah dinonaktifkan, atau alamat yang dibuka tidak sesuai.</p>
      <Link href="/" className="mt-8 inline-flex rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white hover:bg-blue-700">Kembali ke beranda</Link>
    </section>
  );
}
