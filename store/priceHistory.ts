"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface PriceRecord {
  productId: string;
  /** Предыдущая цена (в копейках) */
  oldPrice: number;
  /** Текущая цена (в копейках) */
  newPrice: number;
  /** Когда изменена */
  changedAt: string;
}

interface PriceHistoryStore {
  records: PriceRecord[];
  /** Записать изменение цены */
  addRecord: (productId: string, oldPrice: number, newPrice: number) => void;
  /** Получить последнюю запись для товара */
  getLastRecord: (productId: string) => PriceRecord | undefined;
  /** Получить снижение цены (₽) если цена упала */
  getPriceDrop: (productId: string) => number;
  /** Очистить */
  clear: () => void;
}

export const usePriceHistory = create<PriceHistoryStore>()(
  persist(
    (set, get) => ({
      records: [],

      addRecord: (productId, oldPrice, newPrice) => {
        // Записываем только если цена реально изменилась
        if (oldPrice === newPrice) return;

        const record: PriceRecord = {
          productId,
          oldPrice,
          newPrice,
          changedAt: new Date().toISOString(),
        };

        set((state) => ({
          records: [record, ...state.records].slice(0, 100), // Максимум 100 записей
        }));
      },

      getLastRecord: (productId) => {
        return get().records.find((r) => r.productId === productId);
      },

      getPriceDrop: (productId) => {
        const record = get().records.find((r) => r.productId === productId);
        if (!record) return 0;
        // Только если цена упала
        if (record.newPrice >= record.oldPrice) return 0;
        return record.oldPrice - record.newPrice;
      },

      clear: () => set({ records: [] }),
    }),
    { name: "escoot-price-history" }
  )
);