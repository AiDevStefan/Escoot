 "use client";

import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import {
  FiltersPanel,
  type Filters,
} from "./FiltersPanel";
import { useState } from "react";

interface FiltersDrawerProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  /** Количество активных фильтров (для бейджа) */
  activeCount: number;
}

export function FiltersDrawer({
  filters,
  onChange,
  activeCount,
}: FiltersDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const close = () => setIsOpen(false);

  return (
    <>
      {/* Кнопка-триггер (только на мобильных) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="relative inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Фильтры
        {activeCount > 0 && (
          <span className="flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
            {activeCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Затемнение */}
            <motion.div
              key="filters-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={close}
              className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm lg:hidden"
            />

            {/* Панель слева */}
            <motion.aside
              key="filters-panel"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 z-[111] flex h-full w-full max-w-sm flex-col border-r border-border bg-surface shadow-2xl lg:hidden"
            >
              {/* Заголовок */}
              <div className="flex items-center justify-between border-b border-border p-4">
                <h2 className="text-lg font-bold">Фильтры</h2>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Закрыть"
                  className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Контент */}
              <div className="flex-1 overflow-y-auto p-4">
                <FiltersPanel filters={filters} onChange={onChange} />
              </div>

              {/* Кнопка применить */}
              <div className="border-t border-border p-4">
                <button
                  type="button"
                  onClick={close}
                  className="w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
                >
                  Применить
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
