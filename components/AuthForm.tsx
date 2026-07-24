"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";

type Props = { mode: "login" | "register" };

function readableAuthError(message: string) {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Email atau password belum benar. Silakan periksa kembali.";
  }

  if (normalized.includes("user already registered")) {
    return "Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.";
  }

  if (normalized.includes("password should be")) {
    return "Password harus terdiri dari minimal 6 karakter.";
  }

  if (normalized.includes("email rate limit")) {
    return "Terlalu banyak percobaan. Tunggu sebentar lalu coba kembali.";
  }

  return message;
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8">
      <path d="M4 6.75h16v10.5H4z" strokeLinejoin="round" />
      <path d="m5 8 7 5 7-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8">
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8">
      <path d="M2.75 12s3.25-5.25 9.25-5.25S21.25 12 21.25 12 18 17.25 12 17.25 2.75 12 2.75 12Z" />
      <circle cx="12" cy="12" r="2.25" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8">
      <path d="M3 3 21 21" strokeLinecap="round" />
      <path d="M10.6 6.9A9.7 9.7 0 0 1 12 6.75c6 0 9.25 5.25 9.25 5.25a16 16 0 0 1-2.2 2.75M6.45 6.5C4 8.15 2.75 12 2.75 12S6 17.25 12 17.25a9.8 9.8 0 0 0 3.1-.5" strokeLinecap="round" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current" strokeWidth="2.2">
      <path d="m5 12.5 4.2 4.2L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AuthForm({ mode }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");

  const isLogin = mode === "login";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setMessageType("error");

    const supabase = createClient();
    const result = isLogin
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    if (result.error) {
      setMessage(readableAuthError(result.error.message));
      setLoading(false);
      return;
    }

    if (!isLogin) {
      setMessageType("success");
      setMessage("Registrasi berhasil. Silakan masuk menggunakan akun yang baru dibuat.");
      setLoading(false);
      setTimeout(() => window.location.assign("/login"), 700);
      return;
    }

    const userId = result.data.user?.id;
    if (!userId) {
      setMessage("Sesi pengguna tidak ditemukan. Silakan coba masuk kembali.");
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    window.location.assign(profile?.role === "admin" ? "/admin" : "/dashboard");
  }

  return (
    <div className="mx-auto grid w-full max-w-[1040px] overflow-hidden rounded-[1.5rem] border border-slate-200/80 sm:rounded-[2rem] bg-white shadow-[0_30px_90px_rgba(15,23,42,0.12)] dark:border-slate-800 dark:bg-slate-950 lg:grid-cols-[1.04fr_0.96fr]">
      <aside className="relative hidden min-h-[570px] overflow-hidden bg-[#0c1b3a] p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:34px_34px]" />

        <div className="relative z-10">
          <Link href="/" aria-label="Kembali ke beranda" className="inline-flex rounded-xl bg-white px-4 py-2.5 shadow-sm">
            <Image src="/sidehustle-logo.svg" alt="SideHustle" width={150} height={40} priority className="h-7 w-auto" />
          </Link>

          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Poliwangi Student Business Hub
          </div>

          <h2 className="mt-5 max-w-md text-[2.25rem] font-bold leading-[1.08] tracking-[-0.045em] text-white">
            Ruang tumbuh untuk usaha mahasiswa.
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-6 text-slate-300">
            Bangun profil, publikasikan produk atau layanan, lalu jangkau lebih banyak orang melalui satu platform yang terpercaya.
          </p>

          <div className="mt-6 space-y-3">
            {[
              "Profil mahasiswa terverifikasi",
              "Kelola seluruh listing dari dashboard",
              "Terhubung langsung dengan calon pelanggan",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm font-medium text-slate-200">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-500/20 text-blue-200">
                  <CheckIcon />
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
          <span>SideHustle Poliwangi</span>
          <span>Aman · Terstruktur · Mudah</span>
        </div>
      </aside>

      <div className="flex flex-col justify-center px-5 py-7 sm:px-8 sm:py-8 lg:min-h-[570px] lg:px-10 lg:py-6 xl:px-12">
        <div className="mx-auto w-full max-w-[430px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              {isLogin ? "Akses dashboard" : "Pendaftaran mahasiswa"}
            </div>
            <Link href="/" className="text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-300">
              ← Beranda
            </Link>
          </div>

          <h1 className="mt-5 text-[1.75rem] font-bold leading-tight tracking-[-0.035em] text-slate-950 dark:text-white sm:text-[2.05rem]">
            {isLogin ? "Selamat datang kembali" : "Mulai bangun profil usahamu"}
          </h1>
          <p className="mt-2 text-[14px] leading-6 text-slate-500 dark:text-slate-400">
            {isLogin
              ? "Masuk untuk mengelola profil, verifikasi, dan seluruh listing milikmu."
              : "Buat akun mahasiswa untuk melengkapi profil, mengajukan verifikasi, dan mempublikasikan listing."}
          </p>

          {message && (
            <div
              role="alert"
              className={`mt-4 flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm leading-6 ${
                messageType === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/35 dark:text-red-300"
              }`}
            >
              <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${messageType === "success" ? "bg-emerald-500" : "bg-red-500"}`} />
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="auth-email" className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Email
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
                  <MailIcon />
                </span>
                <Input
                  id="auth-email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="nama@gmail.com"
                  className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-12 text-[15px] text-slate-900 placeholder:text-slate-400 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:bg-slate-900"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-4">
                <label htmlFor="auth-password" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Password
                </label>
                {isLogin && <span className="text-xs text-slate-400">Minimal 6 karakter</span>}
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
                  <LockIcon />
                </span>
                <Input
                  id="auth-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                  minLength={6}
                  placeholder="Masukkan password"
                  className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-12 pr-12 text-[15px] text-slate-900 placeholder:text-slate-400 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  className="absolute inset-y-0 right-3 grid w-10 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(59,86,246,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(59,86,246,0.3)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-65 dark:focus-visible:ring-blue-900"
            >
              {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
              {loading ? "Memproses..." : isLogin ? "Masuk ke dashboard" : "Buat akun mahasiswa"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-4">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">SideHustle</span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            {isLogin ? "Belum mempunyai akun?" : "Sudah mempunyai akun?"}{" "}
            <Link href={isLogin ? "/register" : "/login"} className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
              {isLogin ? "Daftar sekarang" : "Masuk di sini"}
            </Link>
          </p>

          <p className="mt-4 text-center text-xs leading-5 text-slate-400">
            Dengan melanjutkan, kamu menyetujui penggunaan platform untuk publikasi usaha mahasiswa Poliwangi.
          </p>
        </div>
      </div>
    </div>
  );
}
