 "use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "./cart";

export type ReturnStatus = "pending" | "approved" | "rejected" | "refunded";

export interface ReturnRequest {
  id: string;
  orderId: string;
  createdAt: string;
  status: ReturnStatus;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  items: CartItem[];
  reason: string;
  /** Комментарий админа */
  adminComment?: string;
  /** Сумма возврата (в копейках) */
  refundAmount: number;
}

interface ReturnsStore {
  returns: ReturnRequest[];
  addReturn: (
    data: Omit<ReturnRequest, "id" | "createdAt" | "status">
  ) => ReturnRequest;
  updateStatus: (
    id: string,
    status: ReturnStatus,
    adminComment?: string
  ) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useReturns = create<ReturnsStore>()(
  persist(
    (set) => ({
      returns: [],

      addReturn: (data) => {
        const returnRequest: ReturnRequest = {
          id: `RET-${Date.now().toString().slice(-8)}`,
          createdAt: new Date().toISOString(),
          status: "pending",
          ...data,
        };
        set((state) => ({ returns: [returnRequest, ...state.returns] }));
        return returnRequest;
      },

      updateStatus: (id, status, adminComment) =>
        set((state) => ({
          returns: state.returns.map((r) =>
            r.id === id
              ? { ...r, status, adminComment: adminComment ?? r.adminComment }
              : r
          ),
        })),

      remove: (id) =>
        set((state) => ({
          returns: state.returns.filter((r) => r.id !== id),
        })),

      clear: () => set({ returns: [] }),
    }),
    { name: "escoot-returns" }
  )
);

/** Селектор: количество новых возвратов */
export const selectNewReturnsCount = (state: ReturnsStore) =>
  state.returns.filter((r) => r.status === "pending").length;
