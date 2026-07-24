"use client";

const STORAGE_KEY = "sidehustle-theme";

export default function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const useDarkTheme = !root.classList.contains("dark");

    root.classList.toggle("dark", useDarkTheme);
    root.dataset.theme = useDarkTheme ? "dark" : "light";
    root.style.colorScheme = useDarkTheme ? "dark" : "light";
    window.localStorage.setItem(STORAGE_KEY, useDarkTheme ? "dark" : "light");
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
      aria-label="Ubah tema gelap atau terang"
      title="Ubah tema gelap atau terang"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="theme-icon theme-icon-moon h-5 w-5 fill-none stroke-current"
        strokeWidth="2"
      >
        <path
          d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.7 8.7 0 1 0 20.2 15.2Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="theme-icon theme-icon-sun h-5 w-5 fill-none stroke-current"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41" strokeLinecap="round" />
      </svg>
    </button>
  );
}
