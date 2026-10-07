 "use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types/product";

const MAX_ITEMS = 8;

interface ViewedStore {
  /** Массив товаров, последний — самый свежий */
  items: Product[];
  /** Добавить товар в просмотренные */
  add: (product: Product) => void;
  /** Очистить историю */
  clear: () => void;
}

export const useViewed = create<ViewedStore>()(
  persist(
    (set) => ({
      items: [],

      add: (product) =>
        set((state) => {
          // Убираем, если товар уже был
          const filtered = state.items.filter((p) => p.id !== product.id);
          // Добавляем в НАЧАЛО (свежие сверху)
          const updated = [product, ...filtered];
          // Ограничиваем 8 товарами
          return { items: updated.slice(0, MAX_ITEMS) };
        }),

      clear: () => set({ items: [] }),
    }),
    { name: "escoot-viewed" }
  )
);

/** Селектор: количество просмотренных */
export const selectViewedCount = (state: ViewedStore) => state.items.length;
