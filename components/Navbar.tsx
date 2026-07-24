import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";
import SearchField from "@/components/SearchField";

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="2">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

export default async function Navbar() {
  const supabase = await createClient();
  const user = (await supabase.auth.getUser()).data.user;
  let isAdmin = false;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    isAdmin = profile?.role === "admin";
  }

  const createListingHref = user ? "/dashboard/products/new" : "/register";

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-blue-950/[0.08] bg-white/95 shadow-[0_5px_24px_rgba(30,58,138,.05)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-5 lg:gap-5 lg:px-8 lg:py-3">
          <Link href="/" className="flex min-w-0 shrink-0 items-center gap-3" aria-label="SideHustle — Halaman utama">
            <Image
              src="/sidehustle-logo.svg"
              alt="SideHustle"
              width={170}
              height={40}
              priority
              className="h-8 w-auto max-w-[9.25rem] sm:h-9 sm:max-w-none lg:h-10"
            />
            <span className="hidden border-l border-blue-950/10 pl-3 text-[9px] font-bold uppercase leading-4 tracking-[0.14em] text-slate-500 xl:block">
              Poliwangi<br />Student Hub
            </span>
          </Link>

          <div className="hidden min-w-0 max-w-xl flex-1 lg:block"><SearchField /></div>

          <nav className="ml-auto hidden shrink-0 items-center gap-1 lg:flex xl:gap-2" aria-label="Navigasi utama">
            {!isAdmin && (
              <Link href={createListingHref} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#38a9f5] via-[#4877f2] to-[#6437f5] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(73,95,232,.22)] hover:-translate-y-0.5">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current" strokeWidth="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Buat Listing
              </Link>
            )}
            <Link href="/#explore" className="rounded-full px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700">Jelajahi</Link>
            <Link href="/#about" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700 xl:block">Cara Kerja</Link>
            {isAdmin ? (
              <>
                <Link href="/admin" className="rounded-full bg-blue-950 px-4 py-2 text-sm font-bold text-white hover:bg-blue-900">Panel Admin</Link>
                <LogoutButton className="rounded-full px-4 py-2" />
              </>
            ) : user ? (
              <>
                <Link href="/dashboard" className="rounded-full px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">Dashboard</Link>
                <LogoutButton className="rounded-full px-4 py-2" />
              </>
            ) : (
              <Link href="/login" className="rounded-full px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">Login</Link>
            )}
            <ThemeToggle />
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <details className="mobile-nav-details relative">
              <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700" aria-label="Buka menu navigasi">
                <MenuIcon />
              </summary>
              <div className="absolute right-0 top-12 z-[70] w-[min(19rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_22px_65px_rgba(15,23,42,.2)]">
                {!isAdmin && (
                  <Link href={createListingHref} className="flex items-center justify-center rounded-xl bg-gradient-to-r from-[#38a9f5] via-[#4877f2] to-[#6437f5] px-4 py-3 text-sm font-bold text-white">
                    Buat Listing
                  </Link>
                )}
                <div className="mt-1 grid gap-1">
                  <Link href="/#explore" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">Jelajahi</Link>
                  <Link href="/#about" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">Cara Kerja</Link>
                  {isAdmin ? (
                    <>
                      <Link href="/admin" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">Panel Admin</Link>
                      <LogoutButton className="h-11 w-full justify-center rounded-xl" />
                    </>
                  ) : user ? (
                    <>
                      <Link href="/dashboard" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">Dashboard</Link>
                      <LogoutButton className="h-11 w-full justify-center rounded-xl" />
                    </>
                  ) : (
                    <Link href="/login" className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">Login</Link>
                  )}
                </div>
              </div>
            </details>
          </div>
        </div>
        <div className="border-t border-blue-950/[0.06] px-3 py-2.5 sm:px-5 lg:hidden"><SearchField mobile /></div>
      </header>
    </>
  );
}
