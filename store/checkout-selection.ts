 "use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Стор для передачи выбранных товаров из корзины в checkout.
 * Когда пользователь жмёт «Купить выбранные» в корзине —
 * мы сохраняем список ID и переходим на /checkout.
 *
 * На /checkout читаем эти ID и показываем только их.
 */
interface CheckoutSelectionStore {
  /** ID товаров, выбранных для оформления */
  selectedIds: string[];
  setSelected: (ids: string[]) => void;
  clear: () => void;
}

export const useCheckoutSelection = create<CheckoutSelectionStore>()(
  persist(
    (set) => ({
      selectedIds: [],

      setSelected: (ids) => set({ selectedIds: ids }),

      clear: () => set({ selectedIds: [] }),
    }),
    { name: "escoot-checkout-selection" }
  )
);
