 "use client";

import { ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type SortValue =
  | "default"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "new";

const OPTIONS: { value: SortValue; label: string }[] = [
  { value: "default", label: "По умолчанию" },
  { value: "price-asc", label: "Сначала дешёвые" },
  { value: "price-desc", label: "Сначала дорогие" },
  { value: "rating", label: "По рейтингу" },
  { value: "new", label: "Сначала новинки" },
];

interface SortSelectProps {
  value: SortValue;
  onChange: (value: SortValue) => void;
  className?: string;
}

export function SortSelect({ value, onChange, className }: SortSelectProps) {
  return (
    <div className={cn("relative", className)}>
      <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortValue)}
        aria-label="Сортировка"
        className={cn(
          "w-full appearance-none rounded-xl border border-border bg-surface py-2.5 pl-10 pr-8",
          "text-sm text-text",
          "transition-colors focus:border-accent focus:outline-none",
          "focus:ring-2 focus:ring-accent/20",
          "cursor-pointer"
        )}
      >
        {OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-surface">
            {opt.label}
          </option>
        ))}
      </select>
      {/* Стрелка справа */}
      <svg
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </div>
  );
}
