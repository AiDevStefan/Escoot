"use client";

import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import type { Product } from "@/types/product";
import { useCart } from "@/store/cart";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps {
  product: Product;
  className?: string;
}

export function AddToCartButton({ product, className }: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);

  const handleClick = () => {
    if (!product.inStock) return;
    useCart.getState().add(product);
    useCart.getState().open();
    setAdded(true);
    toast.success("Добавлено в корзину", product.name);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!product.inStock}
      className={cn(
        "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5",
        "text-xs font-bold text-white transition-colors sm:text-sm",
        product.inStock
          ? added
            ? "bg-green-500"
            : "bg-accent hover:bg-accent-hover"
          : "cursor-not-allowed bg-surface-2 text-text-muted",
        className
      )}
    >
      {added ? (
        <>
          <Check className="h-4 w-4" />
          Добавлено
        </>
      ) : (
        <>
          <ShoppingCart className="h-4 w-4" />
          {product.inStock ? "В корзину" : "Нет в наличии"}
        </>
      )}
    </button>
  );
}