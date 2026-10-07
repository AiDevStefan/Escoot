"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tag,
  Wrench,
  Settings,
  ArrowLeft,
  ShieldAlert,
  ShoppingCart,
  MessageSquare,
  RotateCcw,
  FolderOpen,
  History,
} from "lucide-react";
import { useAuth } from "@/store/auth";
import { useOrders } from "@/store/orders";
import { useApplications } from "@/store/applications";
import { useReturns } from "@/store/returns";
import { useReviews } from "@/store/reviews";
import { useProducts } from "@/store/products";
import { usePromocodes } from "@/store/promocodes";
import {
  ADMIN_MENU,
  canAccess,
  getUserRole,
  type UserRole,
  type AdminMenuItem,
} from "@/lib/admin";
import { cn } from "@/lib/utils";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "/admin": LayoutDashboard,
  "/admin/orders": ShoppingCart,
  "/admin/products": Package,
  "/admin/categories": FolderOpen,
  "/admin/applications": Wrench,
  "/admin/returns": RotateCcw,
  "/admin/reviews": MessageSquare,
  "/admin/promocodes": Tag,
  "/admin/history": History,
  "/admin/settings": Settings,
};

type BadgeKey =
  | "orders"
  | "applications"
  | "returns"
  | "reviews"
  | "products"
  | "promocodes";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const user = useAuth((s) => s.user);

  const orders = useOrders((s) => s.orders);
  const applications = useApplications((s) => s.applications);
  const returns = useReturns((s) => s.returns);
  const reviews = useReviews((s) => s.reviews);
  const products = useProducts((s) => s.products);
  const promocodes = usePromocodes((s) => s.promocodes);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const badges: Record<BadgeKey, number> = {
    orders: orders.filter(
      (o) => o.status === "pending" || o.status === "in_progress"
    ).length,
    applications: applications.filter((a) => a.status === "new").length,
    returns: returns.filter((r) => r.status === "pending").length,
    reviews: reviews.length,
    products: products.length,
    promocodes: promocodes.filter((p) => p.isActive).length,
  };

  if (!mounted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-text-muted">
        Загрузка...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <ShieldAlert className="mb-4 h-16 w-16 text-red-500/60" />
        <h1 className="mb-2 text-2xl font-bold">Доступ запрещён</h1>
        <p className="mb-6 text-sm text-text-muted">
          Войдите в аккаунт, чтобы получить доступ к админ-панели
        </p>
        <Link
          href="/?openAuth=1"
          className="rounded-md bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
        >
          Войти
        </Link>
      </div>
    );
  }

  const role = getUserRole(user.email);

  if (!role) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <ShieldAlert className="mb-4 h-16 w-16 text-red-500" />
        <h1 className="mb-2 text-2xl font-bold">Доступ запрещён</h1>
        <p className="mb-6 text-sm text-text-muted">
          У вашего аккаунта нет прав администратора или менеджера.
        </p>
        <Link
          href="/"
          className="rounded-md bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
        >
          На главную
        </Link>
      </div>
    );
  }

  const visibleMenu: AdminMenuItem[] = ADMIN_MENU.filter((item) =>
    canAccess(role, item.requiredRole)
  );

  const currentMenuItem = ADMIN_MENU.find((item) =>
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(item.href)
  );

  const currentAllowed = currentMenuItem
    ? canAccess(role, currentMenuItem.requiredRole)
    : true;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-64 lg:shrink-0">
          <div className="rounded-lg border border-border bg-surface p-2 lg:sticky lg:top-20">
            <div className="mb-2 flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Админ-панель
                </span>
                <RoleBadge role={role} />
              </div>
              <Link
                href="/"
                aria-label="На сайт"
                title="Вернуться на сайт"
                className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>

            <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
              {visibleMenu.map((item) => {
                const Icon = ICONS[item.href] ?? LayoutDashboard;
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                const badgeCount: number = item.badge
                  ? badges[item.badge as BadgeKey] ?? 0
                  : 0;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-accent/15 text-accent-hover"
                        : "text-text-muted hover:bg-surface-2 hover:text-text"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>

                    {badgeCount > 0 && (
                      <span
                        className={cn(
                          "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
                          isActive
                            ? "bg-accent text-white"
                            : "bg-accent/20 text-accent-hover"
                        )}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          {currentAllowed ? (
            children
          ) : (
            <div className="mx-auto flex min-h-[40vh] max-w-md flex-col items-center justify-center text-center">
              <ShieldAlert className="mb-4 h-12 w-12 text-red-500" />
              <h1 className="mb-2 text-xl font-bold">Нет доступа</h1>
              <p className="mb-6 text-sm text-text-muted">
                Раздел «{currentMenuItem?.label}» доступен только
                администратору.
              </p>
              <Link
                href="/admin"
                className="rounded-md bg-accent px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
              >
                На дашборд
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={cn(
        "rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider",
        role === "admin"
          ? "bg-accent/20 text-accent-hover"
          : "bg-yellow-500/20 text-yellow-500"
      )}
    >
      {role === "admin" ? "Админ" : "Менеджер"}
    </span>
  );
}