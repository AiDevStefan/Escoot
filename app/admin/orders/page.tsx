"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  Package,
  RotateCcw,
  Search,
  Truck,
  XCircle,
  Wrench,
} from "lucide-react";
import { useOrders, type Order, type OrderStatus } from "@/store/orders";
import { useAuth } from "@/store/auth";
import { useHistory } from "@/store/history";
import { formatPrice } from "@/lib/format";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui";
import { AdminCancelOrderModal } from "@/components/forms/AdminCancelOrderModal";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

const STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeVariant: "yellow" | "blue" | "accent" | "green" | "red" | "orange";
  }
> = {
  pending: {
    label: "Ожидает оплаты",
    icon: Clock,
    badgeVariant: "yellow",
  },
  in_progress: {
    label: "В работе",
    icon: Wrench,
    badgeVariant: "blue",
  },
  shipped: {
    label: "Отправлен",
    icon: Truck,
    badgeVariant: "accent",
  },
  delivered: {
    label: "Доставлен",
    icon: CheckCircle2,
    badgeVariant: "green",
  },
  cancelled: {
    label: "Отменён",
    icon: XCircle,
    badgeVariant: "red",
  },
  returned: {
    label: "Возврат",
    icon: RotateCcw,
    badgeVariant: "orange",
  },
};

const FILTERS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "pending", label: "Ожидают оплаты" },
  { value: "in_progress", label: "В работе" },
  { value: "shipped", label: "Отправлены" },
  { value: "delivered", label: "Доставлены" },
  { value: "cancelled", label: "Отменены" },
  { value: "returned", label: "Возвраты" },
];

export default function AdminOrdersPage() {
  const orders = useOrders((s) => s.orders);
  const updateStatus = useOrders((s) => s.updateStatus);
  const updateOrder = useOrders((s) => s.updateOrder);
  const remove = useOrders((s) => s.remove);
  const user = useAuth((s) => s.user);
  const addHistory = useHistory((s) => s.add);

  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>(
    {}
  );
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    let result = [...orders];

    if (filter !== "all") {
      result = result.filter((o) => o.status === filter);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customer.fullName.toLowerCase().includes(q) ||
          o.customer.email.toLowerCase().includes(q) ||
          o.customer.phone.toLowerCase().includes(q)
      );
    }

    return result;
  }, [orders, filter, query]);

  const counts = useMemo(() => {
    const result: Record<OrderStatus | "all", number> = {
      all: orders.length,
      pending: 0,
      in_progress: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      returned: 0,
    };
    for (const o of orders) {
      result[o.status] = (result[o.status] ?? 0) + 1;
    }
    return result;
  }, [orders]);

  const toggleExpand = (id: string) => {
    const next = new Set(expanded);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setExpanded(next);
  };

  const handleStatusChange = (orderId: string, status: OrderStatus) => {
    const order = orders.find((o) => o.id === orderId);
    const oldStatus = order ? STATUS_META[order.status].label : "—";

    updateStatus(orderId, status);

    addHistory({
      action: "status_change",
      entity: "order",
      entityId: orderId,
      entityName: order?.customer.fullName ?? orderId,
      description: `Статус заказа ${orderId}: «${oldStatus}» → «${STATUS_META[status].label}»`,
      userName: user?.email ?? "—",
    });

    toast.success(`Статус изменён: ${STATUS_META[status].label}`);
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`Скопировано: ${label}`);
    } catch {
      toast.error("Не удалось скопировать");
    }
  };

  const handleSaveTracking = (id: string) => {
    const tracking = trackingInputs[id]?.trim();
    if (!tracking) return;

    updateOrder(id, { trackingNumber: tracking });

    addHistory({
      action: "update",
      entity: "order",
      entityId: id,
      description: `Добавлен трек-номер: ${tracking}`,
      userName: user?.email ?? "—",
    });

    toast.success("Трек-номер сохранён");
    setTrackingInputs((prev) => ({ ...prev, [id]: "" }));
  };

  const handleDelete = (orderId: string, customerName: string) => {
    if (!confirm(`Удалить заказ ${orderId}?`)) return;
    remove(orderId);
    addHistory({
      action: "delete",
      entity: "order",
      entityId: orderId,
      entityName: customerName,
      description: `Удалён заказ ${orderId}`,
      userName: user?.email ?? "—",
    });
    toast.success("Заказ удалён");
  };

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Админ-панель", href: "/admin" },
          { label: "Заказы товаров" },
        ]}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Заказы товаров</h1>
          <p className="text-sm text-text-muted">Всего: {orders.length}</p>
        </div>
      </div>

      <div className="relative mb-4 lg:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по номеру, имени, email, телефону..."
          className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const isActive = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "bg-accent text-white"
                  : "border border-border bg-surface text-text-muted hover:border-accent hover:text-accent-hover"
              )}
            >
              {f.label}
              <span
                className={cn(
                  "ml-1.5",
                  isActive ? "text-white/70" : "text-text-muted/60"
                )}
              >
                {counts[f.value]}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface py-20 text-center">
          <Package className="mx-auto mb-3 h-12 w-12 text-text-muted/40" />
          <p className="mb-1 text-base font-medium">
            {orders.length === 0 ? "Заказов пока нет" : "Ничего не найдено"}
          </p>
          <p className="text-sm text-text-muted">
            {orders.length === 0
              ? "Заказы появятся здесь после оформления клиентами"
              : "Попробуйте изменить фильтры или поиск"}
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((order) => {
            const meta = STATUS_META[order.status];
            const Icon = meta.icon;
            const date = new Date(order.createdAt).toLocaleDateString("ru-RU", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });
            const isExpanded = expanded.has(order.id);

            return (
              <li
                key={order.id}
                className="overflow-hidden rounded-2xl border border-border bg-surface"
              >
                {/* Шапка */}
                <div className="flex flex-wrap items-center gap-3 p-4">
                  <button
                    type="button"
                    onClick={() => toggleExpand(order.id)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
                    aria-label={isExpanded ? "Свернуть" : "Развернуть"}
                  >
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform",
                        isExpanded && "rotate-180"
                      )}
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-accent-hover">
                        {order.id}
                      </span>
                      <Badge
                        variant={meta.badgeVariant}
                        size="sm"
                        shape="pill"
                        className="gap-1"
                      >
                        <Icon className="h-3 w-3" />
                        {meta.label}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {date} · {order.customer.fullName} ·{" "}
                      {order.items.length} товаров
                    </p>
                  </div>

                  <span className="font-mono text-sm font-bold text-text">
                    {formatPrice(order.total)}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(order.id, order.customer.fullName)
                    }
                    className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                    aria-label="Удалить"
                  >
                    <XCircle className="h-4 w-4" />
                  </button>
                </div>

                {/* Раскрытое содержимое */}
                {isExpanded && (
                  <div className="space-y-4 border-t border-border bg-surface-2/30 p-4">
                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                        Товары ({order.items.length})
                      </h3>
                      <ul className="space-y-1.5">
                        {order.items.map((item) => (
                          <li
                            key={item.product.id}
                            className="flex items-center gap-3 rounded-lg border border-border bg-surface p-2"
                          >
                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-surface-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={
                                  item.product.images[0] ??
                                  "/placeholder-product.svg"
                                }
                                alt={item.product.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/product/${item.product.slug}`}
                                target="_blank"
                                className="truncate text-xs font-medium text-text hover:text-accent-hover"
                              >
                                {item.product.name}
                              </Link>
                              <p className="text-[10px] text-text-muted">
                                {item.quantity} ×{" "}
                                {formatPrice(item.product.price)}
                              </p>
                            </div>
                            <span className="font-mono text-xs font-bold">
                              {formatPrice(
                                item.product.price * item.quantity
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                        Финансы
                      </h3>
                      <div className="space-y-1.5 rounded-lg border border-border bg-surface p-3 text-xs">
                        <div className="flex justify-between">
                          <span className="text-text-muted">Товары:</span>
                          <span className="font-mono">
                            {formatPrice(order.subtotal)}
                          </span>
                        </div>
                        {order.promocode && (
                          <div className="flex justify-between text-green-500">
                            <span>Промокод «{order.promocode.code}»:</span>
                            <span className="font-mono">
                              −{formatPrice(order.promocode.discount)}
                              {order.promocode.freeShipping && " + доставка"}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-border pt-1.5 font-bold">
                          <span>Итого:</span>
                          <span className="font-mono text-accent-hover">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                        Клиент и доставка
                      </h3>
                      <div className="grid gap-2 rounded-lg border border-border bg-surface p-3 text-xs sm:grid-cols-2">
                        <div>
                          <span className="text-text-muted">ФИО: </span>
                          <span className="font-medium">
                            {order.customer.fullName}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-text-muted">Телефон: </span>
                          <a
                            href={`tel:${order.customer.phone}`}
                            className="font-medium text-accent-hover hover:underline"
                          >
                            {order.customer.phone}
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(order.customer.phone, "телефон")
                            }
                            className="text-text-muted hover:text-accent-hover"
                            aria-label="Копировать телефон"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                        <div>
                          <span className="text-text-muted">Email: </span>
                          <a
                            href={`mailto:${order.customer.email}`}
                            className="font-medium text-accent-hover hover:underline"
                          >
                            {order.customer.email}
                          </a>
                        </div>
                        <div className="flex items-center gap-1.5 sm:col-span-2">
                          <span className="text-text-muted">Адрес: </span>
                          <span className="font-medium">
                            {order.customer.city}, {order.customer.address}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                `${order.customer.city}, ${order.customer.address}`,
                                "адрес"
                              )
                            }
                            className="text-text-muted hover:text-accent-hover"
                            aria-label="Копировать адрес"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                        {order.customer.comment && (
                          <div className="sm:col-span-2">
                            <span className="text-text-muted">
                              Комментарий:{" "}
                            </span>
                            <span className="font-medium">
                              {order.customer.comment}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Причина отмены — показываем если отменён */}
                    {order.status === "cancelled" && order.adminComment && (
                      <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
                        <p className="mb-1 text-[10px] uppercase tracking-wider text-red-500">
                          Причина отмены
                        </p>
                        <p className="whitespace-pre-wrap text-xs text-red-500/90">
                          {order.adminComment.replace(/^\[Отмена\]\s*/, "")}
                        </p>
                      </div>
                    )}

                    {(order.paidAt ||
                      order.shippedAt ||
                      order.deliveredAt) && (
                      <div>
                        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                          История
                        </h3>
                        <div className="space-y-1 rounded-lg border border-border bg-surface p-3 text-xs">
                          {order.paidAt && (
                            <p>
                              <span className="text-text-muted">
                                Оплачен:{" "}
                              </span>
                              {new Date(order.paidAt).toLocaleString("ru-RU")}
                            </p>
                          )}
                          {order.shippedAt && (
                            <p>
                              <span className="text-text-muted">
                                Отправлен:{" "}
                              </span>
                              {new Date(order.shippedAt).toLocaleString(
                                "ru-RU"
                              )}
                            </p>
                          )}
                          {order.deliveredAt && (
                            <p>
                              <span className="text-text-muted">
                                Доставлен:{" "}
                              </span>
                              {new Date(order.deliveredAt).toLocaleString(
                                "ru-RU"
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                        Трек-номер доставки
                      </h3>
                      {order.trackingNumber ? (
                        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface p-3 text-xs">
                          <span className="font-mono font-bold">
                            {order.trackingNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(order.trackingNumber!, "трек-номер")
                            }
                            className="text-text-muted hover:text-accent-hover"
                            aria-label="Копировать"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateOrder(order.id, {
                                trackingNumber: undefined,
                              })
                            }
                            className="ml-auto text-text-muted hover:text-red-500"
                          >
                            Удалить
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={trackingInputs[order.id] ?? ""}
                            onChange={(e) =>
                              setTrackingInputs((prev) => ({
                                ...prev,
                                [order.id]: e.target.value,
                              }))
                            }
                            placeholder="Например: RU123456789"
                            className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-xs text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveTracking(order.id)}
                            className="rounded-lg bg-accent px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-accent-hover"
                          >
                            Сохранить
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                        Комментарий админа
                      </h3>
                      <textarea
                        value={order.adminComment ?? ""}
                        onChange={(e) =>
                          updateOrder(order.id, {
                            adminComment: e.target.value,
                          })
                        }
                        placeholder="Заметки по заказу..."
                        rows={2}
                        className="w-full resize-none rounded-lg border border-border bg-surface px-3 py-2 text-xs text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none"
                      />
                    </div>

                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                        Изменить статус
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {order.status === "pending" && (
                          <>
                            <StatusBtn
                              onClick={() =>
                                handleStatusChange(order.id, "in_progress")
                              }
                              color="blue"
                              icon={<Wrench className="h-3.5 w-3.5" />}
                            >
                              В работу
                            </StatusBtn>
                            <StatusBtn
                              onClick={() => setCancelOrder(order)}
                              color="red"
                              icon={<XCircle className="h-3.5 w-3.5" />}
                            >
                              Отменить
                            </StatusBtn>
                          </>
                        )}

                        {order.status === "in_progress" && (
                          <>
                            <StatusBtn
                              onClick={() =>
                                handleStatusChange(order.id, "shipped")
                              }
                              color="accent"
                              icon={<Truck className="h-3.5 w-3.5" />}
                            >
                              Отправлен
                            </StatusBtn>
                            <StatusBtn
                              onClick={() => setCancelOrder(order)}
                              color="red"
                              icon={<XCircle className="h-3.5 w-3.5" />}
                            >
                              Отменить
                            </StatusBtn>
                          </>
                        )}

                        {order.status === "shipped" && (
                          <>
                            <StatusBtn
                              onClick={() =>
                                handleStatusChange(order.id, "delivered")
                              }
                              color="green"
                              icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                            >
                              Доставлен
                            </StatusBtn>
                            <StatusBtn
                              onClick={() =>
                                handleStatusChange(order.id, "returned")
                              }
                              color="orange"
                              icon={<RotateCcw className="h-3.5 w-3.5" />}
                            >
                              Возврат
                            </StatusBtn>
                          </>
                        )}

                        {order.status === "delivered" && (
                          <StatusBtn
                            onClick={() =>
                              handleStatusChange(order.id, "returned")
                            }
                            color="orange"
                            icon={<RotateCcw className="h-3.5 w-3.5" />}
                          >
                            Оформить возврат
                          </StatusBtn>
                        )}

                        {(order.status === "cancelled" ||
                          order.status === "returned") && (
                          <span className="text-xs text-text-muted">
                            Заказ закрыт
                          </span>
                        )}

                        <Link
                          href={`/payment/${order.id}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          Страница оплаты
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Модалка отмены */}
      <AdminCancelOrderModal
        order={cancelOrder}
        isOpen={!!cancelOrder}
        onClose={() => setCancelOrder(null)}
      />
    </div>
  );
}

function StatusBtn({
  onClick,
  color,
  icon,
  children,
}: {
  onClick: () => void;
  color: "blue" | "green" | "red" | "orange" | "accent";
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const colors = {
    blue: "bg-blue-500 hover:bg-blue-600",
    green: "bg-green-500 hover:bg-green-600",
    red: "bg-red-500 hover:bg-red-600",
    orange: "bg-orange-500 hover:bg-orange-600",
    accent: "bg-accent hover:bg-accent-hover",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white transition-colors",
        colors[color]
      )}
    >
      {icon}
      {children}
    </button>
  );
}