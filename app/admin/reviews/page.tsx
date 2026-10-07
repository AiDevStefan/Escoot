"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Eye,
  EyeOff,
  ExternalLink,
  MessageSquare,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useReviews } from "@/store/reviews";
import { useProducts } from "@/store/products";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

type FilterValue =
  | "all"
  | "visible"
  | "hidden"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5";

export default function AdminReviewsPage() {
  const reviews = useReviews((s) => s.reviews);
  const removeReview = useReviews((s) => s.removeReview);
  const toggleHidden = useReviews((s) => s.toggleHidden);

  const products = useProducts((s) => s.products);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");

  const productsMap = useMemo(() => {
    const map = new Map<string, (typeof products)[number]>();
    for (const p of products) {
      map.set(p.id, p);
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    let result = [...reviews];

    if (filter === "visible") {
      result = result.filter((r) => !r.hidden);
    } else if (filter === "hidden") {
      result = result.filter((r) => r.hidden);
    } else if (["1", "2", "3", "4", "5"].includes(filter)) {
      result = result.filter((r) => r.rating === Number(filter));
    }

    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter((r) => {
        const text = (r.text ?? "").toLowerCase();
        const userName = (r.userName ?? "").toLowerCase();
        const productName = (
          productsMap.get(r.productId)?.name ?? ""
        ).toLowerCase();

        return (
          text.includes(q) ||
          userName.includes(q) ||
          productName.includes(q)
        );
      });
    }

    return result;
  }, [reviews, filter, query, productsMap]);

  const counts = useMemo(() => {
    return {
      all: reviews.length,
      visible: reviews.filter((r) => !r.hidden).length,
      hidden: reviews.filter((r) => r.hidden).length,
      "1": reviews.filter((r) => r.rating === 1).length,
      "2": reviews.filter((r) => r.rating === 2).length,
      "3": reviews.filter((r) => r.rating === 3).length,
      "4": reviews.filter((r) => r.rating === 4).length,
      "5": reviews.filter((r) => r.rating === 5).length,
    };
  }, [reviews]);

  const FILTERS: { value: FilterValue; label: string }[] = [
    { value: "all", label: "Все" },
    { value: "visible", label: "Видимые" },
    { value: "hidden", label: "Скрытые" },
    { value: "5", label: "★★★★★" },
    { value: "4", label: "★★★★" },
    { value: "3", label: "★★★" },
    { value: "2", label: "★★" },
    { value: "1", label: "★" },
  ];

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Админ-панель", href: "/admin" },
          { label: "Отзывы" },
        ]}
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold">Отзывы</h1>
        <p className="text-sm text-text-muted">
          Всего: {reviews.length} · Видимых: {counts.visible} · Скрытых:{" "}
          {counts.hidden}
        </p>
      </div>

      <div className="relative mb-4 lg:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по тексту, имени, товару..."
          className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const isActive = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "bg-accent text-white"
                  : "border border-border bg-surface text-text-muted hover:border-accent hover:text-accent-hover"
              )}
            >
              {f.label}
              <span
                className={cn(
                  "ml-1.5",
                  isActive ? "text-white/70" : "text-text-muted/60"
                )}
              >
                {counts[f.value]}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface py-20 text-center">
          <MessageSquare className="mx-auto mb-3 h-12 w-12 text-text-muted/40" />
          <p className="mb-1 text-base font-medium">
            {reviews.length === 0 ? "Отзывов пока нет" : "Ничего не найдено"}
          </p>
          <p className="text-sm text-text-muted">
            {reviews.length === 0
              ? "Отзывы появятся здесь, когда клиенты их оставят"
              : "Попробуйте изменить фильтры или поиск"}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((review) => {
            const product = productsMap.get(review.productId);
            const date = new Date(review.createdAt).toLocaleDateString(
              "ru-RU",
              {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }
            );
            // Защита от undefined для старых отзывов
            const photos = review.photos ?? [];

            return (
              <li
                key={review.id}
                className={cn(
                  "rounded-lg border border-border bg-surface p-4 transition-colors",
                  review.hidden && "opacity-60"
                )}
              >
                <div className="flex flex-wrap items-start gap-4">
                  {product && (
                    <Link
                      href={`/product/${product.slug}`}
                      target="_blank"
                      className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-surface-2"
                    >
                      <Image
                        src={product.images[0] ?? "/placeholder-product.svg"}
                        alt={product.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </Link>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-text">
                        {review.userName}
                      </span>

                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star
                            key={i}
                            className={cn(
                              "h-3.5 w-3.5",
                              i <= review.rating
                                ? "fill-current text-yellow-500"
                                : "text-text-muted"
                            )}
                          />
                        ))}
                      </div>

                      <span className="text-xs text-text-muted">{date}</span>

                      {review.hidden && (
                        <span className="rounded-full bg-yellow-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-yellow-500">
                          Скрыт
                        </span>
                      )}
                    </div>

                    {product && (
                      <Link
                        href={`/product/${product.slug}`}
                        target="_blank"
                        className="mb-2 inline-flex items-center gap-1 text-xs text-accent-hover hover:underline"
                      >
                        {product.name}
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}

                    <p className="text-sm leading-relaxed text-text-muted">
                      {review.text}
                    </p>

                    {/* Фото — защита от undefined */}
                    {photos.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {photos.map((photo, i) => (
                          <div
                            key={i}
                            className="h-16 w-16 overflow-hidden rounded-md border border-border"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo}
                              alt={`Фото ${i + 1}`}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        toggleHidden(review.id);
                        toast.success(
                          review.hidden ? "Отзыв показан" : "Отзыв скрыт"
                        );
                      }}
                      aria-label={review.hidden ? "Показать" : "Скрыть"}
                      title={review.hidden ? "Показать" : "Скрыть"}
                      className="rounded-md p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
                    >
                      {review.hidden ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            `Удалить отзыв от ${review.userName}? Это нельзя отменить.`
                          )
                        ) {
                          removeReview(review.id);
                          toast.success("Отзыв удалён");
                        }
                      }}
                      aria-label="Удалить"
                      title="Удалить"
                      className="rounded-md p-2 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}