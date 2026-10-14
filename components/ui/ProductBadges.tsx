"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { Product } from "@/types/product";
import { discountPercent } from "@/lib/format";
import { PriceDropBadge } from "./PriceDropBadge";
import { cn } from "@/lib/utils";

interface ProductBadgesProps {
  product: Product;
  /** Размер бейджей: sm — для карточек, md — для крупных */
  size?: "sm" | "md";
  /** Анимировать появление (для карточек в списке) */
  animated?: boolean;
  className?: string;
}

const SIZES = {
  sm: {
    width: "w-[64px]",
    padding: "px-2 py-1",
    text: "text-[11px]",
    icon: "h-3.5 w-3.5",
    gap: "gap-1.5",
  },
  md: {
    width: "w-[72px]",
    padding: "px-2.5 py-1.5",
    text: "text-xs",
    icon: "h-4 w-4",
    gap: "gap-2",
  },
};

export function ProductBadges({
  product,
  size = "sm",
  animated = false,
  className,
}: ProductBadgesProps) {
  const hasDiscount = !!product.oldPrice && product.oldPrice > product.price;
  const discount = hasDiscount
    ? discountPercent(product.oldPrice!, product.price)
    : 0;

  const s = SIZES[size];

  const items: React.ReactNode[] = [];

  if (product.isNew) {
    items.push(
      <BadgeWrapper key="new" animated={animated}>
        <span
          aria-label="Новинка"
          title="Новинка"
          className={cn(
            "inline-flex items-center justify-center rounded-none bg-accent-2 text-white shadow-md",
            s.width,
            s.padding
          )}
        >
          <Sparkles className={s.icon} />
        </span>
      </BadgeWrapper>
    );
  }

  if (product.isHit) {
    items.push(
      <BadgeWrapper key="hit" animated={animated}>
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-none bg-green-500 font-bold uppercase tracking-wider text-white shadow-md",
            s.width,
            s.padding,
            s.text
          )}
        >
          ХИТ
        </span>
      </BadgeWrapper>
    );
  }

  if (hasDiscount) {
    items.push(
      <BadgeWrapper key="discount" animated={animated}>
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-none bg-red-500 font-bold uppercase tracking-wider text-white shadow-md",
            s.width,
            s.padding,
            s.text
          )}
        >
          -{discount}%
        </span>
      </BadgeWrapper>
    );
  }

  // Снижение цены — свой компонент, отдельно
  items.push(
    <PriceDropBadge key="pricedrop" productId={product.id} />
  );

  if (items.length === 0) return null;

  return (
    <div
      className={cn(
        "pointer-events-none absolute left-2 top-2 z-10 flex flex-col",
        s.gap,
        className
      )}
    >
      {items}
    </div>
  );
}

/** Обёртка с анимацией — если включена */
function BadgeWrapper({
  children,
  animated,
}: {
  children: React.ReactNode;
  animated: boolean;
}) {
  if (!animated) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20, rotate: -10 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}