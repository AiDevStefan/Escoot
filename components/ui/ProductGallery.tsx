"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  alt: string;
  badges?: React.ReactNode;
  className?: string;
}

export function ProductGallery({
  images,
  alt,
  badges,
  className,
}: ProductGalleryProps) {
  const safeImages =
    Array.isArray(images) && images.length > 0
      ? images
      : ["/placeholder-product.svg"];
  const total = safeImages.length;
  const hasMultiple = total > 1;

  const [current, setCurrent] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [mounted, setMounted] = useState(false);

  const lightboxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const goTo = useCallback(
    (index: number, dir: 1 | -1 = 1) => {
      setDirection(dir);
      setCurrent((index + total) % total);
    },
    [total]
  );

  const goNext = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    setCurrent(0);
  }, [images]);

  useEffect(() => {
    if (!lightboxOpen) return;

    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (!hasMultiple) return;
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxOpen, hasMultiple, goNext, goPrev]);

  useEffect(() => {
    if (lightboxOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxOpen]);

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!hasMultiple) return;
    const threshold = 50;
    if (info.offset.x < -threshold || info.velocity.x < -500) {
      goNext();
    } else if (info.offset.x > threshold || info.velocity.x > 500) {
      goPrev();
    }
  };

  const imageVariants = {
    enter: (dir: 1 | -1) => ({
      x: dir > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (dir: 1 | -1) => ({
      x: dir > 0 ? "-100%" : "100%",
      opacity: 0,
    }),
  };

  const lightboxContent = (
    <AnimatePresence>
      {lightboxOpen && (
        <motion.div
          ref={lightboxRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 p-4"
        >
          <div
            className="relative aspect-square w-[min(90vw,80vh)]"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              key={current}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0"
            >
              <Image
                src={safeImages[current]}
                alt={`${alt} — фото ${current + 1}`}
                fill
                sizes="90vw"
                className="object-contain"
                priority
              />
            </motion.div>

            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Закрыть"
              className={cn(
                "absolute -right-3 -top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full",
                "bg-red-500 text-white shadow-2xl ring-2 ring-white/20",
                "transition-all hover:scale-105 hover:bg-red-600",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              )}
            >
              <X className="h-6 w-6" strokeWidth={2.5} />
            </button>

            {hasMultiple && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Предыдущее фото"
                className={cn(
                  "absolute -left-16 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full",
                  "bg-white/15 text-white transition-colors hover:bg-white/30",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                )}
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            {hasMultiple && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Следующее фото"
                className={cn(
                  "absolute -right-16 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full",
                  "bg-white/15 text-white transition-colors hover:bg-white/30",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                )}
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}

            {hasMultiple && (
              <div className="absolute -bottom-12 left-1/2 z-20 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium tabular-nums text-white backdrop-blur-sm">
                {current + 1} / {total}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <div className={cn("w-full max-w-full min-w-0 space-y-3", className)}>
        <div className="relative aspect-square w-full max-w-full overflow-hidden rounded-xl border border-border/60 bg-surface-2">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={current}
              custom={direction}
              variants={imageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.15 },
              }}
              drag={hasMultiple ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.15}
              onDragEnd={handleDragEnd}
              className={cn(
                "absolute inset-0",
                hasMultiple && "cursor-grab active:cursor-grabbing"
              )}
            >
              <Image
                src={safeImages[current]}
                alt={`${alt} — фото ${current + 1}`}
                fill
                priority={current === 0}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 380px, 380px"
                className="pointer-events-none object-cover"
              />
            </motion.div>
          </AnimatePresence>

          {badges && (
            <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1.5">
              {badges}
            </div>
          )}

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Открыть на весь экран"
            className={cn(
              "absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-md",
              "bg-surface/80 text-text shadow-lg ring-1 ring-white/10 backdrop-blur-md",
              "transition-colors hover:bg-accent hover:text-white",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            )}
          >
            <Maximize2 className="h-4 w-4" />
          </button>

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Предыдущее фото"
                className={cn(
                  "absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md",
                  "bg-surface/80 text-text shadow-lg ring-1 ring-white/10 backdrop-blur-md",
                  "transition-colors hover:bg-accent hover:text-white",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                )}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Следующее фото"
                className={cn(
                  "absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md",
                  "bg-surface/80 text-text shadow-lg ring-1 ring-white/10 backdrop-blur-md",
                  "transition-colors hover:bg-accent hover:text-white",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                )}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {hasMultiple && (
            <div className="absolute bottom-3 right-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium tabular-nums text-white backdrop-blur-sm">
              {current + 1} / {total}
            </div>
          )}
        </div>

        {hasMultiple && (
          <div className="flex w-full max-w-full gap-2 overflow-x-auto pb-1">
            {safeImages.map((img, i) => {
              const isActive = i === current;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i, i > current ? 1 : -1)}
                  aria-label={`Показать фото ${i + 1}`}
                  aria-current={isActive}
                  className={cn(
                    "relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-md border-2 transition-all sm:h-16 sm:w-16",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                    isActive
                      ? "border-accent ring-2 ring-accent/20"
                      : "border-border/60 opacity-60 hover:opacity-100"
                  )}
                >
                  <Image
                    src={img}
                    alt={`${alt} — миниатюра ${i + 1}`}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {mounted && createPortal(lightboxContent, document.body)}
    </>
  );
}