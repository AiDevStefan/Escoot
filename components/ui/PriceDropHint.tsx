"use client";

import { TrendingDown } from "lucide-react";
import { usePriceHistory } from "@/store/priceHistory";
import { formatPrice } from "@/lib/format";

interface PriceDropHintProps {
  productId: string;
  currentPrice: number;
}

export function PriceDropHint({
  productId,
  currentPrice,
}: PriceDropHintProps) {
  const lastRecord = usePriceHistory((s) => {
    const records = s.records.filter((r) => r.productId === productId);
    return records[0] ?? null;
  });

  if (!lastRecord) return null;

  // Если текущая цена >= старой (выросла) — не показываем
  if (currentPrice >= lastRecord.oldPrice) return null;

  const drop = lastRecord.oldPrice - currentPrice;
  const dropPercent = Math.round((drop / lastRecord.oldPrice) * 100);

  return (
    <div className="flex items-start gap-2 rounded-xl border border-green-500/30 bg-green-500/10 px-3 py-2">
      <TrendingDown className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
      <div className="text-xs">
        <p className="font-bold text-green-500">
          Цена снизилась на {formatPrice(drop)}
          {dropPercent > 0 && ` (−${dropPercent}%)`}
        </p>
        <p className="text-green-500/80">С момента последнего изменения</p>
      </div>
    </div>
  );
}