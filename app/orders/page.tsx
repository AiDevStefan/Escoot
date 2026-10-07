"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  CheckSquare,
  Clock,
  Copy,
  CreditCard,
  Package,
  RotateCcw,
  Square,
  Truck,
  Wrench,
  XCircle,
} from "lucide-react";
import { useOrders, type Order, type OrderStatus } from "@/store/orders";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ReturnModal } from "@/components/forms/ReturnModal";
import { CancelModal } from "@/components/forms/CancelModal";
import { OrdersBulkBar } from "@/components/admin/OrdersBulkBar";

const STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  }
> = {
  pending: {
    label: "Ожидает оплаты",
    icon: Clock,
    color: "text-yellow-500 bg-yellow-500/10",
  },
  in_progress: {
    label: "В работе",
    icon: Wrench,
    color: "text-blue-500 bg-blue-500/10",
  },
  shipped: {
    label: "Отправлен",
    icon: Truck,
    color: "text-accent-hover bg-accent/15",
  },
  delivered: {
    label: "Доставлен",
    icon: CheckCircle2,
    color: "text-green-500 bg-green-500/10",
  },
  cancelled: {
    label: "Отменён",
    icon: XCircle,
    color: "text-red-500 bg-red-500/10",
  },
  returned: {
    label: "Возврат",
    icon: RotateCcw,
    color: "text-orange-500 bg-orange-500/10",
  },
};

export default function OrdersPage() {
  const orders = useOrders((s) => s.orders);
  const clear = useOrders((s) => s.clear);
  const remove = useOrders((s) => s.remove);
  const cancelOrders = useOrders((s) => s.cancelOrders);
  const addToCart = useCart((s) => s.add);
  const openCart = useCart((s) => s.open);

  const [returnOrder, setReturnOrder] = useState<Order | null>(null);
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const handleCopyNumber = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      toast.success("Номер скопирован");
    } catch {
      toast.error("Не удалось скопировать");
    }
  };

  const handleRepeat = (order: Order) => {
    order.items.forEach((item) => {
      addToCart(item.product, item.quantity);
    });
    toast.success("Товары добавлены в корзину");
    openCart();
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelected(next);
  };

  const toggleSelectAll = () => {
    if (selected.size === orders.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(orders.map((o) => o.id)));
    }
  };

  const selectedOrders = useMemo(
    () => orders.filter((o) => selected.has(o.id)),
    [orders, selected]
  );

  const canCancelSelected =
    selectedOrders.length > 0 &&
    selectedOrders.every(
      (o) => o.status === "pending" || o.status === "in_progress"
    );

  const handleBulkCancel = () => {
    if (selectedOrders.length === 0) return;
    if (
      confirm(
        `Отменить ${selectedOrders.length} заказов? Это действие нельзя отменить.`
      )
    ) {
      cancelOrders(selectedOrders.map((o) => o.id));
      toast.success(`Отменено заказов: ${selectedOrders.length}`);
      setSelected(new Set());
    }
  };

  const handleBulkRepeat = () => {
    if (selectedOrders.length === 0) return;
    let count = 0;
    selectedOrders.forEach((order) => {
      order.items.forEach((item) => {
        addToCart(item.product, item.quantity);
        count++;
      });
    });
    toast.success(`Добавлено товаров: ${count}`);
    openCart();
    setSelected(new Set());
  };

  const handleBulkDelete = () => {
    if (selectedOrders.length === 0) return;
    if (
      confirm(
        `Удалить ${selectedOrders.length} заказов из истории? Это действие нельзя отменить.`
      )
    ) {
      selectedOrders.forEach((o) => remove(o.id));
      toast.success(`Удалено заказов: ${selectedOrders.length}`);
      setSelected(new Set());
    }
  };

  const allSelected =
    orders.length > 0 && selected.size === orders.length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Мои заказы" }]} />

      {/* Заголовок */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
              Мои
            </span>{" "}
            заказы
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            {orders.length > 0
              ? `${orders.length} ${orders.length === 1 ? "заказ" : "заказов"}`
              : "Пока нет заказов"}
            {selected.size > 0 && (
              <>
                {" · "}Выбрано:{" "}
                <span className="font-mono font-bold text-text">
                  {selected.size}
                </span>
              </>
            )}
          </p>
        </div>
        {orders.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="text-sm text-text-muted transition-colors hover:text-red-500"
          >
            Очистить всё
          </button>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border/60 bg-surface py-20 text-center">
          <Package className="mb-4 h-12 w-12 text-text-muted/40" />
          <p className="mb-2 text-lg font-medium">Заказов нет</p>
          <p className="mb-6 text-sm text-text-muted">
            Оформите первый заказ — он появится здесь
          </p>
          <Link
            href="/catalog"
            className="rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            В каталог
          </Link>
        </div>
      ) : (
        <>
          {/* Панель «Выбрать все» */}
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-border/60 bg-surface p-3">
            <button
              type="button"
              onClick={toggleSelectAll}
              aria-label={allSelected ? "Снять все" : "Выбрать все"}
              className="flex-shrink-0 text-text-muted transition-colors hover:text-accent-hover"
            >
              {allSelected ? (
                <CheckSquare className="h-5 w-5 text-accent-hover" />
              ) : (
                <Square className="h-5 w-5" />
              )}
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
              {allSelected
                ? `Выбраны все (${orders.length})`
                : `Выбрать все (${orders.length})`}
            </span>
          </div>

          <ul className="space-y-3">
            {orders.map((order) => {
              const meta = STATUS_META[order.status];
              const Icon = meta.icon;
              const date = new Date(order.createdAt).toLocaleDateString(
                "ru-RU",
                {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }
              );
              const canPay = order.status === "pending";
              const canCancel =
                order.status === "pending" || order.status === "in_progress";
              const canReturn = order.status === "delivered";
              const canRepeat =
                order.status === "delivered" ||
                order.status === "cancelled" ||
                order.status === "returned";
              const isSelected = selected.has(order.id);

              return (
                <li
                  key={order.id}
                  className={cn(
                    "overflow-hidden rounded-xl border transition-colors",
                    isSelected
                      ? "border-accent/50 bg-accent/5"
                      : "border-border/60 bg-surface"
                  )}
                >
                  <div className="flex flex-wrap items-center gap-3 border-b border-border bg-surface-2/50 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSelect(order.id)}
                      aria-label={isSelected ? "Снять выбор" : "Выбрать"}
                      className="flex-shrink-0 text-text-muted transition-colors hover:text-accent-hover"
                    >
                      {isSelected ? (
                        <CheckSquare className="h-5 w-5 text-accent-hover" />
                      ) : (
                        <Square className="h-5 w-5" />
                      )}
                    </button>

                    <div className="flex flex-1 flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-accent-hover">
                          {order.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyNumber(order.id)}
                          aria-label="Копировать номер"
                          title="Копировать номер"
                          className="rounded p-0.5 text-text-muted transition-colors hover:text-accent-hover"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-xs text-text-muted">{date}</span>
                    </div>

                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                        meta.color
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {meta.label}
                    </span>
                  </div>

                  <ul className="divide-y divide-border">
                    {order.items.map((item) => (
                      <li
                        key={item.product.id}
                        className="flex gap-3 px-4 py-3"
                      >
                        <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-md bg-surface-2">
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="flex min-w-0 flex-1 items-center">
                          <div className="min-w-0">
                            <Link
                              href={`/product/${item.product.slug}`}
                              className="line-clamp-1 text-sm font-medium hover:text-accent-hover"
                            >
                              {item.product.name}
                            </Link>
                            <p className="mt-0.5 text-xs text-text-muted">
                              {item.quantity} ×{" "}
                              {formatPrice(item.product.price)}
                            </p>
                          </div>
                        </div>
                        <span className="self-center font-mono text-sm font-bold">
                          {formatPrice(item.product.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-2/30 px-4 py-3">
                    <p className="text-xs text-text-muted">
                      {order.customer.city}, {order.customer.address}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs text-text-muted">Итого:</span>
                        <span className="font-mono text-base font-bold">
                          {formatPrice(order.total)}
                        </span>
                      </div>

                      {canPay && (
                        <Link
                          href={`/payment/${order.id}`}
                          className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
                        >
                          <CreditCard className="h-4 w-4" />
                          Оплатить
                        </Link>
                      )}

                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelOrder(order)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm font-bold text-red-500 transition-colors hover:bg-red-500 hover:text-white"
                        >
                          <XCircle className="h-4 w-4" />
                          Отменить
                        </button>
                      )}

                      {canReturn && (
                        <button
                          type="button"
                          onClick={() => setReturnOrder(order)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-orange-500/50 bg-orange-500/10 px-3 py-2 text-sm font-bold text-orange-500 transition-colors hover:bg-orange-500 hover:text-white"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Возврат
                        </button>
                      )}

                      {canRepeat && (
                        <button
                          type="button"
                          onClick={() => handleRepeat(order)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Повторить
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <OrdersBulkBar
            count={selected.size}
            canCancel={canCancelSelected}
            onClear={() => setSelected(new Set())}
            onCancel={handleBulkCancel}
            onRepeat={handleBulkRepeat}
            onDelete={handleBulkDelete}
          />
        </>
      )}

      <ReturnModal
        order={returnOrder}
        isOpen={!!returnOrder}
        onClose={() => setReturnOrder(null)}
      />
      <CancelModal
        order={cancelOrder}
        isOpen={!!cancelOrder}
        onClose={() => setCancelOrder(null)}
      />
    </div>
  );
}
