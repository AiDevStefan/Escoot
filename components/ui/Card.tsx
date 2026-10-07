import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Добавить hover-эффект (для кликабельных карточек) */
  interactive?: boolean;
  /** Убрать padding (если содержимое само управляет) */
  noPadding?: boolean;
}

/**
 * Базовая карточка.
 * Тёмная тема, скругления rounded-lg, граница border.
 *
 * Примеры:
 *   <Card>Контент</Card>
 *   <Card interactive>Кликабельная карточка</Card>
 *   <Card noPadding><img .../></Card>
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, interactive = false, noPadding = false, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-lg border border-border bg-surface",
          !noPadding && "p-4",
          interactive &&
            "transition-colors hover:border-accent/40 cursor-pointer",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

/** Заголовок карточки */
export function CardHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-3 flex items-center justify-between gap-2",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Заголовок карточки (большой, жирный) */
export function CardTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h3 className={cn("text-base font-bold text-text", className)}>
      {children}
    </h3>
  );
}

/** Секция внутри карточки */
export function CardContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("space-y-2", className)}>{children}</div>;
}