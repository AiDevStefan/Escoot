"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Product } from "@/types/product";
import { formatPrice, discountPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

interface MiniProductCardProps {
  product: Product;
  className?: string;
}

export function MiniProductCard({
  product,
  className,
}: MiniProductCardProps) {
  const hasDiscount = !!product.oldPrice && product.oldPrice > product.price;
  const discount = hasDiscount
    ? discountPercent(product.oldPrice!, product.price)
    : 0;

  return (
    <Link
      href={`/product/${product.slug}`}
      className={cn(
        "group relative flex w-[160px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-border/60 bg-surface transition-all hover:border-accent/40 hover:shadow-[0_8px_30px_-8px_rgba(89,111,154,0.35)] sm:w-[180px]",
        className
      )}
    >
      {/* Картинка */}
      <div className="relative aspect-square overflow-hidden bg-surface-2">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          unoptimized
          sizes="180px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Бейдж скидки */}
        {hasDiscount && (
          <span className="absolute left-2 top-2 rounded-none bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
            -{discount}%
          </span>
        )}

        {/* NEW — иконка */}
        {product.isNew && (
          <span
            aria-label="Новинка"
            className="absolute right-2 top-2 inline-flex items-center justify-center rounded-none bg-accent-2 p-1 text-white shadow-md"
          >
            <Star className="h-3 w-3" />
          </span>
        )}
      </div>

      {/* Текст — компактно */}
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        {/* Рейтинг */}
        <div className="flex items-center gap-0.5 text-[10px] text-text-muted">
          <Star className="h-2.5 w-2.5 fill-current text-yellow-500" />
          <span className="text-text">{product.rating}</span>
        </div>

        {/* Название — 1 строка */}
        <p className="line-clamp-1 text-xs font-medium text-text transition-colors group-hover:text-accent-hover">
          {product.name}
        </p>

        {/* Цена */}
        <div className="mt-auto flex items-baseline gap-1.5 pt-1">
          <span className="font-mono text-sm font-bold text-text">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <span className="text-[10px] text-text-muted line-through">
              {formatPrice(product.oldPrice!)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}