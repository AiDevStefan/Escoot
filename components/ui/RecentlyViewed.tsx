"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useViewed } from "@/store/viewed";
import { ProductCard } from "./ProductCard";

interface RecentlyViewedProps {
  excludeProductId?: string;
  title?: string;
}

export function RecentlyViewed({
  excludeProductId,
  title = "Вы недавно смотрели",
}: RecentlyViewedProps) {
  const items = useViewed((s) => s.items);
  const clear = useViewed((s) => s.clear);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const filtered = items
    .filter((p) => p.id !== excludeProductId)
    .slice(0, 4);

  if (filtered.length === 0) return null;

  return (
    <section className="mt-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-bold sm:text-3xl">
          {title}{" "}
          <span className="font-mono text-base text-text-muted/60">
            {filtered.length}
          </span>
        </h2>
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-red-500/50 hover:text-red-500"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Очистить
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} />
        ))}
      </div>
    </section>
  );
}