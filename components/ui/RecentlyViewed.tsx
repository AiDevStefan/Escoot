"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { useViewed } from "@/store/viewed";
import { MiniProductCard } from "./MiniProductCard";

interface RecentlyViewedProps {
  excludeProductId?: string;
  title?: string;
}

/** Автопрокрутка: пауза между сдвигами, мс */
const AUTOPLAY_INTERVAL = 3000;
/** Скорость сдвига, px */
const SCROLL_STEP = 172;

export function RecentlyViewed({
  excludeProductId,
  title = "Вы недавно смотрели",
}: RecentlyViewedProps) {
  const items = useViewed((s) => s.items);
  const clear = useViewed((s) => s.clear);
  const [mounted, setMounted] = useState(false);
  const [paused, setPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Автопрокрутка
  useEffect(() => {
    if (!mounted || paused || items.length <= 3) return;

    const container = scrollRef.current;
    if (!container) return;

    const timer = setInterval(() => {
      if (!container) return;

      const maxScroll =
        container.scrollWidth - container.clientWidth;
      const next = container.scrollLeft + SCROLL_STEP;

      // Дошли до конца — возвращаемся в начало
      if (next >= maxScroll - 4) {
        container.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        container.scrollTo({ left: next, behavior: "smooth" });
      }
    }, AUTOPLAY_INTERVAL);

    return () => clearInterval(timer);
  }, [mounted, paused, items.length]);

  if (!mounted) return null;

  const filtered = items
    .filter((p) => p.id !== excludeProductId)
    .slice(0, 12);

  if (filtered.length === 0) return null;

  const scrollBy = (direction: 1 | -1) => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollBy({
      left: direction * SCROLL_STEP * 2,
      behavior: "smooth",
    });
  };

  return (
    <section className="mt-16">
      {/* Заголовок + очистить */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-bold sm:text-3xl">
          {title}{" "}
          <span className="font-mono text-base text-text-muted/60">
            {filtered.length}
          </span>
        </h2>

        <div className="flex items-center gap-2">
          {/* Кнопки навигации — только на десктопе */}
          <div className="hidden items-center gap-1 sm:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Назад"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-border text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Вперёд"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-border text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-red-500/50 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Очистить
          </button>
        </div>
      </div>

      {/* Карусель */}
      <div
        ref={scrollRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2"
      >
        {filtered.map((product) => (
          <MiniProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}