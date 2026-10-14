"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  Heart,
  ShoppingCart,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import type { Product } from "@/types/product";
import { formatPrice, discountPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toasts";
import { OneClickModal } from "./OneClickModal";
import { StockAlertModal } from "@/components/forms/StockAlertModal";

interface BentoProductCardProps {
  product: Product;
  className?: string;
}

export function BentoProductCard({
  product,
  className,
}: BentoProductCardProps) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [oneClickOpen, setOneClickOpen] = useState(false);
  const [stockAlertOpen, setStockAlertOpen] = useState(false);

  const hasDiscount = !!product.oldPrice && product.oldPrice > product.price;
  const discount = hasDiscount
    ? discountPercent(product.oldPrice!, product.price)
    : 0;

  const toggleFavorite = useFavorites((s) => s.toggle);
  const isFavorite = useFavorites((s) =>
    s.items.some((p) => p.id === product.id)
  );

  const handleAddToCart = () => {
    if (!product.inStock) return;
    useCart.getState().add(product);
    useCart.getState().open();
    toast.success("Добавлено в корзину", product.name);
  };

  const handleOneClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push("/?openAuth=1");
      return;
    }
    setOneClickOpen(true);
  };

  const handleStockAlert = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setStockAlertOpen(true);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -4 }}
        className={cn(
          "group relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-surface",
          "transition-all duration-300 hover:border-accent/50 hover:shadow-[0_12px_40px_-12px_rgba(89,111,154,0.5)]",
          className
        )}
      >
        {/* Картинка — большая */}
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            unoptimized
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {/* Бейджи */}
          <div className="absolute left-4 top-4 z-10 flex flex-col gap-2">
            {product.isNew && <NewBadge />}
            {product.isHit && <HitBadge />}
            {hasDiscount && <DiscountBadge discount={discount} />}
          </div>

          {/* Кнопка-стрелка */}
          <Link
            href={`/product/${product.slug}`}
            aria-label="Открыть товар"
            className={cn(
              "absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full",
              "bg-surface/85 text-text shadow-lg ring-1 ring-white/10 backdrop-blur-md",
              "opacity-0 transition-all duration-300 group-hover:opacity-100",
              "hover:bg-accent hover:text-white"
            )}
          >
            <ArrowRight className="h-4 w-4 -rotate-45" />
          </Link>

          {/* Название на картинке */}
          <div className="absolute bottom-0 left-0 right-0 z-10 p-5">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-accent-hover">
              {product.brand}
            </p>
            <Link
              href={`/product/${product.slug}`}
              className="line-clamp-2 text-xl font-bold leading-tight text-white drop-shadow-md transition-colors hover:text-accent-hover sm:text-2xl"
            >
              {product.name}
            </Link>
          </div>
        </div>

        {/* Контент */}
        <div className="flex flex-1 flex-col p-5">
          <div className="mb-4 flex items-center gap-2 text-sm text-text-muted">
            <Star className="h-4 w-4 fill-current text-yellow-500" />
            <span className="text-text">{product.rating}</span>
            <span>({product.reviewsCount} отзывов)</span>
          </div>

          <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-text-muted">
            {product.shortDescription}
          </p>

          {product.specs.length > 0 && (
            <ul className="mb-5 grid grid-cols-3 gap-2 border-y border-border/60 py-3 text-xs">
              {product.specs.slice(0, 3).map((spec) => (
                <li key={spec.label}>
                  <p className="text-text-muted">{spec.label}</p>
                  <p className="mt-0.5 font-medium text-text">{spec.value}</p>
                </li>
              ))}
            </ul>
          )}

          <div className="mb-4 flex items-baseline gap-3">
            <span className="font-mono text-2xl font-bold text-text sm:text-3xl">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-base text-text-muted line-through">
                {formatPrice(product.oldPrice!)}
              </span>
            )}
          </div>

          <div className="mt-auto flex flex-col gap-2 sm:flex-row">
            {product.inStock ? (
              <>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={cn(
                    "group/btn flex flex-1 items-center justify-center gap-2 rounded-xl",
                    "bg-accent px-5 py-3 text-sm font-bold text-white",
                    "transition-all duration-300",
                    "hover:bg-accent-hover hover:shadow-[0_0_25px_rgba(89,111,154,0.6)]"
                  )}
                >
                  <ShoppingCart className="h-4 w-4" />
                  В корзину
                </button>
                <button
                  type="button"
                  onClick={handleOneClick}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-xl",
                    "border border-accent/50 bg-accent/5 px-4 py-3 text-sm font-bold text-accent-hover",
                    "transition-colors hover:bg-accent/15"
                  )}
                >
                  <Zap className="h-4 w-4" />
                  В 1 клик
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(product)}
                  aria-label={
                    isFavorite ? "Убрать из избранного" : "В избранное"
                  }
                  className={cn(
                    "flex items-center justify-center rounded-xl border px-3",
                    isFavorite
                      ? "border-accent bg-accent/10 text-accent-hover"
                      : "border-border text-text-muted hover:border-accent hover:text-accent-hover"
                  )}
                >
                  <Heart
                    className={cn("h-4 w-4", isFavorite && "fill-current")}
                  />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleStockAlert}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-xl",
                  "border border-accent/50 bg-accent/5 px-5 py-3 text-sm font-bold text-accent-hover",
                  "transition-colors hover:border-accent hover:bg-accent/10"
                )}
              >
                <Bell className="h-4 w-4" />
                Уведомить о поступлении
              </button>
            )}
          </div>
        </div>
      </motion.div>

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

/* ============================================
   Бейджи — прямые углы, фиксированная ширина 64px
   ============================================ */

/** NEW — только иконка Sparkles ✨ */
function NewBadge() {
  return (
    <span
      aria-label="Новинка"
      title="Новинка"
      className="inline-flex w-[64px] items-center justify-center rounded-none bg-accent-2 px-2 py-1.5 text-white shadow-md"
    >
      <Sparkles className="h-3.5 w-3.5" />
    </span>
  );
}

/** ХИТ — надпись, зелёный */
function HitBadge() {
  return (
    <span className="inline-flex w-[64px] items-center justify-center rounded-none bg-green-500 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
      ХИТ
    </span>
  );
}

/** Скидка — надпись, красный */
function DiscountBadge({ discount }: { discount: number }) {
  return (
    <span className="inline-flex w-[64px] items-center justify-center rounded-none bg-red-500 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
      -{discount}%
    </span>
  );
}