"use client";

import { RotateCcw, Trash2, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrdersBulkBarProps {
  count: number;
  /** Можно ли отменить выбранные заказы */
  canCancel: boolean;
  onClear: () => void;
  onCancel: () => void;
  onRepeat: () => void;
  onDelete: () => void;
}

export function OrdersBulkBar({
  count,
  canCancel,
  onClear,
  onCancel,
  onRepeat,
  onDelete,
}: OrdersBulkBarProps) {
  if (count === 0) return null;

  return (
    <div
      className={cn(
        "fixed bottom-4 left-1/2 z-[100] -translate-x-1/2",
        "flex flex-wrap items-center gap-2 rounded-lg border border-accent/40 bg-surface/95 p-2 shadow-2xl backdrop-blur-xl"
      )}
    >
      <span className="rounded-md bg-accent px-3 py-2 text-sm font-bold text-white">
        {count} выбрано
      </span>

      {canCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-bold text-red-500 transition-colors hover:bg-red-500 hover:text-white"
        >
          <XCircle className="h-4 w-4" />
          Отменить
        </button>
      )}

      <button
        type="button"
        onClick={onRepeat}
        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
      >
        <RotateCcw className="h-4 w-4" />
        В корзину
      </button>

      <button
        type="button"
        onClick={onDelete}
        className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-bold text-red-500 transition-colors hover:bg-red-500 hover:text-white"
      >
        <Trash2 className="h-4 w-4" />
        Удалить
      </button>

      <button
        type="button"
        onClick={onClear}
        aria-label="Сбросить выбор"
        className="rounded-md p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}