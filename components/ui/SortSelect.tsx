"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  ArrowUpWideNarrow,
  Check,
  ChevronDown,
  Clock,
  LayoutList,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type SortValue =
  | "default"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "new";

interface SortOption {
  value: SortValue;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface SortGroup {
  title: string;
  options: SortOption[];
}

const GROUPS: SortGroup[] = [
  {
    title: "Цена",
    options: [
      {
        value: "price-asc",
        label: "Сначала дешёвые",
        icon: ArrowDownWideNarrow,
      },
      {
        value: "price-desc",
        label: "Сначала дорогие",
        icon: ArrowUpWideNarrow,
      },
    ],
  },
  {
    title: "Популярность",
    options: [
      {
        value: "default",
        label: "По умолчанию",
        icon: LayoutList,
      },
      {
        value: "rating",
        label: "По рейтингу",
        icon: Star,
      },
    ],
  },
  {
    title: "Дата",
    options: [
      {
        value: "new",
        label: "Сначала новинки",
        icon: Clock,
      },
    ],
  },
];

// Плоский список для поиска текущего значения
const ALL_OPTIONS: SortOption[] = GROUPS.flatMap((g) => g.options);

interface SortSelectProps {
  value: SortValue;
  onChange: (value: SortValue) => void;
  className?: string;
}

export function SortSelect({ value, onChange, className }: SortSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = ALL_OPTIONS.find((o) => o.value === value) ?? ALL_OPTIONS[0];
  const CurrentIcon = current.icon;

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
        <CurrentIcon className="h-4 w-4 flex-shrink-0 text-text-muted" />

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
              "max-h-[60vh] overflow-y-auto rounded-xl border border-border/60 bg-surface",
              "shadow-2xl shadow-black/40 ring-1 ring-black/20 backdrop-blur-xl"
            )}
          >
            {GROUPS.map((group, groupIndex) => (
              <div
                key={group.title}
                className={cn(groupIndex > 0 && "border-t border-border/40")}
              >
                {/* Заголовок группы */}
                <div className="px-3 pb-1 pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted/60">
                    {group.title}
                  </p>
                </div>

                {/* Опции */}
                <ul className="pb-1">
                  {group.options.map((opt) => {
                    const isActive = opt.value === value;
                    const Icon = opt.icon;

                    return (
                      <li key={opt.value}>
                        <button
                          type="button"
                          onClick={() => handleSelect(opt.value)}
                          role="option"
                          aria-selected={isActive}
                          className={cn(
                            "flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors",
                            isActive
                              ? "bg-accent/10 text-accent-hover"
                              : "text-text-muted hover:bg-surface-2 hover:text-text"
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4 flex-shrink-0",
                              isActive ? "text-accent-hover" : "text-text-muted"
                            )}
                          />

                          <span className="flex-1 truncate">{opt.label}</span>

                          {isActive && (
                            <Check
                              className="h-3.5 w-3.5 flex-shrink-0 text-accent-hover"
                              strokeWidth={3}
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}