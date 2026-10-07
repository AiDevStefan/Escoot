 import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

/**
 * Базовый скелетон — пульсирующий серый блок.
 * Используется для placeholder'ов во время загрузки.
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-surface-2",
        className
      )}
    />
  );
}
