"use client";

import { Heart } from "lucide-react";
import type { Product } from "@/types/product";
import { useFavorites } from "@/store/favorites";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  product: Product;
  className?: string;
}

export function FavoriteButton({ product, className }: FavoriteButtonProps) {
  const toggle = useFavorites((s) => s.toggle);
  const isFavorite = useFavorites((s) =>
    s.items.some((p) => p.id === product.id)
  );

  return (
    <button
      type="button"
      onClick={() => toggle(product)}
      aria-label={isFavorite ? "Убрать из избранного" : "В избранное"}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-lg border px-4 py-2.5",
        "text-xs font-bold transition-colors sm:text-sm",
        isFavorite
          ? "border-accent bg-accent/15 text-accent-hover"
          : "border-border text-text-muted hover:border-accent hover:text-accent-hover",
        className
      )}
    >
      <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
      <span>{isFavorite ? "В избранном" : "В избранное"}</span>
    </button>
  );
}