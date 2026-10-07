 "use client";

import { Eye, EyeOff, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface BulkActionsBarProps {
  /** Сколько выбрано */
  count: number;
  onClear: () => void;
  onHide: () => void;
  onShow: () => void;
  onDelete: () => void;
}

export function BulkActionsBar({
  count,
  onClear,
  onHide,
  onShow,
  onDelete,
}: BulkActionsBarProps) {
  if (count === 0) return null;

  return (
    <div
      className={cn(
        "fixed bottom-4 left-1/2 z-[100] -translate-x-1/2",
        "flex flex-wrap items-center gap-2 rounded-2xl border border-accent/40 bg-surface/95 p-2 shadow-2xl backdrop-blur-xl"
      )}
    >
      {/* Счётчик */}
      <span className="rounded-lg bg-accent px-3 py-2 text-sm font-bold text-white">
        {count} выбрано
      </span>

      {/* Скрыть */}
      <button
        type="button"
        onClick={onHide}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
      >
        <EyeOff className="h-4 w-4" />
        Скрыть
      </button>

      {/* Показать */}
      <button
        type="button"
        onClick={onShow}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
      >
        <Eye className="h-4 w-4" />
        Показать
      </button>

      {/* Удалить */}
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-bold text-red-500 transition-colors hover:bg-red-500 hover:text-white"
      >
        <Trash2 className="h-4 w-4" />
        Удалить
      </button>

      {/* Отменить */}
      <button
        type="button"
        onClick={onClear}
        aria-label="Сбросить выбор"
        className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
