 "use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarsProps {
  /** Текущий рейтинг (может быть дробным) */
  value: number;
  /** Размер звёзд */
  size?: "sm" | "md" | "lg";
  /** Интерактивный режим (для формы) */
  interactive?: boolean;
  /** Колбэк при клике (только в interactive) */
  onChange?: (value: number) => void;
  className?: string;
}

const SIZES = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-6 w-6",
};

export function Stars({
  value,
  size = "md",
  interactive = false,
  onChange,
  className,
}: StarsProps) {
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);

        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(star)}
            aria-label={`${star} из 5`}
            className={cn(
              "transition-transform",
              interactive && "cursor-pointer hover:scale-110",
              !interactive && "cursor-default"
            )}
          >
            <Star
              className={cn(
                SIZES[size],
                filled
                  ? "fill-current text-yellow-500"
                  : "text-text-muted/40"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
