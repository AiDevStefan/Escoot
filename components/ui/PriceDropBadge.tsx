"use client";

import { TrendingDown } from "lucide-react";
import { usePriceHistory } from "@/store/priceHistory";
import { formatPrice } from "@/lib/format";

interface PriceDropBadgeProps {
  productId: string;
}

export function PriceDropBadge({ productId }: PriceDropBadgeProps) {
  const priceDrop = usePriceHistory((s) => {
    // Находим ВСЕ записи для товара, берём ПОСЛЕДНЮЮ
    const records = s.records.filter((r) => r.productId === productId);
    if (records.length === 0) return 0;

    const last = records[0]; // Первая в массиве = последняя по времени
    if (last.newPrice >= last.oldPrice) return 0; // Цена выросла

    return last.oldPrice - last.newPrice;
  });

  if (priceDrop <= 0) return null;

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-green-500">
      <TrendingDown className="h-3 w-3" />
      −{formatPrice(priceDrop)}
    </span>
  );
}