import { Skeleton } from "./Skeleton";

/**
 * Скелетон карточки товара — показывается при загрузке каталога.
 */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border/60 bg-surface">
      {/* Картинка */}
      <Skeleton className="aspect-square rounded-none" />

      {/* Текст */}
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        {/* Рейтинг */}
        <Skeleton className="h-3 w-20" />

        {/* Название */}
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />

        {/* Описание */}
        <Skeleton className="mt-1 h-3 w-full" />

        {/* Цена */}
        <Skeleton className="mt-auto h-6 w-24" />

        {/* Кнопки */}
        <div className="flex gap-1.5">
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 w-8" />
        </div>
      </div>
    </div>
  );
}

/**
 * Сетка скелетонов — 4 колонки на десктопе (как основной каталог).
 */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}