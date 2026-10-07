"use client";

import { motion } from "framer-motion";
import type { Category, CategorySlug } from "@/types/product";
import { cn } from "@/lib/utils";

export type CategoryFilter = CategorySlug | "all";

interface CategoryTabsProps {
  categories: Category[];
  active: CategoryFilter;
  onChange: (value: CategoryFilter) => void;
  counts: Record<CategoryFilter, number>;
}

export function CategoryTabs({
  categories,
  active,
  onChange,
  counts,
}: CategoryTabsProps) {
  const tabs: { slug: CategoryFilter; name: string; count: number }[] = [
    { slug: "all", name: "Все", count: counts.all ?? 0 },
    ...categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      count: counts[c.slug] ?? 0,
    })),
  ];

  return (
    <div className="relative mb-8">
      {/* Fade-градиенты по краям — показывают, что можно скроллить */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-bg to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-bg to-transparent" />

      {/* Горизонтальный скролл с snap. Класс hide-scrollbar — глобальный */}
      <div className="hide-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth pb-1">
        {tabs.map((tab) => {
          const isActive = active === tab.slug;
          const isEmpty = tab.count === 0 && tab.slug !== "all";
          const isDisabled = isEmpty && !isActive;

          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => {
                if (isDisabled) return;
                onChange(tab.slug);
              }}
              disabled={isDisabled}
              aria-disabled={isDisabled}
              title={
                isDisabled
                  ? "В этой категории пока нет товаров"
                  : undefined
              }
              className={cn(
                "relative shrink-0 snap-start rounded-full px-4 py-2 text-sm font-medium transition-colors",
                isDisabled
                  ? "cursor-not-allowed text-text-muted/40"
                  : isActive
                  ? "text-white"
                  : "text-text-muted hover:text-text"
              )}
            >
              {/* Перетекающая подложка — только для активной и НЕ пустой */}
              {isActive && !isDisabled && (
                <motion.span
                  layoutId="category-tab-bg"
                  className="absolute inset-0 rounded-full bg-accent"
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                  }}
                />
              )}

              <span className="relative z-10 whitespace-nowrap">
                {tab.name}
                <span
                  className={cn(
                    "ml-1.5 text-xs",
                    isDisabled
                      ? "text-text-muted/40"
                      : isActive
                      ? "text-white/70"
                      : "text-text-muted/60"
                  )}
                >
                  {tab.count}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}