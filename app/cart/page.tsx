"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Gift,
  Heart,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import {
  useCart,
  selectCartCount,
  selectSelectedTotal,
  selectSelectedCount,
} from "@/store/cart";
import { useCheckoutSelection } from "@/store/checkout-selection";
import { useFavorites } from "@/store/favorites";
import { usePromocodes } from "@/store/promocodes";
import { formatPrice } from "@/lib/format";
import { toast } from "@/store/toasts";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button, Card, IconButton } from "@/components/ui";
import { cn } from "@/lib/utils";

const AUTO_DISCOUNT_THRESHOLD = 5_000_000;
const AUTO_DISCOUNT_PERCENT = 5;

export default function CartPage() {
  const router = useRouter();

  const items = useCart((s) => s.items);
  const selected = useCart((s) => s.selected ?? []);
  const promocode = useCart((s) => s.promocode);
  const remove = useCart((s) => s.remove);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const toggleSelected = useCart((s) => s.toggleSelected);
  const selectAll = useCart((s) => s.selectAll);
  const deselectAll = useCart((s) => s.deselectAll);
  const removeSelected = useCart((s) => s.removeSelected);
  const clearCart = useCart((s) => s.clear);
  const setPromocode = useCart((s) => s.setPromocode);
  const clearPromocode = useCart((s) => s.clearPromocode);

  const count = useCart(selectCartCount);
  const selectedTotal = useCart(selectSelectedTotal);
  const selectedCount = useCart(selectSelectedCount);

  // Подписка на массив favorites — чтобы компонент перерендеривался
  const favoriteItems = useFavorites((s) => s.items);
  const toggleFavorite = useFavorites((s) => s.toggle);

  const applyPromocode = usePromocodes((s) => s.applyPromocode);
  const allPromocodes = usePromocodes((s) => s.promocodes);
  const setCheckoutSelection = useCheckoutSelection((s) => s.setSelected);

  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);

  const autoDiscount =
    selectedTotal >= AUTO_DISCOUNT_THRESHOLD
      ? Math.round((selectedTotal * AUTO_DISCOUNT_PERCENT) / 100)
      : 0;

  const totalAfterAutoDiscount = selectedTotal - autoDiscount;

  const promo = promocode
    ? allPromocodes.find((p) => p.code === promocode.code)
    : null;

  useEffect(() => {
    if (promocode && promo) {
      if (totalAfterAutoDiscount < promo.minOrderAmount) {
        clearPromocode();
      }
    }
  }, [promocode, promo, totalAfterAutoDiscount, clearPromocode]);

  const promoDiscount = (() => {
    if (!promocode || !promo) return 0;
    if (totalAfterAutoDiscount < promo.minOrderAmount) return 0;
    if (promo.type === "percent") {
      return Math.round((totalAfterAutoDiscount * promo.value) / 100);
    }
    if (promo.type === "fixed") {
      return Math.min(promo.value, totalAfterAutoDiscount);
    }
    return 0;
  })();

  const finalTotal = Math.max(0, totalAfterAutoDiscount - promoDiscount);

  const amountToAutoDiscount = Math.max(
    0,
    AUTO_DISCOUNT_THRESHOLD - selectedTotal
  );

  const allSelected = items.length > 0 && selected.length === items.length;
  const inStockItems = items.filter((i) => i.product.inStock);
  const outOfStockItems = items.filter((i) => !i.product.inStock);

  const handleApplyPromo = () => {
    setPromoError(null);
    if (!promoInput.trim()) {
      setPromoError("Введите промокод");
      return;
    }
    if (selectedTotal === 0) {
      setPromoError("Выберите товары");
      return;
    }

    const result = applyPromocode(promoInput, totalAfterAutoDiscount);
    if (!result.ok) {
      setPromoError(result.error ?? "Ошибка");
      toast.error("Промокод не применён", result.error);
      return;
    }

    setPromocode({
      code: result.promocode!.code,
      discount: result.discount ?? 0,
      freeShipping: result.freeShipping ?? false,
    });
    setPromoInput("");
    toast.success("Промокод применён!");
  };

  const handleCheckout = () => {
    if (selectedCount === 0) {
      toast.error("Выберите товары для оформления");
      return;
    }
    setCheckoutSelection(selected);
    router.push("/checkout");
  };

  const handleRemoveSelected = () => {
    if (selectedCount === 0) return;
    if (confirm(`Удалить ${selectedCount} товаров?`)) {
      removeSelected();
      toast.success("Товары удалены");
    }
  };

  const handleClearAll = () => {
    if (confirm("Очистить всю корзину?")) {
      clearCart();
      toast.success("Корзина очищена");
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Корзина" }]} />
        <div className="rounded-2xl border border-border/60 bg-surface py-20 text-center">
          <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-text-muted/40" />
          <h1 className="mb-2 text-2xl font-bold">Корзина пуста</h1>
          <p className="mb-6 text-text-muted">
            Добавьте товары, чтобы оформить заказ
          </p>
          <Link href="/catalog">
            <Button>Перейти в каталог</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Корзина" }]} />

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
              Корзина
            </span>
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            {count} {count === 1 ? "товар" : count < 5 ? "товара" : "товаров"}
            {" · "}
            Выбрано:{" "}
            <span className="font-mono font-bold text-text">
              {selectedCount}
            </span>
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
          onClick={handleClearAll}
        >
          Очистить корзину
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {inStockItems.length > 0 && (
            <Card className="flex flex-wrap items-center justify-between gap-3 py-3">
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
                <button
                  type="button"
                  onClick={handleRemoveSelected}
                  className="flex items-center gap-1.5 text-sm text-red-500 transition-colors hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                  Удалить выбранные ({selectedCount})
                </button>
              )}
            </Card>
          )}

          {inStockItems.length > 0 && (
            <ul className="space-y-3">
              {inStockItems.map((item) => {
                const isFavorite = favoriteItems.some(
                  (p) => p.id === item.product.id
                );

                return (
                  <CartItemRow
                    key={item.product.id}
                    item={item}
                    isSelected={selected.includes(item.product.id)}
                    isFavorite={isFavorite}
                    onToggleSelect={() => toggleSelected(item.product.id)}
                    onQuantityChange={(q) =>
                      updateQuantity(item.product.id, q)
                    }
                    onRemove={() => remove(item.product.id)}
                    onFavorite={() => toggleFavorite(item.product)}
                  />
                );
              })}
            </ul>
          )}

          {outOfStockItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 pt-2">
                <Package className="h-5 w-5 text-text-muted" />
                <h2 className="text-base font-bold text-text-muted">
                  Товары не в наличии
                </h2>
              </div>

              <ul className="space-y-3">
                {outOfStockItems.map((item) => (
                  <OutOfStockItem
                    key={item.product.id}
                    item={item}
                    onRemove={() => remove(item.product.id)}
                  />
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-20 lg:h-fit">
          <Card className="space-y-4">
            <h2 className="text-lg font-bold">Ваш заказ</h2>

            {!promocode && (
              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-text-muted">
                  <Tag className="h-3.5 w-3.5" />
                  Промокод
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) =>
                      setPromoInput(e.target.value.toUpperCase())
                    }
                    placeholder="SALE10"
                    className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm uppercase text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                  <Button size="md" onClick={handleApplyPromo}>
                    Применить
                  </Button>
                </div>

                {promoError && (
                  <p className="mt-2 text-xs text-red-500">{promoError}</p>
                )}
              </div>
            )}

            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-text-muted">
                  Товары ({selectedCount} поз.)
                </span>
                <span className="text-text">
                  {formatPrice(selectedTotal)}
                </span>
              </div>

              {autoDiscount > 0 && (
                <div className="flex items-center justify-between text-green-500">
                  <span className="flex items-center gap-1">
                    <Gift className="h-3.5 w-3.5" />
                    Скидка {AUTO_DISCOUNT_PERCENT}%
                  </span>
                  <span>−{formatPrice(autoDiscount)}</span>
                </div>
              )}

              {promoDiscount > 0 && (
                <div className="flex items-center justify-between gap-2 text-green-500">
                  <span className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Промокод{" "}
                      <span className="font-mono font-bold">
                        {promocode?.code}
                      </span>{" "}
                      применён
                    </span>
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <span>−{formatPrice(promoDiscount)}</span>
                    <button
                      type="button"
                      onClick={clearPromocode}
                      aria-label="Убрать промокод"
                      className="rounded p-0.5 text-green-500 transition-colors hover:text-red-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-text-muted">Доставка</span>
                <span className="text-text-muted">Уточним</span>
              </div>
            </div>

            <div className="flex items-baseline justify-between border-t border-border pt-4">
              <span className="font-bold">Итого</span>
              <span className="font-mono text-2xl font-bold">
                {formatPrice(finalTotal)}
              </span>
            </div>

            {autoDiscount === 0 && selectedTotal > 0 && (
              <div className="flex items-start gap-1.5 rounded-lg bg-accent/10 px-3 py-2 text-xs text-accent-hover">
                <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  До скидки {AUTO_DISCOUNT_PERCENT}% осталось{" "}
                  <strong>{formatPrice(amountToAutoDiscount)}</strong>
                </span>
              </div>
            )}

            <Button
              onClick={handleCheckout}
              disabled={selectedCount === 0}
              className="w-full"
              size="lg"
            >
              Оформить заказ ({selectedCount})
            </Button>

            {selectedCount === 0 && (
              <p className="text-center text-[11px] text-text-muted">
                Выберите товары для оформления
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ============================================
   Строка товара в корзине
   ============================================ */
function CartItemRow({
  item,
  isSelected,
  isFavorite,
  onToggleSelect,
  onQuantityChange,
  onRemove,
  onFavorite,
}: {
  item: { product: any; quantity: number };
  isSelected: boolean;
  isFavorite: boolean;
  onToggleSelect: () => void;
  onQuantityChange: (q: number) => void;
  onRemove: () => void;
  onFavorite: () => void;
}) {
  const { product, quantity } = item;

  return (
    <li>
      <Card
        className={cn(
          "flex flex-wrap items-start gap-4 transition-colors",
          isSelected && "border-accent/40 bg-accent/5"
        )}
      >
        {/* Чекбокс */}
        <button
          type="button"
          onClick={onToggleSelect}
          aria-label={isSelected ? "Снять выбор" : "Выбрать товар"}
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

        {/* Фото */}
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
        </Link>

        {/* Название */}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {product.sku && (
            <p className="text-[11px] text-text-muted">
              Код товара: {product.sku}
            </p>
          )}

          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 text-base font-medium text-text hover:text-accent-hover"
          >
            {product.name}
          </Link>

          <p className="text-xs text-text-muted">
            {product.brand} · {product.shortDescription}
          </p>
        </div>

        {/* Управление */}
        <div className="flex flex-col items-end gap-3">
          {/* Количество */}
          <div className="flex items-center gap-1 rounded-lg border border-border">
            <button
              type="button"
              onClick={() => onQuantityChange(quantity - 1)}
              aria-label="Уменьшить"
              className="p-2 text-text-muted transition-colors hover:text-accent-hover"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[2rem] text-center text-sm font-medium">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onQuantityChange(quantity + 1)}
              aria-label="Увеличить"
              className="p-2 text-text-muted transition-colors hover:text-accent-hover"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Цена */}
          <div className="text-right">
            {product.oldPrice && product.oldPrice > product.price && (
              <p className="text-xs text-text-muted line-through">
                {formatPrice(product.oldPrice * quantity)}
              </p>
            )}
            <p className="font-mono text-lg font-bold">
              {formatPrice(product.price * quantity)}
            </p>
          </div>

          {/* Иконки: избранное + удалить */}
          <div className="flex gap-1">
            {/* Сердечко — условный рендер, чтобы точно был залит */}
            <button
              type="button"
              onClick={onFavorite}
              aria-label={isFavorite ? "Убрать из избранного" : "В избранное"}
              title={isFavorite ? "Убрать из избранного" : "В избранное"}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-md border transition-colors",
                isFavorite
                  ? "border-red-500/50 bg-red-500/10 text-red-500"
                  : "border-border text-text-muted hover:border-red-500/50 hover:text-red-500"
              )}
            >
              {isFavorite ? (
                <Heart
                  className="h-3.5 w-3.5"
                  fill="currentColor"
                  stroke="currentColor"
                />
              ) : (
                <Heart className="h-3.5 w-3.5" />
              )}
            </button>

            {/* Удалить */}
            <IconButton
              label="Удалить"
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

/* ============================================
   Товар не в наличии
   ============================================ */
function OutOfStockItem({
  item,
  onRemove,
}: {
  item: { product: any; quantity: number };
  onRemove: () => void;
}) {
  const { product } = item;

  return (
    <li>
      <Card className="flex flex-wrap items-center gap-4 opacity-75">
        <Link
          href={`/product/${product.slug}`}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-2"
        >
          <Image
            src={product.images[0] ?? "/placeholder-product.svg"}
            alt={product.name}
            fill
            unoptimized
            className="object-cover"
          />
        </Link>

        <div className="min-w-0 flex-1">
          {product.sku && (
            <p className="text-[11px] text-text-muted">
              Код товара: {product.sku}
            </p>
          )}
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 text-sm font-medium text-text hover:text-accent-hover"
          >
            {product.name}
          </Link>
          <p className="mt-1 text-xs text-red-500">
            Товара нет в наличии
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <IconButton
            label="Удалить"
            size="sm"
            variant="danger"
            onClick={onRemove}
          >
            <Trash2 />
          </IconButton>
        </div>
      </Card>
    </li>
  );
}