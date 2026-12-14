"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ShoppingBag, Tag, X } from "lucide-react";
import { useCart } from "@/store/cart";
import { useCheckoutSelection } from "@/store/checkout-selection";
import { useOrders } from "@/store/orders";
import { usePromocodes } from "@/store/promocodes";
import { toast } from "@/store/toasts";
import { formatPrice } from "@/lib/format";
import {
  checkoutSchema,
  type CheckoutFormData,
} from "@/lib/validation";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { cn } from "@/lib/utils";

const AUTO_DISCOUNT_THRESHOLD = 5_000_000;
const AUTO_DISCOUNT_PERCENT = 5;

export default function CheckoutPage() {
  const items = useCart((s) => s.items);
  const note = useCart((s) => s.note ?? "");
  const cartPromocode = useCart((s) => s.promocode);
  const setCartPromocode = useCart((s) => s.setPromocode);
  const clearCartPromocode = useCart((s) => s.clearPromocode);
  const removeFromCart = useCart((s) => s.remove);
  const clearCart = useCart((s) => s.clear);

  const selectedIds = useCheckoutSelection((s) => s.selectedIds);
  const clearCheckoutSelection = useCheckoutSelection((s) => s.clear);

  const addOrder = useOrders((s) => s.addOrder);
  const applyPromocode = usePromocodes((s) => s.applyPromocode);
  const incrementUsage = usePromocodes((s) => s.incrementUsage);
  const allPromocodes = usePromocodes((s) => s.promocodes);

  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);

  const checkoutItems = useMemo(() => {
    const selectedSet = new Set(selectedIds);
    const selected = items.filter((item) => selectedSet.has(item.product.id));
    if (selected.length > 0) return selected;
    return items;
  }, [items, selectedIds]);

  const subtotal = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [checkoutItems]
  );

  const autoDiscount =
    subtotal >= AUTO_DISCOUNT_THRESHOLD
      ? Math.round((subtotal * AUTO_DISCOUNT_PERCENT) / 100)
      : 0;
  const totalAfterAutoDiscount = subtotal - autoDiscount;
  const activePromo = cartPromocode
    ? allPromocodes.find((p) => p.code === cartPromocode.code) ?? null
    : null;
  const promoDiscount = (() => {
    if (!cartPromocode || !activePromo) return 0;
    if (totalAfterAutoDiscount < activePromo.minOrderAmount) return 0;
    if (activePromo.type === "percent") {
      return Math.round((totalAfterAutoDiscount * activePromo.value) / 100);
    }
    if (activePromo.type === "fixed") {
      return Math.min(activePromo.value, totalAfterAutoDiscount);
    }
    return 0;
  })();
  const finalTotal = Math.max(0, totalAfterAutoDiscount - promoDiscount);

  useEffect(() => {
    if (cartPromocode && activePromo && totalAfterAutoDiscount < activePromo.minOrderAmount) {
      clearCartPromocode();
    }
  }, [cartPromocode, activePromo, totalAfterAutoDiscount, clearCartPromocode]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      city: "",
      address: "",
      comment: note,
      consent: undefined,
    },
  });

  const consentChecked = watch("consent");

  const handleApplyPromo = () => {
    setPromoError(null);
    if (!promoInput.trim()) {
      setPromoError("Введите промокод");
      toast.error("Введите промокод");
      return;
    }
    if (subtotal === 0) {
      setPromoError("Выберите товары для оформления");
      toast.error("Выберите товары для оформления");
      return;
    }
    const result = applyPromocode(promoInput, totalAfterAutoDiscount);
    if (!result.ok) {
      setPromoError(result.error ?? "Ошибка");
      toast.error("Промокод не применён", result.error);
      return;
    }
    setCartPromocode({
      code: result.promocode!.code,
      discount: result.discount ?? 0,
      freeShipping: result.freeShipping ?? false,
    });
    setPromoInput("");
    toast.success("Промокод применён!", `Скидка: ${formatPrice(result.discount ?? 0)}`);
  };

  const handleRemovePromo = () => {
    clearCartPromocode();
    setPromoError(null);
  };

  const onSubmit = (data: CheckoutFormData) => {
    if (checkoutItems.length === 0) {
      toast.error("Нет товаров для оформления", "Выберите товары в корзине");
      return;
    }

    const order = addOrder(
      {
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
        city: data.city,
        address: data.address,
        comment: data.comment,
      },
      checkoutItems,
      finalTotal,
      {
        subtotal,
        promocode: cartPromocode
          ? {
              code: cartPromocode.code,
              discount: promoDiscount,
              freeShipping: cartPromocode.freeShipping,
            }
          : undefined,
      }
    );
    setOrderId(order.id);

    if (cartPromocode && activePromo) {
      incrementUsage(activePromo.id);
    }

    setSubmitted(true);
    clearCheckoutSelection();
    if (selectedIds.length > 0 && checkoutItems.length < items.length) {
      for (const item of checkoutItems) removeFromCart(item.product.id);
      clearCartPromocode();
    } else {
      clearCart();
    }
    toast.success("Заказ оформлен!", `Номер: ${order.id}`);
  };

  if (checkoutItems.length === 0 && !submitted) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[{ label: "Корзина", href: "/cart" }, { label: "Оформление" }]}
        />
        <div className="rounded-2xl border border-border/60 bg-surface py-20 text-center">
          <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-text-muted/40" />
          <h1 className="mb-2 text-2xl font-bold">Нет товаров для оформления</h1>
          <p className="mb-6 text-text-muted">
            Выберите товары в корзине или вернитесь в каталог
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/cart"
              className="rounded-xl border border-border bg-surface px-6 py-3 text-sm font-bold text-text transition-colors hover:border-accent hover:text-accent-hover"
            >
              В корзину
            </Link>
            <Link
              href="/catalog"
              className="inline-block rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
            >
              Перейти в каталог
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Корзина", href: "/cart" },
            { label: "Оформление" },
            { label: "Готово" },
          ]}
        />
        <div className="rounded-2xl border border-green-500/30 bg-surface py-20 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
            <Check className="h-8 w-8 text-green-500" strokeWidth={3} />
          </div>
          <h1 className="mb-2 text-2xl font-bold">Заказ оформлен!</h1>
          <p className="mb-1 text-text-muted">
            Номер заказа:{" "}
            <span className="font-mono font-bold text-accent-hover">
              {orderId}
            </span>
          </p>
          <p className="mb-8 text-sm text-text-muted">
            Это демо-версия магазина для портфолио: заказ сохранён локально в браузере.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/orders"
              className="rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
            >
              Мои заказы
            </Link>
            <Link
              href="/catalog"
              className="rounded-xl border border-border bg-surface px-6 py-3 text-sm font-bold text-text transition-colors hover:border-accent hover:text-accent-hover"
            >
              Продолжить покупки
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[{ label: "Корзина", href: "/cart" }, { label: "Оформление" }]}
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl">
          <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
            Оформление
          </span>{" "}
          заказа
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          Заполните контактные данные. Это демо-оформление без реальной оплаты.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-border/60 bg-surface p-5">
              <h2 className="mb-4 text-base font-bold">
                <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
                  Контактные
                </span>{" "}
                данные
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Имя"
                  placeholder="Иван Иванов"
                  required
                  error={errors.fullName?.message}
                  {...register("fullName")}
                />
                <Input
                  label="Телефон"
                  type="tel"
                  placeholder="+7 (999) 123-45-67"
                  required
                  error={errors.phone?.message}
                  {...register("phone")}
                />
              </div>
              <div className="mt-4">
                <Input
                  label="Email"
                  type="email"
                  placeholder="ivan@example.com"
                  required
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-border/60 bg-surface p-5">
              <h2 className="mb-4 text-base font-bold">
                <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
                  Доставка
                </span>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Город"
                  placeholder="Москва"
                  required
                  error={errors.city?.message}
                  {...register("city")}
                />
                <Input
                  label="Адрес"
                  placeholder="ул. Пушкина, д. 1, кв. 1"
                  required
                  error={errors.address?.message}
                  {...register("address")}
                />
              </div>
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium text-text-muted">
                  Комментарий к заказу
                  {note && (
                    <span className="ml-2 text-text-muted/60">
                      (подставлен из корзины)
                    </span>
                  )}
                </label>
                <textarea
                  {...register("comment")}
                  rows={3}
                  placeholder="Например: позвоните перед доставкой"
                  className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted/60 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-border/60 bg-surface p-5">
              <Checkbox
                label={
                  <>
                    Я соглашаюсь на обработку персональных данных и принимаю{" "}
                    <Link
                      href="/privacy"
                      target="_blank"
                      className="text-accent-hover underline hover:text-accent"
                    >
                      политику конфиденциальности
                    </Link>{" "}
                    и{" "}
                    <Link
                      href="/offer"
                      target="_blank"
                      className="text-accent-hover underline hover:text-accent"
                    >
                      публичную оферту
                    </Link>
                  </>
                }
                error={errors.consent?.message}
                {...register("consent")}
              />
            </div>
          </div>

          <div className="lg:sticky lg:top-20 lg:h-fit">
            <div className="rounded-2xl border border-border/60 bg-surface p-5">
              <h2 className="mb-4 text-base font-bold">Ваш заказ</h2>

              <ul className="mb-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                {checkoutItems.map((item) => (
                  <li key={item.product.id} className="flex gap-3">
                    <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-surface-2">
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="line-clamp-2 text-xs font-medium">
                        {item.product.name}
                      </p>
                      <p className="mt-auto text-xs text-text-muted">
                        {item.quantity} × {formatPrice(item.product.price)}
                      </p>
                    </div>
                    <span className="self-end font-mono text-xs font-bold">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-border py-4">
                <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-text-muted">
                  <Tag className="h-3.5 w-3.5" />
                  Промокод
                </label>

                {cartPromocode ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-green-500/30 bg-green-500/10 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="font-mono text-sm font-bold text-green-500">
                        {cartPromocode.code}
                      </span>
                      {promoDiscount > 0 && (
                        <span className="text-xs text-green-500">
                          −{formatPrice(promoDiscount)}
                        </span>
                      )}
                      {cartPromocode.freeShipping && (
                        <span className="text-xs text-green-500">
                          Бесплатная доставка
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      aria-label="Удалить промокод"
                      className="rounded p-0.5 text-green-500 transition-colors hover:text-red-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) =>
                        setPromoInput(e.target.value.toUpperCase())
                      }
                      placeholder="SALE10"
                      className="flex-1 rounded-xl border border-border bg-surface px-3 py-2 text-sm text-text uppercase placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
                    >
                      Применить
                    </button>
                  </div>
                )}

                {promoError && (
                  <p className="mt-2 text-xs text-red-500">{promoError}</p>
                )}
              </div>

              <div className="space-y-2 border-t border-border pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-muted">Товары ({checkoutItems.length})</span>
                  <span className="text-text">{formatPrice(subtotal)}</span>
                </div>

                {autoDiscount > 0 && (
                  <div className="flex items-center justify-between text-sm text-green-500">
                    <span>Скидка {AUTO_DISCOUNT_PERCENT}%</span>
                    <span>−{formatPrice(autoDiscount)}</span>
                  </div>
                )}

                {cartPromocode && promoDiscount > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-green-500">Промокод</span>
                    <span className="text-green-500">
                      −{formatPrice(promoDiscount)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-muted">Доставка</span>
                  <span className="text-text">
                    {cartPromocode?.freeShipping ? (
                      <span className="text-green-500">Бесплатно</span>
                    ) : (
                      "Уточним при подтверждении"
                    )}
                  </span>
                </div>

                <div className="flex items-baseline justify-between border-t border-border pt-3">
                  <span className="font-bold">Итого</span>
                  <span className="font-mono text-xl font-bold">
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !consentChecked}
                className={cn(
                  "mt-5 w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition-all hover:bg-accent-hover hover:shadow-[0_0_25px_rgba(89,111,154,0.55)]",
                  "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted disabled:hover:shadow-none"
                )}
              >
                {isSubmitting ? "Отправляем..." : "Оформить заказ"}
              </button>

              {!consentChecked && (
                <p className="mt-2 text-center text-[11px] text-text-muted">
                  Для оформления нужно согласие на обработку ПД
                </p>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
