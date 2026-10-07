"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Heart,
  ShoppingCart,
  Star,
  Trash2,
} from "lucide-react";
import type { Product } from "@/types/product";
import { useFavorites } from "@/store/favorites";
import { useCart } from "@/store/cart";
import { formatPrice, discountPercent } from "@/lib/format";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button, Card, IconButton } from "@/components/ui";

export default function FavoritesPage() {
  const items = useFavorites((s) => s.items);
  const selected = useFavorites((s) => s.selected ?? []);
  const remove = useFavorites((s) => s.remove);
  const removeSelected = useFavorites((s) => s.removeSelected);
  const clear = useFavorites((s) => s.clear);
  const toggleSelected = useFavorites((s) => s.toggleSelected);
  const selectAll = useFavorites((s) => s.selectAll);
  const deselectAll = useFavorites((s) => s.deselectAll);

  const addToCart = useCart((s) => s.add);
  const openCart = useCart((s) => s.open);

  const [mounted, setMounted] = useState(false);

  if (typeof window !== "undefined" && !mounted) {
    setMounted(true);
  }

  const allSelected = items.length > 0 && selected.length === items.length;
  const selectedCount = selected.length;

  const handleAddSelectedToCart = () => {
    if (selectedCount === 0) return;

    const selectedItems = items.filter((p) => selected.includes(p.id));
    const available = selectedItems.filter((p) => p.inStock);

    if (available.length === 0) {
      toast.error("Выбранные товары не в наличии");
      return;
    }

    available.forEach((product) => {
      addToCart(product);
    });

    toast.success(
      `Добавлено в корзину: ${available.length}`,
      available.length < selectedItems.length
        ? `${selectedItems.length - available.length} товаров не в наличии`
        : undefined
    );

    openCart();
    deselectAll();
  };

  const handleRemoveSelected = () => {
    if (selectedCount === 0) return;
    if (confirm(`Удалить ${selectedCount} товаров из избранного?`)) {
      removeSelected();
      toast.success("Удалено из избранного");
    }
  };

  const handleClearAll = () => {
    if (confirm("Очистить всё избранное?")) {
      clear();
      toast.success("Избранное очищено");
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Избранное" }]} />

      {/* Заголовок */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            <span className="bg-gradient-to-r from-red-400 to-rose-500 bg-clip-text text-transparent">
              Избранное
            </span>
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            {items.length > 0
              ? `${items.length} ${items.length === 1 ? "товар" : items.length < 5 ? "товара" : "товаров"}`
              : "Пусто"}
            {selectedCount > 0 && (
              <>
                {" · "}Выбрано:{" "}
                <span className="font-mono font-bold text-text">
                  {selectedCount}
                </span>
              </>
            )}
          </p>
        </div>

        {items.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={handleClearAll}
          >
            Очистить всё
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <Card className="py-24 text-center">
          <Heart className="mx-auto mb-4 h-12 w-12 text-text-muted/50" />
          <p className="mb-2 text-lg font-medium">В избранном пусто</p>
          <p className="mb-6 text-sm text-text-muted">
            Добавляйте товары, чтобы не потерять их
          </p>
          <Link href="/catalog">
            <Button>Перейти в каталог</Button>
          </Link>
        </Card>
      ) : (
        <>
          <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 py-3">
            <button
              type="button"
              onClick={allSelected ? deselectAll : selectAll}
              className="flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-accent-hover"
            >
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded border-2 transition-colors",
                  allSelected ? "border-accent bg-accent" : "border-border"
                )}
              >
                {allSelected && (
                  <Check className="h-3 w-3 text-white" strokeWidth={3} />
                )}
              </span>
              {allSelected ? "Снять все" : "Выбрать всё"}
            </button>

            {selectedCount > 0 && (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
                  onClick={handleAddSelectedToCart}
                >
                  В корзину ({selectedCount})
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={handleRemoveSelected}
                >
                  Удалить
                </Button>
              </div>
            )}
          </Card>

          <ul className="space-y-3">
            {items.map((product) => (
              <FavoriteRow
                key={product.id}
                product={product}
                isSelected={selected.includes(product.id)}
                onToggleSelect={() => toggleSelected(product.id)}
                onRemove={() => remove(product.id)}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function FavoriteRow({
  product,
  isSelected,
  onToggleSelect,
  onRemove,
}: {
  product: Product;
  isSelected: boolean;
  onToggleSelect: () => void;
  onRemove: () => void;
}) {
  const hasDiscount = !!product.oldPrice && product.oldPrice > product.price;
  const discount = hasDiscount
    ? discountPercent(product.oldPrice!, product.price)
    : 0;

  const handleAddToCart = () => {
    if (!product.inStock) return;
    useCart.getState().add(product);
    useCart.getState().open();
    toast.success("Добавлено в корзину", product.name);
  };

  return (
    <li>
      <Card
        className={cn(
          "flex flex-wrap items-start gap-4 transition-colors",
          isSelected && "border-accent/40 bg-accent/5"
        )}
      >
        <button
          type="button"
          onClick={onToggleSelect}
          aria-label={isSelected ? "Снять выбор" : "Выбрать"}
          className="mt-1 flex shrink-0"
        >
          <span
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded border-2 transition-colors",
              isSelected ? "border-accent bg-accent" : "border-border"
            )}
          >
            {isSelected && (
              <Check className="h-3 w-3 text-white" strokeWidth={3} />
            )}
          </span>
        </button>

        <Link
          href={`/product/${product.slug}`}
          className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-surface-2"
        >
          <Image
            src={product.images[0] ?? "/placeholder-product.svg"}
            alt={product.name}
            fill
            unoptimized
            className="object-cover"
          />
          {hasDiscount && (
            <span className="absolute left-1 top-1 rounded-full bg-red-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
              -{discount}%
            </span>
          )}
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 text-base font-semibold text-text transition-colors hover:text-accent-hover"
          >
            {product.name}
          </Link>

          <p className="line-clamp-1 text-sm text-text-muted">
            {product.shortDescription}
          </p>

          <div className="flex items-center gap-1 text-xs text-text-muted">
            <Star className="h-3 w-3 fill-current text-yellow-500" />
            <span className="text-text">{product.rating}</span>
            <span>({product.reviewsCount})</span>
            <span className="mx-1">·</span>
            <span>{product.brand}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-bold text-text">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-text-muted line-through">
                {formatPrice(product.oldPrice!)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant={product.inStock ? "primary" : "outline"}
              disabled={!product.inStock}
              leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
              onClick={handleAddToCart}
            >
              {product.inStock ? "В корзину" : "Нет в наличии"}
            </Button>
            <IconButton
              label="Убрать из избранного"
              size="sm"
              variant="danger"
              onClick={onRemove}
            >
              <Trash2 />
            </IconButton>
          </div>
        </div>
      </Card>
    </li>
  );
}