"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types/product";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  selected: string[];
  promocode: {
    code: string;
    discount: number;
    freeShipping: boolean;
  } | null;
  note: string;

  add: (product: Product, quantity?: number) => void;
  remove: (productId: string) => void;
  removeSelected: () => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clear: () => void;

  toggleSelected: (productId: string) => void;
  selectAll: () => void;
  deselectAll: () => void;

  setPromocode: (promocode: CartStore["promocode"]) => void;
  clearPromocode: () => void;

  setNote: (note: string) => void;
  clearNote: () => void;

  open: () => void;
  close: () => void;
  toggle: () => void;
}

const DEFAULT_STATE = {
  items: [] as CartItem[],
  isOpen: false,
  selected: [] as string[],
  promocode: null as CartStore["promocode"],
  note: "",
};

function sanitizeSelected(items: CartItem[], selected: string[]): string[] {
  const itemIds = new Set(items.map((i) => i.product.id));
  return Array.from(new Set(selected.filter((id) => itemIds.has(id))));
}

export const useCart = create<CartStore>()(
  persist(
    (set) => ({
      ...DEFAULT_STATE,

      add: (product, quantity = 1) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.product.id === product.id
          );
          const selectedSet = new Set(state.selected ?? []);
          selectedSet.add(product.id);
          const selected = Array.from(selectedSet);

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
              selected,
            };
          }

          return {
            items: [...state.items, { product, quantity }],
            selected,
          };
        }),

      remove: (productId) =>
        set((state) => {
          const items = state.items.filter(
            (i) => i.product.id !== productId
          );
          const selected = sanitizeSelected(
            items,
            (state.selected ?? []).filter((id) => id !== productId)
          );

          // Если корзина опустела — сбрасываем промокод
          const promocode = items.length === 0 ? null : state.promocode;

          return { items, selected, promocode };
        }),

      removeSelected: () =>
        set((state) => {
          const selected = state.selected ?? [];
          const items = state.items.filter(
            (i) => !selected.includes(i.product.id)
          );
          const promocode = items.length === 0 ? null : state.promocode;

          return {
            items,
            selected: [],
            promocode,
          };
        }),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.product.id === productId ? { ...i, quantity } : i
            )
            .filter((i) => i.quantity > 0),
        })),

      clear: () =>
        set({
          items: [],
          selected: [],
          promocode: null,
          note: "",
        }),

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
          selected: Array.from(
            new Set(state.items.map((i) => i.product.id))
          ),
        })),

      deselectAll: () => set({ selected: [] }),

      setPromocode: (promocode) => set({ promocode }),

      clearPromocode: () => set({ promocode: null }),

      setNote: (note) => set({ note }),

      clearNote: () => set({ note: "" }),

      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),
    }),
    {
      name: "escoot-cart",
      version: 6,
      migrate: (persistedState: unknown, _version: number) => {
        const state = persistedState as
          | Partial<typeof DEFAULT_STATE>
          | null
          | undefined;

        if (!state || typeof state !== "object") {
          return DEFAULT_STATE;
        }

        const items = Array.isArray(state.items) ? state.items : [];
        const selectedRaw = Array.isArray(state.selected)
          ? state.selected
          : [];

        return {
          items,
          isOpen: false,
          selected: sanitizeSelected(items, selectedRaw),
          // ВАЖНО: promocode НЕ восстанавливаем — только в текущей сессии
          promocode: null,
          note: typeof state.note === "string" ? state.note : "",
        };
      },

      partialize: (state) => ({
        items: state.items,
        selected: state.selected ?? [],
        // ВАЖНО: promocode НЕ сохраняем
        note: state.note ?? "",
      }),

      merge: (persistedState: unknown, currentState) => {
        const state = persistedState as
          | Partial<typeof DEFAULT_STATE>
          | null
          | undefined;

        const items = Array.isArray(state?.items) ? state.items : [];
        const selectedRaw = Array.isArray(state?.selected)
          ? state.selected
          : [];

        return {
          ...currentState,
          items,
          selected: sanitizeSelected(items, selectedRaw),
          // ВАЖНО: promocode НЕ восстанавливаем
          promocode: null,
          note: typeof state?.note === "string" ? state.note : "",
        };
      },
    }
  )
);

/** Количество товаров в корзине */
export const selectCartCount = (state: CartStore) =>
  state.items.reduce((sum, i) => sum + i.quantity, 0);

/** Общая сумма всей корзины */
export const selectCartTotal = (state: CartStore) =>
  state.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

/** Сумма только выбранных */
export const selectSelectedTotal = (state: CartStore) => {
  const selected = state.selected ?? [];
  return state.items
    .filter((i) => selected.includes(i.product.id))
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);
};

/** Количество выбранных позиций */
export const selectSelectedCount = (state: CartStore) => {
  const selected = state.selected ?? [];
  const itemIds = new Set(state.items.map((i) => i.product.id));
  return selected.filter((id) => itemIds.has(id)).length;
};

/** Итоговая сумма с учётом промокода */
export const selectFinalTotal = (state: CartStore) => {
  const selected = state.selected ?? [];
  const subtotal = state.items
    .filter((i) => selected.includes(i.product.id))
    .reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  if (!state.promocode) return subtotal;

  return Math.max(0, subtotal - state.promocode.discount);
};