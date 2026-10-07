"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface PriceAlert {
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string;
  /** Цена на момент подписки (в копейках) */
  priceAtSubscribe: number;
  /** Когда подписался */
  subscribedAt: string;
}

interface PriceAlertsStore {
  alerts: PriceAlert[];
  addAlert: (alert: Omit<PriceAlert, "subscribedAt">) => void;
  removeAlert: (productId: string) => void;
  isTracked: (productId: string) => boolean;
  clear: () => void;
}

export const usePriceAlerts = create<PriceAlertsStore>()(
  persist(
    (set, get) => ({
      alerts: [],

      addAlert: (alert) =>
        set((state) => {
          if (state.alerts.some((a) => a.productId === alert.productId)) {
            return state;
          }
          return {
            alerts: [
              ...state.alerts,
              { ...alert, subscribedAt: new Date().toISOString() },
            ],
          };
        }),

      removeAlert: (productId) =>
        set((state) => ({
          alerts: state.alerts.filter((a) => a.productId !== productId),
        })),

      isTracked: (productId) =>
        get().alerts.some((a) => a.productId === productId),

      clear: () => set({ alerts: [] }),
    }),
    {
      name: "escoot-price-alerts",
      version: 1,
    }
  )
);

/** Селектор: количество отслеживаемых */
export const selectAlertsCount = (state: PriceAlertsStore) =>
  state.alerts.length;