"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpDown, Check, ChevronDown } from "lucide-react";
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
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current =
    OPTIONS.find((o) => o.value === value) ?? OPTIONS[0];

  // Закрытие по клику вне
  useEffect(() => {
    if (!open) return;

    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const handleSelect = (v: SortValue) => {
    onChange(v);
    setOpen(false);
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      {/* Кнопка */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex w-full items-center gap-2 rounded-xl border px-3 py-2.5",
          "text-sm text-text transition-colors",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
          open
            ? "border-accent bg-surface"
            : "border-border bg-surface hover:border-accent/50"
        )}
      >
        <ArrowUpDown className="h-4 w-4 flex-shrink-0 text-text-muted" />

        <span className="flex-1 truncate text-left">{current.label}</span>

        <ChevronDown
          className={cn(
            "h-4 w-4 flex-shrink-0 text-text-muted transition-transform",
            open && "rotate-180 text-accent-hover"
          )}
        />
      </button>

      {/* Выпадающее меню */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            role="listbox"
            className={cn(
              "absolute left-0 right-0 top-full z-50 mt-2",
              "overflow-hidden rounded-xl border border-border/60 bg-surface",
              "shadow-2xl shadow-black/40 ring-1 ring-black/20 backdrop-blur-xl"
            )}
          >
            <ul className="py-1">
              {OPTIONS.map((opt) => {
                const isActive = opt.value === value;

                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      role="option"
                      aria-selected={isActive}
                      className={cn(
                        "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors",
                        isActive
                          ? "bg-accent/10 text-accent-hover"
                          : "text-text-muted hover:bg-surface-2 hover:text-text"
                      )}
                    >
                      <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center">
                        {isActive && (
                          <Check
                            className="h-3.5 w-3.5 text-accent-hover"
                            strokeWidth={3}
                          />
                        )}
                      </span>

                      <span className="flex-1 truncate">{opt.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}