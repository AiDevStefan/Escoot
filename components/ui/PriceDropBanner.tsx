"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TrendingDown, ArrowRight, X } from "lucide-react";
import { usePriceHistory } from "@/store/priceHistory";
import { useViewed } from "@/store/viewed";
import { formatPrice } from "@/lib/format";

const STORAGE_KEY = "escoot-pricedrop-banner-closed";

export function PriceDropBanner() {
  const records = usePriceHistory((s) => s.records);
  const viewedItems = useViewed((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    setMounted(true);
    setClosed(localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  const drops = viewedItems
    .map((viewedProduct) => {
      const productRecords = records.filter(
        (r) => r.productId === viewedProduct.id
      );
      if (productRecords.length === 0) return null;

      const last = productRecords[0];
      if (last.newPrice >= last.oldPrice) return null;

      return {
        productId: viewedProduct.id,
        drop: last.oldPrice - last.newPrice,
      };
    })
    .filter((d): d is { productId: string; drop: number } => d !== null);

  const totalSavings = drops.reduce((sum, d) => sum + d.drop, 0);

  if (!mounted || closed || drops.length === 0) return null;

  const close = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    setClosed(true);
  };

  return (
    // fixed — не сдвигает hero, висит поверх
    <div className="pointer-events-none fixed left-0 right-0 top-16 z-40 px-4 sm:px-6 lg:px-8">
      <div className="pointer-events-auto mx-auto max-w-7xl">
        <div className="relative flex flex-wrap items-center gap-3 rounded-2xl border border-green-500/30 bg-green-500/10 p-3 backdrop-blur-md sm:p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-500/20 text-green-500 sm:h-10 sm:w-10">
            <TrendingDown className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-green-500 sm:text-sm">
              {drops.length === 1
                ? "Цена упала на товар из ваших просмотренных"
                : `Цены упали на ${drops.length} товаров`}
            </p>
            <p className="text-[11px] text-green-500/80 sm:text-xs">
              Экономия: {formatPrice(totalSavings)}
            </p>
          </div>

          <Link
            href="/catalog"
            className="inline-flex items-center gap-1.5 rounded-xl bg-green-500 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-green-600 sm:px-4 sm:py-2 sm:text-sm"
          >
            Посмотреть
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Link>

          <button
            type="button"
            onClick={close}
            aria-label="Закрыть"
            className="rounded-lg p-1.5 text-green-500 transition-colors hover:bg-green-500/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}