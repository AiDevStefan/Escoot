"use client";

import { useMemo } from "react";
import { RotateCcw } from "lucide-react";
import { products } from "@/data/products";
import type { CategorySlug } from "@/types/product";
import { cn } from "@/lib/utils";

export interface Filters {
  category: CategorySlug | "all";
  priceMin: number;
  priceMax: number;
  brands: string[];
  inStockOnly: boolean;
}

export const DEFAULT_FILTERS: Filters = {
  category: "all",
  priceMin: 0,
  priceMax: 99999999,
  brands: [],
  inStockOnly: false,
};

interface FiltersPanelProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  showReset?: boolean;
}

export function FiltersPanel({
  filters,
  onChange,
  showReset = true,
}: FiltersPanelProps) {
  const allBrands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand));
    return Array.from(set).sort();
  }, []);

  const priceRange = useMemo(() => {
    const prices = products.map((p) => p.price / 100);
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }, []);

  const hasChanges =
    filters.priceMin > 0 ||
    filters.priceMax < 99999999 ||
    filters.brands.length > 0 ||
    filters.inStockOnly;

  const toggleBrand = (brand: string) => {
    onChange({
      ...filters,
      brands: filters.brands.includes(brand)
        ? filters.brands.filter((b) => b !== brand)
        : [...filters.brands, brand],
    });
  };

  return (
    <div className="space-y-5">
      <Section title="Цена, ₽">
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={filters.priceMin || ""}
            onChange={(e) =>
              onChange({
                ...filters,
                priceMin: Number(e.target.value) || 0,
              })
            }
            placeholder={String(priceRange.min)}
            min={0}
            className={inputClass}
          />
          <span className="text-text-muted">—</span>
          <input
            type="number"
            value={
              filters.priceMax < 99999999 ? filters.priceMax : ""
            }
            onChange={(e) =>
              onChange({
                ...filters,
                priceMax: Number(e.target.value) || 99999999,
              })
            }
            placeholder={String(priceRange.max)}
            min={0}
            className={inputClass}
          />
        </div>
      </Section>

      <Section title="Бренд">
        <div className="space-y-1">
          {allBrands.map((brand) => (
            <CheckRow
              key={brand}
              checked={filters.brands.includes(brand)}
              onChange={() => toggleBrand(brand)}
            >
              {brand}
            </CheckRow>
          ))}
        </div>
      </Section>

      <Section title="Наличие">
        <CheckRow
          checked={filters.inStockOnly}
          onChange={(v) =>
            onChange({ ...filters, inStockOnly: v })
          }
        >
          Только в наличии
        </CheckRow>
      </Section>

      {showReset && hasChanges && (
        <button
          type="button"
          onClick={() => onChange(DEFAULT_FILTERS)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm text-text-muted transition-colors hover:border-red-500 hover:text-red-500"
        >
          <RotateCcw className="h-4 w-4" />
          Сбросить фильтры
        </button>
      )}
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
        {title}
      </h3>
      {children}
    </div>
  );
}

function CheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-surface-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-accent"
      />
      <span className={checked ? "text-text" : "text-text-muted"}>
        {children}
      </span>
    </label>
  );
}