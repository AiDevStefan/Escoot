 "use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  ShoppingCart,
  Heart,
  ExternalLink,
  Check,
  Truck,
  Shield,
} from "lucide-react";
import type { Product } from "@/types/product";
import { formatPrice, discountPercent } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import { toast } from "@/store/toasts";
import { Modal } from "./Modal";
import { cn } from "@/lib/utils";

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function QuickViewModal({
  product,
  isOpen,
  onClose,
}: QuickViewModalProps) {
  const [added, setAdded] = useState(false);
  const addToCart = useCart((s) => s.add);
  const openCart = useCart((s) => s.open);
  const toggleFavorite = useFavorites((s) => s.toggle);
  const isFavorite = useFavorites((s) =>
    product ? s.items.some((p) => p.id === product.id) : false
  );

  if (!product) return null;

  const hasDiscount = !!product.oldPrice && product.oldPrice > product.price;
  const discount = hasDiscount
    ? discountPercent(product.oldPrice!, product.price)
    : 0;

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart(product);
    openCart();
    setAdded(true);
    toast.success("Добавлено в корзину", product.name);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-3xl">
      <div className="grid gap-5 sm:grid-cols-2">
        {/* Картинка */}
        <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.isNew && (
              <span className="rounded-full bg-accent-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                NEW
              </span>
            )}
            {product.isHit && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                ХИТ
              </span>
            )}
            {hasDiscount && (
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                -{discount}%
              </span>
            )}
          </div>
        </div>

        {/* Информация */}
        <div className="flex flex-col">
          <p className="mb-1 text-xs text-text-muted">{product.brand}</p>

          <h2 className="mb-2 text-xl font-bold leading-tight">
            {product.name}
          </h2>

          {/* Рейтинг */}
          <div className="mb-3 flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={
                    i <= Math.round(product.rating)
                      ? "h-3.5 w-3.5 fill-current text-yellow-500"
                      : "h-3.5 w-3.5 text-text-muted"
                  }
                />
              ))}
            </div>
            <span className="text-xs text-text-muted">
              {product.rating} · {product.reviewsCount} отзывов
            </span>
          </div>

          {/* Цена */}
          <div className="mb-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-text">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-text-muted line-through">
                {formatPrice(product.oldPrice!)}
              </span>
            )}
          </div>

          {/* Краткое описание */}
          <p className="mb-3 line-clamp-2 text-sm text-text-muted">
            {product.shortDescription}
          </p>

          {/* Характеристики — первые 4 */}
          {product.specs.length > 0 && (
            <div className="mb-4">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                Характеристики
              </p>
              <ul className="space-y-0.5 text-xs">
                {product.specs.slice(0, 4).map((spec) => (
                  <li
                    key={spec.label}
                    className="flex items-center justify-between"
                  >
                    <span className="text-text-muted">{spec.label}</span>
                    <span className="font-medium text-text">{spec.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Фишки */}
          <div className="mb-4 flex flex-wrap gap-3 text-[10px] text-text-muted">
            <span className="inline-flex items-center gap-1">
              <Truck className="h-3 w-3 text-accent-hover" />
              Доставка
            </span>
            <span className="inline-flex items-center gap-1">
              <Shield className="h-3 w-3 text-accent-hover" />
              Гарантия
            </span>
          </div>

          {/* Кнопки */}
          <div className="mt-auto flex flex-col gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white transition-colors",
                product.inStock
                  ? added
                    ? "bg-green-500"
                    : "bg-accent hover:bg-accent-hover"
                  : "cursor-not-allowed bg-surface-2 text-text-muted"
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

            <button
              type="button"
              onClick={() => toggleFavorite(product)}
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition-colors",
                isFavorite
                  ? "border-accent bg-accent/10 text-accent-hover"
                  : "border-border text-text-muted hover:border-accent hover:text-accent-hover"
              )}
            >
              <Heart
                className={cn("h-4 w-4", isFavorite && "fill-current")}
              />
              {isFavorite ? "В избранном" : "В избранное"}
            </button>

            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 py-2 text-xs text-accent-hover transition-colors hover:text-accent"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Подробнее о товаре
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
