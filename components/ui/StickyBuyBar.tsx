 "use client";

import { useEffect, useState } from "react";
import { ShoppingCart, Heart } from "lucide-react";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

interface StickyBuyBarProps {
  product: Product;
}

export function StickyBuyBar({ product }: StickyBuyBarProps) {
  const [visible, setVisible] = useState(false);
  const [added, setAdded] = useState(false);

  const toggleFavorite = useFavorites((s) => s.toggle);
  const isFavorite = useFavorites((s) =>
    s.items.some((p) => p.id === product.id)
  );

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 600) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleAddToCart = () => {
    if (!product.inStock) return;
    useCart.getState().add(product);
    useCart.getState().open();
    setAdded(true);
    toast.success("Добавлено в корзину", product.name);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-[90] border-t border-border bg-surface/95 backdrop-blur-xl transition-transform duration-300 lg:hidden",
        visible ? "translate-y-0" : "translate-y-full"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5">
        <div className="flex flex-col">
          <span className="font-mono text-sm font-bold text-text">
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="text-[10px] text-text-muted line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!product.inStock}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-bold text-white transition-colors",
            product.inStock
              ? added
                ? "bg-green-500"
                : "bg-accent hover:bg-accent-hover"
              : "cursor-not-allowed bg-surface-2 text-text-muted"
          )}
        >
          <ShoppingCart className="h-4 w-4" />
          {added
            ? "Добавлено"
            : product.inStock
            ? "В корзину"
            : "Нет в наличии"}
        </button>

        <button
          type="button"
          onClick={() => toggleFavorite(product)}
          aria-label={isFavorite ? "Убрать из избранного" : "В избранное"}
          className={cn(
            "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border transition-colors",
            isFavorite
              ? "border-accent bg-accent/15 text-accent-hover"
              : "border-border text-text-muted hover:border-accent hover:text-accent-hover"
          )}
        >
          <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
        </button>
      </div>
    </div>
  );
}
