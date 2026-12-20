"use client";

import Image from "next/image";
import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Expand } from "lucide-react";

export interface GalleryItem {
  id: string;
  image_url: string;
  caption: string | null;
  is_before_after?: boolean;
}

interface ProjectGalleryLightboxProps {
  items: GalleryItem[];
  projectTitle: string;
}

export function ProjectGalleryLightbox({
  items,
  projectTitle,
}: ProjectGalleryLightboxProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return (current - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return (current + 1) % items.length;
    });
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") showPrev();
      if (event.key === "ArrowRight") showNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, close, showPrev, showNext]);

  if (items.length === 0) {
    return (
      <div className="flex aspect-[16/9] w-full items-center justify-center border border-hairline bg-surface">
        <p className="font-serif text-xl italic text-stone">
          Gallery imagery will be published soon.
        </p>
      </div>
    );
  }

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {items.map((item, index) => {
          const isLead = index === 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View image ${index + 1} of ${projectTitle}${
                item.caption ? `: ${item.caption}` : ""
              }`}
              className={`group relative overflow-hidden bg-surface text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground ${
                isLead
                  ? "md:col-span-2 aspect-[16/10]"
                  : "aspect-[4/3]"
              }`}
            >
              <Image
                src={item.image_url}
                alt={item.caption || `${projectTitle} — Photo ${index + 1}`}
                fill
                priority={isLead}
                sizes={
                  isLead
                    ? "(max-width: 1280px) 100vw, 1200px"
                    : "(max-width: 768px) 100vw, 600px"
                }
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />

              {item.is_before_after && (
                <span className="absolute left-4 top-4 bg-background/90 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-foreground backdrop-blur-sm">
                  Before / After
                </span>
              )}

              <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center bg-background/85 text-foreground opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                <Expand className="h-4 w-4" strokeWidth={1.5} />
              </span>

              {item.caption && (
                <span className="sr-only">{item.caption}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Captions list for editorial polish below images when single or featured */}
      {items.some((item) => item.caption) && (
        <div className="mt-6 grid grid-cols-1 gap-2 border-t border-hairline pt-4 text-xs text-muted sm:grid-cols-2">
          {items
            .map((item, idx) => ({ item, idx }))
            .filter(({ item }) => Boolean(item.caption))
            .map(({ item, idx }) => (
              <p key={item.id}>
                <span className="mr-2 font-medium text-foreground">
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                {item.caption}
              </p>
            ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} image viewer`}
          className="fixed inset-0 z-50 flex flex-col bg-[#121212]/96 text-white backdrop-blur-sm"
          onClick={close}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between px-6 py-5 md:px-10"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-white/75">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
              {activeItem.is_before_after ? " · Before / After" : ""}
            </p>
            <button
              type="button"
              onClick={close}
              aria-label="Close lightbox"
              className="inline-flex h-10 w-10 items-center justify-center border border-white/20 text-white transition-colors hover:bg-white hover:text-[#121212]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Image Area */}
          <div className="relative flex flex-1 items-center justify-center px-4 pb-6 md:px-16">
            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Previous image"
                className="absolute left-3 z-10 inline-flex h-11 w-11 items-center justify-center border border-white/20 bg-[#121212]/60 text-white transition-colors hover:bg-white hover:text-[#121212] md:left-6"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
            )}

            <div
              className="relative h-[68vh] w-full max-w-6xl md:h-[76vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={activeItem.image_url}
                alt={
                  activeItem.caption ||
                  `${projectTitle} — Photo ${activeIndex + 1}`
                }
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Next image"
                className="absolute right-3 z-10 inline-flex h-11 w-11 items-center justify-center border border-white/20 bg-[#121212]/60 text-white transition-colors hover:bg-white hover:text-[#121212] md:right-6"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            )}
          </div>

          {/* Caption Bar */}
          {activeItem.caption && (
            <div
              className="border-t border-white/10 px-6 py-4 text-center text-sm text-white/85"
              onClick={(e) => e.stopPropagation()}
            >
              {activeItem.caption}
            </div>
          )}
        </div>
      )}
    </>
  );
}
