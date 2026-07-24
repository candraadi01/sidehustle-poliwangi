"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PublicProfile, VerificationStatus } from "@/types/product";
import ProfileAvatar from "@/components/ProfileAvatar";
import VerificationBadge from "@/components/VerificationBadge";
import LogoutButton from "@/components/LogoutButton";

const iconPaths = {
  overview: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
  listing: <><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></>,
  add: <><path d="M12 5v14M5 12h14"/></>,
  profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  verify: <><path d="m9 12 2 2 4-4"/><path d="M12 3 4.5 6v5.5c0 4.4 3.2 7.8 7.5 9.5 4.3-1.7 7.5-5.1 7.5-9.5V6L12 3Z"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
  external: <><path d="M14 3h7v7M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
} as const;

type IconName = keyof typeof iconPaths;

type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: IconName;
  exact?: boolean;
};

const studentItems: NavItem[] = [
  { href: "/dashboard", label: "Ringkasan", description: "Performa usaha", icon: "overview", exact: true },
  { href: "/dashboard#my-listings", label: "Listing saya", description: "Draft & publik", icon: "listing" },
  { href: "/dashboard/products/new", label: "Buat listing", description: "Tambahkan usaha", icon: "add" },
  { href: "/dashboard/profile", label: "Profil mahasiswa", description: "Identitas publik", icon: "profile" },
  { href: "/dashboard/verification", label: "Verifikasi akun", description: "Status mahasiswa", icon: "verify" },
];

const adminItems: NavItem[] = [
  { href: "/admin", label: "Ringkasan", description: "Aktivitas platform", icon: "overview", exact: true },
  { href: "/admin/verifications", label: "Verifikasi", description: "Antrean mahasiswa", icon: "verify" },
  { href: "/admin/listings", label: "Moderasi listing", description: "Kontrol katalog", icon: "shield" },
  { href: "/admin/users", label: "Pengguna", description: "Akun mahasiswa", icon: "users" },
];

const studentStatusStyle: Record<Exclude<VerificationStatus, "verified">, { label: string; className: string }> = {
  unverified: { label: "BELUM VERIF", className: "bg-slate-400/15 text-slate-300" },
  pending: { label: "MENUNGGU", className: "bg-amber-400/15 text-amber-300" },
  rejected: { label: "DITOLAK", className: "bg-rose-400/15 text-rose-300" },
  suspended: { label: "DITANGGUHKAN", className: "bg-rose-400/15 text-rose-300" },
};

function SidebarIcon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} fill-none stroke-current`} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name]}
    </svg>
  );
}

function StudentVerificationStatus({ status }: { status: VerificationStatus }) {
  if (status === "verified") return <VerificationBadge compact />;
  const config = studentStatusStyle[status];
  return <span className={`rounded-full px-2 py-1 text-[9px] font-black ${config.className}`}>{config.label}</span>;
}

export default function PortalSidebar({
  mode,
  profile,
  admin,
}: {
  mode: "student" | "admin";
  profile?: PublicProfile | null;
  admin?: { name: string; email: string } | null;
}) {
  const pathname = usePathname();
  const items = mode === "student" ? studentItems : adminItems;
  const displayName = mode === "student" ? profile?.full_name ?? "Mahasiswa" : admin?.name ?? "Admin SideHustle";
  const subtitle = mode === "student" ? profile?.program_study ?? "Pemilik usaha" : admin?.email ?? "Pengelola platform";
  const avatar = mode === "student" ? profile?.avatar_url : null;
  const verificationStatus = profile?.verification_status ?? "unverified";

  function isActive(item: NavItem) {
    const baseHref = item.href.split("#")[0];
    if (item.exact) return pathname === baseHref;
    return pathname.startsWith(baseHref) && baseHref !== "/dashboard" && baseHref !== "/admin";
  }

  function navLink(item: NavItem, mobile = false) {
    const active = isActive(item);
    return (
      <Link
        key={`${mobile ? "mobile" : "desktop"}-${item.href}`}
        href={item.href}
        className={`group flex min-w-0 items-center gap-3 rounded-2xl px-3.5 py-3 ${active ? "bg-white text-[#122044] shadow-sm" : "text-blue-100/75 hover:bg-white/[0.08] hover:text-white"}`}
      >
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${active ? "bg-blue-100 text-blue-700" : "bg-white/[0.07] text-blue-200 group-hover:bg-white/[0.12]"}`}>
          <SidebarIcon name={item.icon} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-black">{item.label}</span>
          <span className={`mt-0.5 block truncate text-[10px] ${active ? "text-slate-500" : "text-blue-100/45"}`}>{item.description}</span>
        </span>
      </Link>
    );
  }

  return (
    <>
      <aside className="rounded-2xl bg-[#0b1731] p-3 text-white shadow-[0_18px_50px_rgba(15,23,42,.12)] lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <ProfileAvatar src={avatar} name={displayName} size="sm" className="border-blue-300/30" profileId={mode === "student" ? profile?.id : undefined} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-black text-white">{displayName}</p>
            <p className="mt-0.5 truncate text-[11px] text-blue-100/55">{subtitle}</p>
          </div>
          {mode === "student" ? (
            <StudentVerificationStatus status={verificationStatus} />
          ) : (
            <span className="rounded-full bg-emerald-400/15 px-2 py-1 text-[9px] font-black text-emerald-300">ADMIN</span>
          )}
        </div>

        <details className="portal-mobile-details mt-3 border-t border-white/10 pt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl bg-white/[0.06] px-3.5 py-3 text-sm font-black text-blue-100">
            <span className="flex items-center gap-2"><SidebarIcon name="menu" /> Menu dashboard</span>
            <span className="portal-details-chevron text-blue-200">⌄</span>
          </summary>
          <nav className="mt-2 grid gap-2 sm:grid-cols-2" aria-label={mode === "student" ? "Navigasi dashboard mahasiswa" : "Navigasi dashboard admin"}>
            {items.map((item) => navLink(item, true))}
          </nav>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Link href="/#explore" className="flex items-center justify-between rounded-2xl border border-white/10 px-4 py-3 text-xs font-black text-blue-100/75 hover:bg-white/[0.07] hover:text-white">
              <span>Lihat website publik</span><SidebarIcon name="external" />
            </Link>
            <LogoutButton label="Keluar" className="h-11 w-full border-white/10 bg-white/[0.06] text-blue-100 hover:border-red-300/30 hover:bg-red-500/10 hover:text-red-200" />
          </div>
        </details>
      </aside>

      <aside className="hidden rounded-[1.75rem] bg-[#0b1731] p-5 text-white shadow-[0_24px_80px_rgba(15,23,42,.14)] lg:sticky lg:top-24 lg:flex lg:h-[calc(100vh-7rem)] lg:flex-col">
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <div className="flex items-center gap-3">
            <ProfileAvatar src={avatar} name={displayName} size="md" className="border-blue-300/30" profileId={mode === "student" ? profile?.id : undefined} />
            <div className="min-w-0">
              <p className="truncate text-sm font-black text-white">{displayName}</p>
              <p className="mt-1 truncate text-[11px] text-blue-100/55">{subtitle}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
            <span className="text-[10px] font-black uppercase tracking-[0.14em] text-blue-300">{mode === "student" ? "Student workspace" : "Admin control"}</span>
            {mode === "student" ? <StudentVerificationStatus status={verificationStatus} /> : <span className="rounded-full bg-emerald-400/15 px-2 py-1 text-[9px] font-black text-emerald-300">ADMIN</span>}
          </div>
        </div>

        <nav className="mt-4 grid gap-2" aria-label={mode === "student" ? "Navigasi dashboard mahasiswa" : "Navigasi dashboard admin"}>
          {items.map((item) => navLink(item))}
        </nav>

        <div className="mt-auto">
          {mode === "student" && verificationStatus !== "verified" && (
            <div className="mb-3 rounded-2xl border border-amber-300/15 bg-amber-300/[0.08] p-3.5">
              <p className="text-xs font-black text-amber-200">Publikasi masih terkunci</p>
              <p className="mt-1 text-[11px] leading-5 text-amber-100/55">Selesaikan verifikasi mahasiswa untuk mempublikasikan listing.</p>
            </div>
          )}
          <Link href="/#explore" className="flex items-center justify-between rounded-2xl border border-white/10 px-4 py-3 text-xs font-black text-blue-100/75 hover:bg-white/[0.07] hover:text-white">
            <span>Lihat website publik</span><SidebarIcon name="external" />
          </Link>
          <LogoutButton label="Keluar" className="mt-2 h-11 w-full border-white/10 bg-white/[0.06] text-blue-100 hover:border-red-300/30 hover:bg-red-500/10 hover:text-red-200" />
        </div>
      </aside>
    </>
  );
}
