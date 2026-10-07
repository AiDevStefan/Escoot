"use client";

import { useState } from "react";
import { MessageSquare, Trash2, X } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useReviews } from "@/store/reviews";
import { Stars } from "@/components/ui/Stars";

interface ReviewsListProps {
  productId: string;
}

export function ReviewsList({ productId }: ReviewsListProps) {
  const user = useAuth((s) => s.user);
  const allReviews = useReviews((s) => s.reviews);
  const removeReview = useReviews((s) => s.removeReview);
  const [lightbox, setLightbox] = useState<string | null>(null);

  // Фильтр: только видимые + этого товара
  const reviews = allReviews.filter(
    (r) => r.productId === productId && !r.hidden
  );

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface py-10 text-center">
        <MessageSquare className="mb-3 h-10 w-10 text-text-muted/40" />
        <p className="text-sm text-text-muted">
          Отзывов пока нет — будьте первым!
        </p>
      </div>
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {reviews.map((review) => {
          const isOwner = user?.id === review.userId;
          const date = new Date(review.createdAt).toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });

          // Защита от undefined
          const photos = review.photos ?? [];

          return (
            <li
              key={review.id}
              className="rounded-2xl border border-border bg-surface p-4"
            >
              <div className="mb-2 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-text">
                    {review.userName}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <Stars value={review.rating} size="sm" />
                    <span className="text-xs text-text-muted">{date}</span>
                  </div>
                </div>

                {isOwner && (
                  <button
                    type="button"
                    onClick={() => removeReview(review.id)}
                    aria-label="Удалить отзыв"
                    className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-2 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <p className="text-sm leading-relaxed text-text-muted">
                {review.text}
              </p>

              {photos.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {photos.map((photo, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setLightbox(photo)}
                      className="h-20 w-20 overflow-hidden rounded-lg border border-border transition-transform hover:scale-105"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo}
                        alt={`Фото ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Закрыть"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightbox}
            alt="Просмотр фото"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[90vw] rounded-2xl object-contain"
          />
        </div>
      )}
    </>
  );
}