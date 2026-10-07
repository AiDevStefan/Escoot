"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BellRing,
  PackageCheck,
  TrendingDown,
  Trash2,
  X,
} from "lucide-react";
import { usePriceAlerts } from "@/store/priceAlerts";
import { useStockAlerts } from "@/store/stockAlerts";
import { useProducts } from "@/store/products";
import { formatPrice } from "@/lib/format";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

type Tab = "price" | "stock";

export function PriceAlertsMenu() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("price");

  const priceAlerts = usePriceAlerts((s) => s.alerts);
  const removePriceAlert = usePriceAlerts((s) => s.removeAlert);
  const clearPrice = usePriceAlerts((s) => s.clear);

  const stockAlerts = useStockAlerts((s) => s.alerts);
  const removeStockAlert = useStockAlerts((s) => s.removeAlert);
  const clearStock = useStockAlerts((s) => s.clear);

  const products = useProducts((s) => s.products);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // ============================================
  // Счётчики
  // ============================================

  // Цены — считаем упавшие
  const drops = priceAlerts
    .map((alert) => {
      const current = products.find((p) => p.id === alert.productId);
      if (!current) return null;
      if (current.price >= alert.priceAtSubscribe) return null;
      return { alert, current };
    })
    .filter((d): d is NonNullable<typeof d> => d !== null);

  const dropCount = drops.length;

  // Stock — считаем ТОЛЬКО те, где товар УЖЕ появился
  const inStockAlerts = stockAlerts.filter((alert) => {
    const current = products.find((p) => p.id === alert.productId);
    return current?.inStock === true;
  });

  const inStockCount = inStockAlerts.length;

  // Общий счётчик = упавшие цены + появившиеся товары
  const totalCount = dropCount + inStockCount;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Уведомления"
        className={cn(
          "relative rounded-lg p-2 transition-colors",
          open
            ? "bg-accent/15 text-accent-hover"
            : "text-text-muted hover:bg-surface-2 hover:text-text"
        )}
      >
        {totalCount > 0 ? (
          <BellRing className="h-5 w-5 fill-current" />
        ) : (
          <Bell className="h-5 w-5" />
        )}

        {totalCount > 0 && (
          <span
            className={cn(
              "absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white",
              "bg-red-500"
            )}
          >
            {totalCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 flex max-h-[70vh] w-80 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
          >
            {/* Заголовок */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-sm font-bold">Уведомления</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть"
                className="rounded-md p-1 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Табы */}
            <div className="grid grid-cols-2 gap-1 border-b border-border bg-surface-2/50 p-1.5">
              <TabButton
                active={tab === "price"}
                onClick={() => setTab("price")}
                count={priceAlerts.length}
                badge={dropCount > 0 ? String(dropCount) : undefined}
                badgeRed
              >
                Цены
              </TabButton>
              <TabButton
                active={tab === "stock"}
                onClick={() => setTab("stock")}
                count={stockAlerts.length}
                badge={inStockCount > 0 ? String(inStockCount) : undefined}
                badgeRed
              >
                Поступления
              </TabButton>
            </div>

            {/* Контент */}
            <div className="flex-1 overflow-y-auto">
              {tab === "price" && (
                <>
                  {priceAlerts.length === 0 ? (
                    <EmptyState
                      icon={<Bell className="h-8 w-8" />}
                      title="Нет отслеживаний цен"
                      subtitle="Следите за ценой на странице товара"
                    />
                  ) : (
                    <ul className="divide-y divide-border">
                      {priceAlerts.map((alert) => {
                        const current = products.find(
                          (p) => p.id === alert.productId
                        );
                        const hasDrop =
                          current && current.price < alert.priceAtSubscribe;
                        const dropAmount = hasDrop
                          ? alert.priceAtSubscribe - current.price
                          : 0;

                        return (
                          <li
                            key={alert.productId}
                            className={cn(
                              "flex gap-3 p-3",
                              hasDrop && "bg-green-500/5"
                            )}
                          >
                            <Link
                              href={`/product/${alert.productSlug}`}
                              onClick={() => setOpen(false)}
                              className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-surface-2"
                            >
                              <Image
                                src={alert.productImage}
                                alt={alert.productName}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </Link>

                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/product/${alert.productSlug}`}
                                onClick={() => setOpen(false)}
                                className="line-clamp-2 text-xs font-medium hover:text-accent-hover"
                              >
                                {alert.productName}
                              </Link>

                              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                {current && (
                                  <span className="font-mono text-xs font-bold">
                                    {formatPrice(current.price)}
                                  </span>
                                )}
                                {hasDrop && (
                                  <span className="flex items-center gap-1 rounded-full bg-green-500/15 px-1.5 py-0.5 text-[10px] font-bold text-green-500">
                                    <TrendingDown className="h-3 w-3" />−
                                    {formatPrice(dropAmount)}
                                  </span>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                removePriceAlert(alert.productId);
                                toast.success("Удалено");
                              }}
                              aria-label="Удалить"
                              className="self-start rounded-md p-1 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              )}

              {tab === "stock" && (
                <>
                  {stockAlerts.length === 0 ? (
                    <EmptyState
                      icon={<PackageCheck className="h-8 w-8" />}
                      title="Нет подписок на поступление"
                      subtitle="Сообщим, когда товар появится"
                    />
                  ) : (
                    <ul className="divide-y divide-border">
                      {stockAlerts.map((alert) => {
                        const current = products.find(
                          (p) => p.id === alert.productId
                        );
                        const isBackInStock = current?.inStock === true;

                        return (
                          <li
                            key={alert.id}
                            className={cn(
                              "flex gap-3 p-3",
                              isBackInStock && "bg-green-500/5"
                            )}
                          >
                            <Link
                              href={`/product/${alert.productSlug}`}
                              onClick={() => setOpen(false)}
                              className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-surface-2"
                            >
                              <Image
                                src={alert.productImage}
                                alt={alert.productName}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </Link>

                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/product/${alert.productSlug}`}
                                onClick={() => setOpen(false)}
                                className="line-clamp-2 text-xs font-medium hover:text-accent-hover"
                              >
                                {alert.productName}
                              </Link>

                              <p className="mt-1 text-[10px] text-text-muted">
                                {alert.email}
                              </p>

                              {isBackInStock ? (
                                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-green-500/15 px-1.5 py-0.5 text-[10px] font-bold text-green-500">
                                  <PackageCheck className="h-3 w-3" />
                                  Появился в наличии!
                                </span>
                              ) : (
                                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-text-muted">
                                  <Bell className="h-3 w-3" />
                                  Ждём поступления
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                removeStockAlert(alert.id);
                                toast.success("Удалено");
                              }}
                              aria-label="Удалить"
                              className="self-start rounded-md p-1 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              )}
            </div>

            {/* Очистить */}
            {((tab === "price" && priceAlerts.length > 0) ||
              (tab === "stock" && stockAlerts.length > 0)) && (
              <div className="border-t border-border p-2">
                <button
                  type="button"
                  onClick={() => {
                    const label =
                      tab === "price" ? "отслеживания цен" : "подписки";
                    if (confirm(`Очистить все ${label}?`)) {
                      if (tab === "price") clearPrice();
                      else clearStock();
                      toast.success("Очищено");
                    }
                  }}
                  className="w-full rounded-md py-2 text-xs text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                >
                  Очистить всё
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  count,
  badge,
  badgeRed,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  badge?: string;
  badgeRed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors",
        active
          ? "bg-accent text-white"
          : "text-text-muted hover:bg-surface-2 hover:text-text"
      )}
    >
      <span>{children}</span>
      {badge && (
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
            badgeRed
              ? "bg-red-500 text-white"
              : active
              ? "bg-white/20"
              : "bg-surface-2"
          )}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <span className="mb-2 text-text-muted/40">{icon}</span>
      <p className="text-sm text-text-muted">{title}</p>
      <p className="mt-1 text-xs text-text-muted/70">{subtitle}</p>
    </div>
  );
}