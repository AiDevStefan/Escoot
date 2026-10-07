"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types/product";

interface FavoritesStore {
  items: Product[];
  /** ID выбранных товаров (для массовых действий) */
  selected: string[];

  toggle: (product: Product) => void;
  remove: (productId: string) => void;
  /** Удалить выбранные */
  removeSelected: () => void;
  clear: () => void;

  /** Массовое переключение чекбокса */
  toggleSelected: (productId: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
}

const DEFAULT_STATE = {
  items: [] as Product[],
  selected: [] as string[],
};

export const useFavorites = create<FavoritesStore>()(
  persist(
    (set) => ({
      ...DEFAULT_STATE,

      toggle: (product) =>
        set((state) => {
          const exists = state.items.some((p) => p.id === product.id);

          if (exists) {
            return {
              items: state.items.filter((p) => p.id !== product.id),
              selected: (state.selected ?? []).filter(
                (id) => id !== product.id
              ),
            };
          }

          return {
            items: [...state.items, product],
            selected: state.selected ?? [],
          };
        }),

      remove: (productId) =>
        set((state) => ({
          items: state.items.filter((p) => p.id !== productId),
          selected: (state.selected ?? []).filter((id) => id !== productId),
        })),

      removeSelected: () =>
        set((state) => {
          const selected = state.selected ?? [];
          return {
            items: state.items.filter((p) => !selected.includes(p.id)),
            selected: [],
          };
        }),

      clear: () => set({ items: [], selected: [] }),

      toggleSelected: (productId) =>
        set((state) => {
          const selected = state.selected ?? [];
          return {
            selected: selected.includes(productId)
              ? selected.filter((id) => id !== productId)
              : [...selected, productId],
          };
        }),

      selectAll: () =>
        set((state) => ({
          selected: state.items.map((p) => p.id),
        })),

      deselectAll: () => set({ selected: [] }),
    }),
    {
      name: "escoot-favorites",
      version: 2,
      migrate: (persistedState: unknown, _version: number) => {
        const state = persistedState as
          | Partial<typeof DEFAULT_STATE>
          | null
          | undefined;

        return {
          items: Array.isArray(state?.items) ? state.items : [],
          selected: Array.isArray(state?.selected) ? state.selected : [],
        };
      },
      partialize: (state) => ({
        items: state.items,
        selected: state.selected ?? [],
      }),
    }
  )
);

/** Количество в избранном */
export const selectFavoritesCount = (state: FavoritesStore) =>
  state.items.length;

/** Количество выбранных */
export const selectSelectedCount = (state: FavoritesStore) =>
  (state.selected ?? []).length;

/** Товар в избранном? */
export const selectIsFavorite =
  (productId: string) => (state: FavoritesStore) =>
    state.items.some((p) => p.id === productId);