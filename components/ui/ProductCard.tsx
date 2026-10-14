"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bell,
  Eye,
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
import { QuickViewModal } from "./QuickViewModal";
import { PriceDropBadge } from "./PriceDropBadge";
import { OneClickModal } from "./OneClickModal";
import { StockAlertModal } from "@/components/forms/StockAlertModal";

interface ProductCardProps {
  product: Product;
  className?: string;
  index?: number;
}

const EAGER_COUNT = 4;

export function ProductCard({
  product,
  className,
  index = 0,
}: ProductCardProps) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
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

  const isEager = index < EAGER_COUNT;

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

  const baseDelay = index * 0.06;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.5,
          delay: baseDelay,
          ease: [0.22, 1, 0.36, 1],
        }}
        whileHover={{ y: -6 }}
        className={cn(
          "group relative flex flex-col overflow-hidden rounded-xl border border-border/60 bg-surface",
          "transition-all duration-300 hover:border-accent/40 hover:shadow-[0_8px_30px_-8px_rgba(89,111,154,0.35)]",
          className
        )}
      >
        {/* Картинка */}
        <div className="relative aspect-square overflow-hidden bg-surface-2">
          <motion.div
            initial={{ scale: 1.05, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: baseDelay + 0.1 }}
            className="absolute inset-0"
          >
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              unoptimized
              priority={isEager}
              loading={isEager ? "eager" : "lazy"}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </motion.div>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

          {/* Бейджи */}
          <div className="absolute left-2 top-2 z-10 flex flex-col gap-1.5">
            {product.isNew && <NewBadge />}
            {product.isHit && <HitBadge />}
            {hasDiscount && <DiscountBadge discount={discount} />}
            <PriceDropBadge productId={product.id} />
          </div>

          {/* Быстрый просмотр */}
          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            aria-label="Быстрый просмотр"
            title="Быстрый просмотр"
            className={cn(
              "absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full",
              "bg-surface/80 text-text shadow-lg ring-1 ring-white/10 backdrop-blur-md",
              "opacity-0 transition-all duration-300 group-hover:opacity-100",
              "hover:bg-accent hover:text-white",
              "hidden sm:flex"
            )}
          >
            <Eye className="h-4 w-4" />
          </button>

          {/* Оверлей характеристик */}
          <div
            className={cn(
              "absolute inset-0 hidden flex-col justify-end p-3 sm:flex",
              "bg-gradient-to-t from-black/85 via-black/50 to-transparent",
              "opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            )}
          >
            <p className="mb-1.5 text-[10px] uppercase tracking-wider text-accent-hover">
              Характеристики
            </p>
            <ul className="space-y-0.5">
              {product.specs.slice(0, 4).map((spec) => (
                <li
                  key={spec.label}
                  className="flex items-center justify-between text-[11px] text-white"
                >
                  <span className="text-white/70">{spec.label}</span>
                  <span className="font-medium">{spec.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Текст */}
        <div className="flex flex-1 flex-col p-3 sm:p-4">
          <div className="mb-1.5 flex items-center gap-1 text-[11px] text-text-muted sm:text-xs">
            <Star className="h-3 w-3 fill-current text-yellow-500" />
            <span className="text-text">{product.rating}</span>
            <span>({product.reviewsCount})</span>
          </div>

          <div className="mb-2">
            <Link
              href={`/product/${product.slug}`}
              className="line-clamp-2 text-[13px] font-medium leading-snug text-text transition-colors hover:text-accent-hover sm:text-sm"
            >
              {product.name}
            </Link>
          </div>

          <p className="mb-4 line-clamp-2 text-[11px] leading-relaxed text-text-muted sm:text-xs">
            {product.shortDescription}
          </p>

          <div className="mt-auto mb-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-mono text-base font-bold text-text sm:text-lg">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-text-muted line-through sm:text-sm">
                {formatPrice(product.oldPrice!)}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            {product.inStock ? (
              <>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    aria-label="В корзину"
                    className={cn(
                      "flex flex-1 items-center justify-center gap-1.5 rounded-md",
                      "bg-accent px-2 py-2 text-xs font-medium text-white sm:text-sm",
                      "transition-all duration-300",
                      "hover:bg-accent-hover hover:shadow-[0_0_20px_rgba(89,111,154,0.55)]"
                    )}
                  >
                    <ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">В корзину</span>
                    <span className="sm:hidden">Купить</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(product)}
                    aria-label={
                      isFavorite ? "Убрать из избранного" : "В избранное"
                    }
                    className={cn(
                      "rounded-md border p-2 transition-colors",
                      isFavorite
                        ? "border-accent bg-accent/10 text-accent-hover"
                        : "border-border text-text-muted hover:border-accent hover:text-accent-hover"
                    )}
                  >
                    <Heart
                      className={cn(
                        "h-3.5 w-3.5 sm:h-4 sm:w-4",
                        isFavorite && "fill-current"
                      )}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleOneClick}
                  className={cn(
                    "flex items-center justify-center gap-1 rounded-md border border-accent/50 bg-accent/10 px-2 py-1.5 text-[11px] font-bold text-accent-hover transition-colors hover:bg-accent hover:text-white sm:text-xs"
                  )}
                >
                  <Zap className="h-3 w-3" />
                  Купить в 1 клик
                </button>
              </>
            ) : (
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={handleStockAlert}
                  aria-label="Уведомить о поступлении"
                  title="Уведомить о поступлении"
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-md",
                    "border border-accent/50 bg-accent/5 px-2 py-2",
                    "text-xs font-bold text-accent-hover sm:text-sm",
                    "transition-colors hover:border-accent hover:bg-accent/10"
                  )}
                >
                  <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>Уведомить</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(product)}
                  aria-label={
                    isFavorite ? "Убрать из избранного" : "В избранное"
                  }
                  className={cn(
                    "rounded-md border p-2 transition-colors",
                    isFavorite
                      ? "border-accent bg-accent/10 text-accent-hover"
                      : "border-border text-text-muted hover:border-accent hover:text-accent-hover"
                  )}
                >
                  <Heart
                    className={cn(
                      "h-3.5 w-3.5 sm:h-4 sm:w-4",
                      isFavorite && "fill-current"
                    )}
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Модалки */}
      <QuickViewModal
        product={product}
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
      />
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
    <motion.div
      initial={{ opacity: 0, x: -20, rotate: -10 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      transition={{ duration: 0.4 }}
    >
      <span
        aria-label="Новинка"
        title="Новинка"
        className="inline-flex w-[64px] items-center justify-center rounded-none bg-accent-2 px-2 py-1.5 text-white shadow-md"
      >
        <Sparkles className="h-3.5 w-3.5" />
      </span>
    </motion.div>
  );
}

/** ХИТ — надпись, зелёный */
function HitBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20, rotate: -10 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      transition={{ duration: 0.4 }}
    >
      <span className="inline-flex w-[64px] items-center justify-center rounded-none bg-green-500 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
        ХИТ
      </span>
    </motion.div>
  );
}

/** Скидка — надпись, красный */
function DiscountBadge({ discount }: { discount: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20, rotate: -10 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      transition={{ duration: 0.4 }}
    >
      <span className="inline-flex w-[64px] items-center justify-center rounded-none bg-red-500 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
        -{discount}%
      </span>
    </motion.div>
  );
}