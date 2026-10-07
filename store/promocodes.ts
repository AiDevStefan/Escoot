"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type DiscountType = "percent" | "fixed" | "free_shipping";

export interface Promocode {
  id: string;
  code: string;
  type: DiscountType;
  /** Значение:
   *  - percent: проценты (10 = 10%)
   *  - fixed: копейки (50000 = 500 ₽)
   *  - free_shipping: игнорируется
   */
  value: number;
  /** Минимальная сумма заказа в копейках */
  minOrderAmount: number;
  expiresAt: string;
  usageLimit: number;
  usageCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface ApplyResult {
  ok: boolean;
  error?: string;
  discount?: number;
  freeShipping?: boolean;
}

interface PromocodesStore {
  promocodes: Promocode[];
  addPromocode: (
    data: Omit<Promocode, "id" | "createdAt" | "usageCount" | "isActive">
  ) => Promocode;
  toggleActive: (id: string) => void;
  removePromocode: (id: string) => void;
  applyPromocode: (
    code: string,
    orderTotal: number
  ) => ApplyResult & { promocode?: Promocode };
  incrementUsage: (id: string) => void;
  clear: () => void;
}

export const usePromocodes = create<PromocodesStore>()(
  persist(
    (set, get) => ({
      promocodes: [],

      addPromocode: (data) => {
        const promocode: Promocode = {
          id: `P-${Date.now().toString().slice(-6)}`,
          createdAt: new Date().toISOString(),
          usageCount: 0,
          isActive: true,
          ...data,
          code: data.code.toUpperCase(),
        };
        set((state) => ({ promocodes: [promocode, ...state.promocodes] }));
        return promocode;
      },

      toggleActive: (id) =>
        set((state) => ({
          promocodes: state.promocodes.map((p) =>
            p.id === id ? { ...p, isActive: !p.isActive } : p
          ),
        })),

      removePromocode: (id) =>
        set((state) => ({
          promocodes: state.promocodes.filter((p) => p.id !== id),
        })),

      applyPromocode: (code, orderTotal) => {
        const normalized = code.trim().toUpperCase();
        const promo = get().promocodes.find((p) => p.code === normalized);

        if (!promo) {
          return { ok: false, error: "Промокод не найден" };
        }

        if (!promo.isActive) {
          return { ok: false, error: "Промокод неактивен" };
        }

        if (new Date(promo.expiresAt) < new Date()) {
          return { ok: false, error: "Промокод истёк" };
        }

        if (promo.usageLimit > 0 && promo.usageCount >= promo.usageLimit) {
          return { ok: false, error: "Лимит использований исчерпан" };
        }

        if (orderTotal < promo.minOrderAmount) {
          const minRub = (promo.minOrderAmount / 100).toLocaleString("ru-RU");
          return {
            ok: false,
            error: `Минимальная сумма заказа: ${minRub} ₽`,
          };
        }

        // Процент
        if (promo.type === "percent") {
          // promo.value — проценты (10 = 10%)
          const discount = Math.round((orderTotal * promo.value) / 100);
          return { ok: true, discount, promocode: promo };
        }

        // Фикс. сумма
        if (promo.type === "fixed") {
          // promo.value — копейки
          const discount = Math.min(promo.value, orderTotal);
          return { ok: true, discount, promocode: promo };
        }

        // Бесплатная доставка
        if (promo.type === "free_shipping") {
          return {
            ok: true,
            discount: 0,
            freeShipping: true,
            promocode: promo,
          };
        }

        return { ok: false, error: "Неизвестный тип промокода" };
      },

      incrementUsage: (id) =>
        set((state) => ({
          promocodes: state.promocodes.map((p) =>
            p.id === id ? { ...p, usageCount: p.usageCount + 1 } : p
          ),
        })),

      clear: () => set({ promocodes: [] }),
    }),
    {
      name: "escoot-promocodes",
      version: 2,
      migrate: (persistedState: unknown, _version: number) => {
        const state = persistedState as
          | { promocodes?: Promocode[] }
          | null
          | undefined;

        return {
          promocodes: Array.isArray(state?.promocodes)
            ? state.promocodes
            : [],
        };
      },
    }
  )
);

export const selectActivePromocodes = (state: PromocodesStore) =>
  state.promocodes.filter((p) => p.isActive);