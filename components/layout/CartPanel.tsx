"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Gift,
  Heart,
  Minus,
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
import { useFavorites } from "@/store/favorites";
import { usePromocodes } from "@/store/promocodes";
import { formatPrice } from "@/lib/format";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

const AUTO_DISCOUNT_THRESHOLD = 5_000_000;
const AUTO_DISCOUNT_PERCENT = 5;

export function CartPanel() {
  const router = useRouter();

  const items = useCart((s) => s.items);
  const isOpen = useCart((s) => s.isOpen);
  const selected = useCart((s) => s.selected ?? []);
  const promocode = useCart((s) => s.promocode);
  const close = useCart((s) => s.close);
  const remove = useCart((s) => s.remove);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const toggleSelected = useCart((s) => s.toggleSelected);
  const selectAll = useCart((s) => s.selectAll);
  const deselectAll = useCart((s) => s.deselectAll);
  const removeSelected = useCart((s) => s.removeSelected);
  const setPromocode = useCart((s) => s.setPromocode);
  const clearPromocode = useCart((s) => s.clearPromocode);

  const count = useCart(selectCartCount);
  const selectedTotal = useCart(selectSelectedTotal);
  const selectedCount = useCart(selectSelectedCount);

  // Подписка на массив favorites, чтобы компонент перерендеривался
  const favoriteItems = useFavorites((s) => s.items);
  const toggleFavorite = useFavorites((s) => s.toggle);

  const applyPromocode = usePromocodes((s) => s.applyPromocode);
  const allPromocodes = usePromocodes((s) => s.promocodes);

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

  const allSelected = items.length > 0 && selected.length === items.length;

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

  const handleGoToCart = () => {
    close();
    router.push("/cart");
  };

  const handleRemoveSelected = () => {
    if (selectedCount === 0) return;
    if (confirm(`Удалить ${selectedCount} товаров?`)) {
      removeSelected();
      toast.success("Товары удалены");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 z-[101] flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl"
          >
            {/* Заголовок */}
            <div className="flex items-center justify-between border-b border-border p-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-accent-hover" />
                <h2 className="text-lg font-bold">Корзина</h2>
                {count > 0 && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white">
                    {count}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Закрыть"
                className="rounded-md p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Панель массовых действий */}
            {items.length > 0 && (
              <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-2/30 px-4 py-2">
                <button
                  type="button"
                  onClick={allSelected ? deselectAll : selectAll}
                  className="flex items-center gap-2 text-xs text-text-muted transition-colors hover:text-accent-hover"
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded border-2 transition-colors",
                      allSelected ? "border-accent bg-accent" : "border-border"
                    )}
                  >
                    {allSelected && (
                      <Check className="h-3 w-3 text-white" strokeWidth={3} />
                    )}
                  </span>
                  {allSelected ? "Снять все" : "Выбрать все"}
                </button>

                {selectedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleRemoveSelected}
                    className="flex items-center gap-1 text-xs text-red-500 transition-colors hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Удалить ({selectedCount})
                  </button>
                )}
              </div>
            )}

            {/* Список товаров */}
            <div className="flex-1 overflow-y-auto p-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="mb-4 h-12 w-12 text-text-muted/50" />
                  <p className="mb-2 text-text-muted">Корзина пуста</p>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      router.push("/catalog");
                    }}
                    className="text-sm text-accent-hover hover:underline"
                  >
                    Перейти в каталог
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => {
                    const isSelected = selected.includes(item.product.id);
                    const isFavorite = favoriteItems.some(
                      (p) => p.id === item.product.id
                    );

                    return (
                      <li
                        key={item.product.id}
                        className={cn(
                          "flex gap-3 rounded-lg border p-3 transition-colors",
                          isSelected
                            ? "border-accent/40 bg-accent/5"
                            : "border-border bg-surface-2"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => toggleSelected(item.product.id)}
                          aria-label={
                            isSelected ? "Снять выбор" : "Выбрать товар"
                          }
                          className="flex shrink-0 items-start pt-1"
                        >
                          <span
                            className={cn(
                              "flex h-5 w-5 items-center justify-center rounded border-2 transition-colors",
                              isSelected
                                ? "border-accent bg-accent"
                                : "border-border"
                            )}
                          >
                            {isSelected && (
                              <Check
                                className="h-3 w-3 text-white"
                                strokeWidth={3}
                              />
                            )}
                          </span>
                        </button>

                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-bg">
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <Link
                            href={`/product/${item.product.slug}`}
                            onClick={close}
                            className="line-clamp-2 text-sm font-medium text-text hover:text-accent-hover"
                          >
                            {item.product.name}
                          </Link>

                          <div className="mt-auto flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1 rounded-md border border-border">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.quantity - 1
                                  )
                                }
                                aria-label="Уменьшить"
                                className="p-1.5 text-text-muted transition-colors hover:text-accent-hover"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[1.5rem] text-center text-sm font-medium">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.quantity + 1
                                  )
                                }
                                aria-label="Увеличить"
                                className="p-1.5 text-text-muted transition-colors hover:text-accent-hover"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-bold">
                              {formatPrice(
                                item.product.price * item.quantity
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Иконки: избранное + удалить */}
                        <div className="flex flex-col gap-1">
                          {/* Сердечко — fill как АТРИБУТ, не класс */}
                          <button
                            type="button"
                            onClick={() => {
                              toggleFavorite(item.product);
                              toast.success(
                                isFavorite
                                  ? "Убрано из избранного"
                                  : "Добавлено в избранное"
                              );
                            }}
                            aria-label={
                              isFavorite
                                ? "Убрать из избранного"
                                : "В избранное"
                            }
                            title={
                              isFavorite
                                ? "Убрать из избранного"
                                : "В избранное"
                            }
                            className={cn(
                              "rounded-md p-1 transition-colors",
                              isFavorite
                                ? "text-red-500"
                                : "text-text-muted hover:text-red-500"
                            )}
                          >
                            <Heart
                              className="h-4 w-4"
                              fill={isFavorite ? "currentColor" : "none"}
                              stroke="currentColor"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => remove(item.product.id)}
                            aria-label="Удалить"
                            className="rounded-md p-1 text-text-muted transition-colors hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Итого + кнопки */}
            {items.length > 0 && (
              <div className="space-y-3 border-t border-border p-4">
                {/* Промокод — только форма, если не применён */}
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
                        className="flex-1 rounded-md border border-border bg-surface px-3 py-2 text-sm uppercase text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="rounded-md bg-accent px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
                      >
                        OK
                      </button>
                    </div>

                    {promoError && (
                      <p className="mt-1 text-xs text-red-500">
                        {promoError}
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2 border-t border-border pt-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-muted">
                      Товары ({selectedCount} поз.)
                    </span>
                    <span className="text-text">
                      {formatPrice(selectedTotal)}
                    </span>
                  </div>

                  {autoDiscount > 0 && (
                    <div className="flex items-center justify-between text-sm text-green-500">
                      <span className="flex items-center gap-1">
                        <Gift className="h-3.5 w-3.5" />
                        Скидка 5%
                      </span>
                      <span>−{formatPrice(autoDiscount)}</span>
                    </div>
                  )}

                  {promoDiscount > 0 && (
                    <div className="flex items-center justify-between gap-2 text-sm text-green-500">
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

                  <div className="flex items-baseline justify-between border-t border-border pt-3">
                    <span className="font-bold">Итого</span>
                    <span className="font-mono text-xl font-bold">
                      {formatPrice(finalTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGoToCart}
                  disabled={selectedCount === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-accent py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
                >
                  Перейти в корзину
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}