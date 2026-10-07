"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  MessageSquare,
  Package,
  RotateCcw,
  ShoppingCart,
  Tag,
  TrendingUp,
  Wrench,
  XCircle,
} from "lucide-react";
import { useProducts } from "@/store/products";
import { useOrders } from "@/store/orders";
import { useApplications } from "@/store/applications";
import { usePromocodes } from "@/store/promocodes";
import { useReturns } from "@/store/returns";
import { useReviews } from "@/store/reviews";
import { useVisits, selectTodayVisits, selectWeekVisits } from "@/store/visits";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function AdminDashboardPage() {
  const products = useProducts((s) => s.products);
  const orders = useOrders((s) => s.orders);
  const applications = useApplications((s) => s.applications);
  const promocodes = usePromocodes((s) => s.promocodes);
  const returns = useReturns((s) => s.returns);
  const reviews = useReviews((s) => s.reviews);
  const visits = useVisits((s) => s);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const inProgressOrders = orders.filter(
    (o) => o.status === "in_progress"
  ).length;
  const shippedOrders = orders.filter((o) => o.status === "shipped").length;
  const deliveredOrders = orders.filter(
    (o) => o.status === "delivered"
  ).length;
  const cancelledOrders = orders.filter(
    (o) => o.status === "cancelled"
  ).length;
  const returnedOrders = orders.filter(
    (o) => o.status === "returned"
  ).length;

  const newApplications = applications.filter(
    (a) => a.status === "new"
  ).length;
  const activePromocodes = promocodes.filter((p) => p.isActive).length;
  const pendingReturns = returns.filter((r) => r.status === "pending").length;

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  const todayVisits = selectTodayVisits(visits);
  const weekVisits = selectWeekVisits(visits);

  const topProducts = (() => {
    const counts: Record<
      string,
      { name: string; count: number; revenue: number }
    > = {};
    for (const order of orders) {
      for (const item of order.items) {
        const id = item.product.id;
        if (!counts[id]) {
          counts[id] = {
            name: item.product.name,
            count: 0,
            revenue: 0,
          };
        }
        counts[id].count += item.quantity;
        counts[id].revenue += item.product.price * item.quantity;
      }
    }
    return Object.entries(counts)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  })();

  if (!mounted) {
    return (
      <div>
        <Skeleton className="mb-6 h-8 w-40" />
        <Skeleton className="mb-6 h-24 w-full rounded-lg" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-36 rounded-lg" />
          <Skeleton className="h-36 rounded-lg" />
          <Skeleton className="h-36 rounded-lg" />
          <Skeleton className="h-36 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Дашборд</h1>

      {newApplications > 0 && (
        <Link
          href="/admin/applications"
          className="flex items-center gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4 transition-colors hover:bg-yellow-500/20"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-yellow-500" />
          <p className="flex-1 text-sm text-yellow-500">
            <strong>{newApplications}</strong>{" "}
            {newApplications === 1 ? "новая заявка" : "новых заявок"} на ремонт
          </p>
          <ArrowRight className="h-4 w-4 text-yellow-500" />
        </Link>
      )}

      {pendingReturns > 0 && (
        <Link
          href="/admin/returns"
          className="flex items-center gap-3 rounded-lg border border-orange-500/30 bg-orange-500/10 p-4 transition-colors hover:bg-orange-500/20"
        >
          <RotateCcw className="h-5 w-5 shrink-0 text-orange-500" />
          <p className="flex-1 text-sm text-orange-500">
            <strong>{pendingReturns}</strong>{" "}
            {pendingReturns === 1 ? "новый возврат" : "новых возвратов"}
          </p>
          <ArrowRight className="h-4 w-4 text-orange-500" />
        </Link>
      )}

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-5 lg:col-span-2">
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-text-muted">
            Общая выручка
          </p>
          <p className="font-mono text-3xl font-bold text-text">
            {formatPrice(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Заказов: {orders.length}
            {deliveredOrders > 0 && ` · Доставлено: ${deliveredOrders}`}
            {cancelledOrders > 0 && ` · Отменено: ${cancelledOrders}`}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="mb-1 flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5 text-accent-hover" />
            <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
              Посещения
            </p>
          </div>
          <p className="font-mono text-3xl font-bold text-text">
            {visits.total}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Сегодня: <span className="text-text">{todayVisits}</span> · За
            неделю: <span className="text-text">{weekVisits}</span>
          </p>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold">Заказы по статусам</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatusCard
            label="Ожидают оплаты"
            value={pendingOrders}
            icon={Clock}
            color="yellow"
            href="/admin/orders"
          />
          <StatusCard
            label="В работе"
            value={inProgressOrders}
            icon={Wrench}
            color="blue"
            href="/admin/orders"
          />
          <StatusCard
            label="Отправлены"
            value={shippedOrders}
            icon={TrendingUp}
            color="accent"
            href="/admin/orders"
          />
          <StatusCard
            label="Доставлены"
            value={deliveredOrders}
            icon={CheckCircle2}
            color="green"
            href="/admin/orders"
          />
          <StatusCard
            label="Отменённые"
            value={cancelledOrders}
            icon={XCircle}
            color="red"
            href="/admin/orders"
          />
          <StatusCard
            label="Возвраты"
            value={returnedOrders}
            icon={RotateCcw}
            color="orange"
            href="/admin/orders"
          />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold">Общая статистика</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Товары"
            value={products.length}
            icon={Package}
            color="accent"
            href="/admin/products"
          />
          <MetricCard
            label="Заявки на ремонт"
            value={applications.length}
            icon={Wrench}
            color="yellow"
            href="/admin/applications"
            badge={
              newApplications > 0 ? `${newApplications} новых` : undefined
            }
          />
          <MetricCard
            label="Возвраты"
            value={returns.length}
            icon={RotateCcw}
            color="orange"
            href="/admin/returns"
            badge={
              pendingReturns > 0 ? `${pendingReturns} новых` : undefined
            }
          />
          <MetricCard
            label="Отзывы"
            value={reviews.length}
            icon={MessageSquare}
            color="accent-2"
            href="/admin/reviews"
            badge={
              avgRating > 0 ? `★ ${avgRating.toFixed(1)}` : undefined
            }
          />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold">Промокоды</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Всего"
            value={promocodes.length}
            icon={Tag}
            color="accent-2"
            href="/admin/promocodes"
          />
          <MetricCard
            label="Активные"
            value={activePromocodes}
            icon={CheckCircle2}
            color="green"
            href="/admin/promocodes"
          />
          <MetricCard
            label="Использований"
            value={promocodes.reduce((sum, p) => sum + p.usageCount, 0)}
            icon={TrendingUp}
            color="accent"
            href="/admin/promocodes"
          />
        </div>
      </div>

      {topProducts.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-bold">Топ товаров по продажам</h2>
          <div className="rounded-lg border border-border bg-surface p-4">
            <ul className="space-y-2">
              {topProducts.map((product, i) => (
                <li
                  key={product.id}
                  className="flex items-center gap-3 border-b border-border pb-2 last:border-0 last:pb-0"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent/15 font-mono text-xs font-bold text-accent-hover">
                    {i + 1}
                  </span>
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="flex-1 truncate text-sm font-medium text-text hover:text-accent-hover"
                  >
                    {product.name}
                  </Link>
                  <span className="text-xs text-text-muted">
                    {product.count} шт
                  </span>
                  <span className="w-24 text-right font-mono text-xs font-bold text-text">
                    {formatPrice(product.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-border bg-surface p-5">
        <h2 className="mb-3 text-base font-bold">Быстрые действия</h2>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products/new">
            <Button>+ Добавить товар</Button>
          </Link>
          <Link href="/admin/orders">
            <Button variant="outline" leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}>
              Заказы
            </Button>
          </Link>
          <Link href="/admin/promocodes">
            <Button variant="outline">Создать промокод</Button>
          </Link>
          <Link href="/admin/applications">
            <Button variant="outline">Заявки на ремонт</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

const COLOR_MAP = {
  accent: "text-accent-hover bg-accent/15",
  "accent-2": "text-accent-2 bg-accent-2/15",
  green: "text-green-500 bg-green-500/15",
  yellow: "text-yellow-500 bg-yellow-500/15",
  blue: "text-blue-500 bg-blue-500/15",
  red: "text-red-500 bg-red-500/15",
  orange: "text-orange-500 bg-orange-500/15",
};

function MetricCard({
  label,
  value,
  icon: Icon,
  color,
  href,
  badge,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: keyof typeof COLOR_MAP;
  href: string;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/40"
    >
      <div
        className={cn(
          "mb-3 flex h-10 w-10 items-center justify-center rounded-md",
          COLOR_MAP[color]
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <p className="font-mono text-2xl font-bold text-text">{value}</p>
      <p className="mt-0.5 text-xs text-text-muted">{label}</p>
      {badge && (
        <p className="mt-2 inline-flex items-center gap-1 self-start rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent-hover">
          {badge}
        </p>
      )}
      <span className="mt-3 inline-flex items-center gap-1 text-xs text-text-muted transition-colors group-hover:text-accent-hover">
        Перейти
        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

function StatusCard({
  label,
  value,
  icon: Icon,
  color,
  href,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: keyof typeof COLOR_MAP;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/40"
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-md",
          COLOR_MAP[color]
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="font-mono text-xl font-bold text-text">{value}</p>
        <p className="text-[11px] text-text-muted">{label}</p>
      </div>
    </Link>
  );
}