"use client";

import { useEffect } from "react";

const STORAGE_KEY = "sidehustle-theme";

export default function ThemeInitializer() {
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(STORAGE_KEY);
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const useDarkTheme = savedTheme ? savedTheme === "dark" : prefersDark;
      const root = document.documentElement;

      root.classList.toggle("dark", useDarkTheme);
      root.dataset.theme = useDarkTheme ? "dark" : "light";
      root.style.colorScheme = useDarkTheme ? "dark" : "light";
    } catch {
      const root = document.documentElement;
      root.classList.remove("dark");
      root.dataset.theme = "light";
      root.style.colorScheme = "light";
    }
  }, []);

  return null;
}
