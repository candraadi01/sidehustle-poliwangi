"use client";

import Image from "next/image";
import { useState } from "react";
import type { GalleryImage } from "@/types/product";

type Props = {
  name: string;
  coverUrl: string;
  gallery: GalleryImage[];
};

export default function ProductGallery({ name, coverUrl, gallery }: Props) {
  const allImages = [coverUrl, ...gallery.map((item) => item.url)];
  const [activeIndex, setActiveIndex] = useState(0);
  const activeUrl = allImages[activeIndex] ?? coverUrl;

  const showPreviousImage = () => {
    setActiveIndex((currentIndex) => (currentIndex - 1 + allImages.length) % allImages.length);
  };

  const showNextImage = () => {
    setActiveIndex((currentIndex) => (currentIndex + 1) % allImages.length);
  };

  return (
    <div className="flex flex-col gap-3 lg:h-[clamp(540px,calc(100vh-150px),650px)] lg:flex-row">
      <div className="relative order-1 aspect-[4/3] w-full flex-1 overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white sm:rounded-[1.6rem] lg:h-full lg:aspect-auto lg:rounded-[1.8rem]">
        <Image
          src={activeUrl}
          alt={name}
          fill
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover"
          priority
        />
        {allImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPreviousImage}
              aria-label="Lihat foto sebelumnya"
              className="absolute left-2 top-1/2 z-10 flex h-10 w-10 sm:left-3 sm:h-11 sm:w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/40"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-none stroke-current" strokeWidth="2.5">
                <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={showNextImage}
              aria-label="Lihat foto berikutnya"
              className="absolute right-2 top-1/2 z-10 flex h-10 w-10 sm:right-3 sm:h-11 sm:w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/40"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-none stroke-current" strokeWidth="2.5">
                <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        )}
      </div>
      {allImages.length > 1 && (
        <div className="order-2 flex max-w-full gap-2 overflow-x-auto pb-1 lg:w-28 lg:flex-col lg:gap-3 lg:overflow-visible lg:pb-0">
          {allImages.map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`relative aspect-square w-16 shrink-0 sm:w-20 lg:w-full overflow-hidden rounded-xl border-2 bg-white transition sm:w-full ${
                index === activeIndex ? "border-blue-600" : "border-transparent hover:border-slate-300"
              }`}
              aria-label={`Lihat foto ${index + 1}`}
            >
              <Image src={url} alt={`${name} foto ${index + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
