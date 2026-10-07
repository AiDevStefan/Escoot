"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface StockAlert {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string;
  /** Email для уведомления */
  email: string;
  createdAt: string;
  /** Показывали ли уведомление юзеру */
  notified?: boolean;
}

interface StockAlertsStore {
  alerts: StockAlert[];
  addAlert: (
    data: Omit<StockAlert, "id" | "createdAt" | "notified">
  ) => StockAlert;
  removeAlert: (id: string) => void;
  isTracked: (productId: string) => boolean;
  markNotified: (id: string) => void;
  clear: () => void;
}

export const useStockAlerts = create<StockAlertsStore>()(
  persist(
    (set, get) => ({
      alerts: [],

      addAlert: (data) => {
        const alert: StockAlert = {
          ...data,
          id: `ST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: new Date().toISOString(),
          notified: false,
        };
        set((state) => ({
          alerts: [alert, ...state.alerts],
        }));
        return alert;
      },

      removeAlert: (id) =>
        set((state) => ({
          alerts: state.alerts.filter((a) => a.id !== id),
        })),

      isTracked: (productId) =>
        get().alerts.some((a) => a.productId === productId),

      markNotified: (id) =>
        set((state) => ({
          alerts: state.alerts.map((a) =>
            a.id === id ? { ...a, notified: true } : a
          ),
        })),

      clear: () => set({ alerts: [] }),
    }),
    {
      name: "escoot-stock-alerts",
      version: 1,
    }
  )
);

/** Селектор: количество подписок */
export const selectStockAlertsCount = (state: StockAlertsStore) =>
  state.alerts.length;