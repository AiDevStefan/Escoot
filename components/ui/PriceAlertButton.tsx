"use client";

import { Bell, BellRing } from "lucide-react";
import type { Product } from "@/types/product";
import { usePriceAlerts } from "@/store/priceAlerts";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

interface PriceAlertButtonProps {
  product: Product;
  className?: string;
}

export function PriceAlertButton({
  product,
  className,
}: PriceAlertButtonProps) {
  const alerts = usePriceAlerts((s) => s.alerts);
  const addAlert = usePriceAlerts((s) => s.addAlert);
  const removeAlert = usePriceAlerts((s) => s.removeAlert);

  const isTracked = alerts.some((a) => a.productId === product.id);

  const handleClick = () => {
    if (isTracked) {
      removeAlert(product.id);
      toast.success("Больше не следим за ценой");
      return;
    }

    addAlert({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      productImage: product.images[0] ?? "/placeholder-product.svg",
      priceAtSubscribe: product.price,
    });

    toast.success("Следим за ценой!", "Уведомим, когда цена упадёт");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isTracked}
      className={cn(
        "flex items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-xs font-bold transition-colors sm:text-sm",
        isTracked
          ? "border-accent bg-accent/15 text-accent-hover"
          : "border-border text-text-muted hover:border-accent hover:text-accent-hover",
        className
      )}
    >
      {isTracked ? (
        <BellRing className="h-4 w-4 fill-current" />
      ) : (
        <Bell className="h-4 w-4" />
      )}
      {isTracked ? "Следим за ценой" : "Следить за ценой"}
    </button>
  );
}