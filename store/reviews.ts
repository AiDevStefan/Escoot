"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  text: string;
  /** Фото отзыва (base64 или URL) */
  photos: string[];
  createdAt: string;
  /** Скрыт модератором — не показывается на сайте */
  hidden?: boolean;
}

interface ReviewsStore {
  reviews: Review[];
  addReview: (data: Omit<Review, "id" | "createdAt">) => Review;
  removeReview: (id: string) => void;
  toggleHidden: (id: string) => void;
  clear: () => void;
}

export const useReviews = create<ReviewsStore>()(
  persist(
    (set) => ({
      reviews: [],

      addReview: (data) => {
        const review: Review = {
          id: `R-${Date.now().toString().slice(-8)}`,
          createdAt: new Date().toISOString(),
          ...data,
        };
        set((state) => ({ reviews: [review, ...state.reviews] }));
        return review;
      },

      removeReview: (id) =>
        set((state) => ({
          reviews: state.reviews.filter((r) => r.id !== id),
        })),

      toggleHidden: (id) =>
        set((state) => ({
          reviews: state.reviews.map((r) =>
            r.id === id ? { ...r, hidden: !r.hidden } : r
          ),
        })),

      clear: () => set({ reviews: [] }),
    }),
    { name: "escoot-reviews" }
  )
);

/** Селектор: отзывы конкретного товара (только видимые) */
export const selectProductReviews =
  (productId: string) => (state: ReviewsStore) =>
    state.reviews.filter((r) => r.productId === productId && !r.hidden);

/** Селектор: средний рейтинг товара (только видимые) */
export const selectProductRating =
  (productId: string) => (state: ReviewsStore) => {
    const reviews = state.reviews.filter(
      (r) => r.productId === productId && !r.hidden
    );
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / reviews.length;
  };