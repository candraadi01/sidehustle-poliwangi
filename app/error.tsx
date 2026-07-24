"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-red-600">Terjadi kesalahan</p>
      <h1 className="mt-4 text-4xl font-black tracking-[-0.045em] text-slate-950">Halaman belum dapat ditampilkan.</h1>
      <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-500">Coba muat ulang proses ini. Jika tetap gagal, periksa konfigurasi environment dan koneksi backend.</p>
      <button type="button" onClick={reset} className="mt-8 rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white hover:bg-blue-700">Coba lagi</button>
    </section>
  );
}
