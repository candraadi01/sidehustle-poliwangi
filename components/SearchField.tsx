"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

const SCROLL_FLAG = "sidehustle-scroll-to-results";

function scrollToResults() {
  let attempts = 0;

  const findAndScroll = () => {
    const resultsSection = document.getElementById("explore");

    if (resultsSection) {
      resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }

    attempts += 1;
    if (attempts < 30) requestAnimationFrame(findAndScroll);
  };

  requestAnimationFrame(findAndScroll);
}

type SearchFieldContentProps = {
  mobile: boolean;
  initialQuery: string;
};

function SearchFieldContent({ mobile, initialQuery }: SearchFieldContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    if (sessionStorage.getItem(SCROLL_FLAG) !== "1") return;

    sessionStorage.removeItem(SCROLL_FLAG);
    scrollToResults();
  }, [pathname, searchParams]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuery = query.trim();
    const params = new URLSearchParams();

    if (trimmedQuery) params.set("q", trimmedQuery);

    sessionStorage.setItem(SCROLL_FLAG, "1");
    router.push(params.size > 0 ? `/?${params.toString()}` : "/");

    // Tetap bekerja saat pengguna mencari kata yang sama dua kali.
    window.setTimeout(scrollToResults, 120);
  }

  return (
    <form onSubmit={handleSubmit} role="search" className={mobile ? "w-full" : "min-w-0 flex-1"}>
      <label htmlFor={mobile ? "mobile-site-search" : "site-search"} className="sr-only">
        Cari listing
      </label>
      <div className="flex h-11 items-center rounded-xl border border-blue-950/10 bg-white px-4 shadow-sm transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100">
        <input
          id={mobile ? "mobile-site-search" : "site-search"}
          name="q"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari jasa desain, makanan, produk digital, atau layanan"
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
        <button
          type="submit"
          aria-label="Cari"
          className="ml-3 grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-600"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </form>
  );
}

export default function SearchField({ mobile = false }: { mobile?: boolean }) {
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("q") ?? "";

  return (
    <SearchFieldContent
      key={`${mobile ? "mobile" : "desktop"}-${currentQuery}`}
      mobile={mobile}
      initialQuery={currentQuery}
    />
  );
}
