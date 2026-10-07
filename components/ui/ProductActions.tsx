"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check, ShoppingCart, Zap } from "lucide-react";
import type { Product } from "@/types/product";
import { useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";
import { OneClickModal } from "./OneClickModal";
import { StockAlertModal } from "@/components/forms/StockAlertModal";

interface ProductActionsProps {
  product: Product;
  compact?: boolean;
}

export function ProductActions({
  product,
  compact = false,
}: ProductActionsProps) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [added, setAdded] = useState(false);
  const [oneClickOpen, setOneClickOpen] = useState(false);
  const [stockAlertOpen, setStockAlertOpen] = useState(false);

  const addToCart = useCart((s) => s.add);
  const openCart = useCart((s) => s.open);

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart(product);
    openCart();
    setAdded(true);
    toast.success("Добавлено в корзину", product.name);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleOneClick = () => {
    if (!user) {
      router.push("/?openAuth=1");
      return;
    }
    setOneClickOpen(true);
  };

  return (
    <>
      <div className={cn("flex gap-2", compact && "gap-1.5")}>
        {product.inStock ? (
          <>
            {/* В наличии — В корзину + 1 клик */}
            <button
              type="button"
              onClick={handleAddToCart}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 font-bold text-white transition-colors",
                compact ? "py-2 text-xs" : "py-2.5 text-sm",
                added
                  ? "bg-green-500"
                  : "bg-accent hover:bg-accent-hover"
              )}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={3} />
                  Добавлено
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  В корзину
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleOneClick}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg border border-accent/40 bg-accent/5 font-medium text-accent-hover transition-colors",
                "hover:border-accent hover:bg-accent/10",
                compact ? "py-2 text-xs" : "py-2.5 text-sm"
              )}
            >
              <Zap className={cn(compact ? "h-3.5 w-3.5" : "h-4 w-4")} />
              Купить в 1 клик
            </button>
          </>
        ) : (
          <>
            {/* Нет в наличии — Сообщить о поступлении */}
            <button
              type="button"
              onClick={() => setStockAlertOpen(true)}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 font-bold text-white transition-colors hover:bg-accent-hover",
                compact ? "py-2 text-xs" : "py-2.5 text-sm"
              )}
            >
              <Bell className={cn(compact ? "h-3.5 w-3.5" : "h-4 w-4")} />
              Сообщить о поступлении
            </button>
          </>
        )}
      </div>

      {/* Модалки */}
      <OneClickModal
        product={product}
        isOpen={oneClickOpen}
        onClose={() => setOneClickOpen(false)}
      />
      <StockAlertModal
        product={product}
        isOpen={stockAlertOpen}
        onClose={() => setStockAlertOpen(false)}
      />
    </>
  );
}