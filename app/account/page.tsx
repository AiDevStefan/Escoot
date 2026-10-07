"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  LogOut,
  Mail,
  Package,
  Pencil,
  RotateCcw,
  Shield,
  Trash2,
  Truck,
  User as UserIcon,
  Wrench,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/store/auth";
import { useOrders, type Order, type OrderStatus } from "@/store/orders";
import { useApplications } from "@/store/applications";
import { useCart } from "@/store/cart";
import { getUserRole } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import { toast } from "@/store/toasts";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Skeleton } from "@/components/ui/Skeleton";
import { ReturnModal } from "@/components/forms/ReturnModal";
import { CancelModal } from "@/components/forms/CancelModal";
import { DeleteAccountModal } from "@/components/forms/DeleteAccountModal";
import { ProfileSettingsModal } from "@/components/forms/ProfileSettingsModal";
import { cn } from "@/lib/utils";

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

export default function AccountPage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const orders = useOrders((s) => s.orders);
  const applications = useApplications((s) => s.applications);
  const addToCart = useCart((s) => s.add);
  const openCart = useCart((s) => s.open);

  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [returnOrder, setReturnOrder] = useState<Order | null>(null);
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [profileSettingsOpen, setProfileSettingsOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.replace("/");
    }
  }, [mounted, user, router]);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`Скопировано: ${label}`);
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

  const toggleExpand = (id: string) => {
    const next = new Set(expanded);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setExpanded(next);
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="mb-4 h-3 w-40" />
        <div className="mb-6 rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center gap-4">
            <Skeleton className="h-14 w-14 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3 w-56" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        </div>
        <Skeleton className="mb-3 h-5 w-40" />
        <Skeleton className="h-16 w-full rounded-md" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-text-muted">
        Перенаправление...
      </div>
    );
  }

  const role = getUserRole(user.email);
  const isAdmin = role === "admin";
  const isStaff = role !== null;

  const createdDate = new Date(user.createdAt).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Личный кабинет" }]} />

      {/* Профиль */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 rounded-lg border border-border bg-surface p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-hover">
            <UserIcon className="h-7 w-7" />
          </div>
          <div>
            <div className="mb-0.5 flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold">{user.name}</h1>

              {isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-hover">
                  <Shield className="h-3 w-3" />
                  Админ
                </span>
              )}

              {role === "manager" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-yellow-500">
                  <Shield className="h-3 w-3" />
                  Менеджер
                </span>
              )}
            </div>
            <p className="flex items-center gap-1.5 text-sm text-text-muted">
              <Mail className="h-3.5 w-3.5" />
              {user.email}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
              <Calendar className="h-3 w-3" />
              С нами с {createdDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {isStaff && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
            >
              <Shield className="h-4 w-4" />
              В админ-панель
            </Link>
          )}

          <button
            type="button"
            onClick={() => setProfileSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
          >
            <Pencil className="h-4 w-4" />
            Редактировать профиль
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-sm text-text-muted transition-colors hover:border-red-500 hover:text-red-500"
          >
            <LogOut className="h-4 w-4" />
            Выйти
          </button>
        </div>
      </div>

      {/* Заказы */}
      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Package className="h-5 w-5 text-accent-hover" />
            Мои заказы
          </h2>
          {orders.length > 0 && (
            <Link
              href="/orders"
              className="text-sm text-accent-hover transition-colors hover:text-accent"
            >
              Все заказы →
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface p-6 text-center text-sm text-text-muted">
            Заказов пока нет
          </div>
        ) : (
          <ul className="space-y-2">
            {orders.slice(0, 5).map((order) => {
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
              const isExpanded = expanded.has(order.id);

              return (
                <li
                  key={order.id}
                  className="overflow-hidden rounded-lg border border-border bg-surface"
                >
                  <div className="flex flex-wrap items-center gap-3 p-4">
                    <button
                      type="button"
                      onClick={() => toggleExpand(order.id)}
                      aria-label={isExpanded ? "Свернуть" : "Развернуть"}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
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
                        <button
                          type="button"
                          onClick={() => handleCopy(order.id, "номер")}
                          className="rounded p-0.5 text-text-muted transition-colors hover:text-accent-hover"
                          aria-label="Копировать номер"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                            meta.color
                          )}
                        >
                          <Icon className="h-3 w-3" />
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {date} · {order.items.length} товаров
                      </p>
                    </div>

                    <span className="font-mono text-sm font-bold text-text">
                      {formatPrice(order.total)}
                    </span>
                  </div>

                  {isExpanded && (
                    <div className="space-y-4 border-t border-border bg-surface-2/30 p-4">
                      <div>
                        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                          Товары
                        </h3>
                        <ul className="space-y-1.5">
                          {order.items.map((item) => (
                            <li
                              key={item.product.id}
                              className="flex items-center gap-3 rounded-md border border-border bg-surface p-2"
                            >
                              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-surface-2">
                                <Image
                                  src={
                                    item.product.images[0] ??
                                    "/placeholder-product.svg"
                                  }
                                  alt={item.product.name}
                                  fill
                                  unoptimized
                                  className="object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <Link
                                  href={`/product/${item.product.slug}`}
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
                        <div className="space-y-1.5 rounded-md border border-border bg-surface p-3 text-xs">
                          <div className="flex justify-between">
                            <span className="text-text-muted">Товары:</span>
                            <span className="font-mono">
                              {formatPrice(order.subtotal)}
                            </span>
                          </div>
                          {order.promocode && (
                            <div className="flex justify-between text-green-500">
                              <span>
                                Промокод «{order.promocode.code}»:
                              </span>
                              <span className="font-mono">
                                −{formatPrice(order.promocode.discount)}
                                {order.promocode.freeShipping &&
                                  " + доставка"}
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
                          Доставка
                        </h3>
                        <div className="grid gap-1.5 rounded-md border border-border bg-surface p-3 text-xs sm:grid-cols-2">
                          <div>
                            <span className="text-text-muted">Получатель: </span>
                            <span className="font-medium">
                              {order.customer.fullName}
                            </span>
                          </div>
                          <div>
                            <span className="text-text-muted">Телефон: </span>
                            <span className="font-medium">
                              {order.customer.phone}
                            </span>
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-text-muted">Адрес: </span>
                            <span className="font-medium">
                              {order.customer.city}, {order.customer.address}
                            </span>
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

                      {order.trackingNumber && (
                        <div>
                          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                            Трек-номер
                          </h3>
                          <div className="flex items-center gap-2 rounded-md border border-border bg-surface p-3">
                            <span className="font-mono text-xs font-bold">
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
                          </div>
                        </div>
                      )}

                      {(order.paidAt ||
                        order.shippedAt ||
                        order.deliveredAt) && (
                        <div>
                          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                            История
                          </h3>
                          <div className="space-y-1 rounded-md border border-border bg-surface p-3 text-xs">
                            {order.paidAt && (
                              <p>
                                <span className="text-text-muted">
                                  Оплачен:{" "}
                                </span>
                                {new Date(order.paidAt).toLocaleString(
                                  "ru-RU"
                                )}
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

                      <div className="flex flex-wrap gap-2">
                        {canPay && (
                          <Link
                            href={`/payment/${order.id}`}
                            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-accent-hover"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            Оплатить
                          </Link>
                        )}

                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => setCancelOrder(order)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-500 transition-colors hover:bg-red-500 hover:text-white"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Отменить
                          </button>
                        )}

                        {canReturn && (
                          <button
                            type="button"
                            onClick={() => setReturnOrder(order)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-orange-500/50 bg-orange-500/10 px-3 py-2 text-xs font-bold text-orange-500 transition-colors hover:bg-orange-500 hover:text-white"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Возврат
                          </button>
                        )}

                        {canRepeat && (
                          <button
                            type="button"
                            onClick={() => handleRepeat(order)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Повторить
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Заявки */}
      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Wrench className="h-5 w-5 text-accent-hover" />
            Мои заявки на ремонт
          </h2>
        </div>

        {applications.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface p-6 text-center text-sm text-text-muted">
            Заявок пока нет
          </div>
        ) : (
          <ul className="space-y-2">
            {applications.slice(0, 3).map((app) => (
              <li
                key={app.id}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="font-mono text-sm font-bold text-accent-hover">
                    {app.id}
                  </p>
                  <span className="text-xs text-text-muted">
                    {new Date(app.createdAt).toLocaleDateString("ru-RU")}
                  </span>
                </div>
                <p className="text-sm text-text">{app.scooterModel}</p>
                <p className="mt-1 line-clamp-2 text-xs text-text-muted">
                  {app.problem}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Удаление аккаунта */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          className="inline-flex items-center gap-2 rounded-md border border-red-500/30 bg-red-500/5 px-4 py-2.5 text-sm font-medium text-red-500 transition-colors hover:border-red-500 hover:bg-red-500 hover:text-white"
        >
          <Trash2 className="h-4 w-4" />
          Удалить аккаунт
        </button>
      </div>

      {/* Модалки */}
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
      <DeleteAccountModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
      />
      <ProfileSettingsModal
        isOpen={profileSettingsOpen}
        onClose={() => setProfileSettingsOpen(false)}
      />
    </div>
  );
}