"use client";

import { forwardRef, type Ref } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  /** Внешний ref на input (для автофокуса) */
  inputRef?: Ref<HTMLInputElement>;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Поиск по названию, бренду...",
  className,
  inputRef,
}: SearchBarProps) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10",
          "text-sm text-text placeholder:text-text-muted",
          "transition-colors focus:border-accent focus:outline-none",
          "focus:ring-2 focus:ring-accent/20"
        )}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Очистить"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-text-muted transition-colors hover:text-text"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}