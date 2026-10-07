"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "./cart";

export type OrderStatus =
  | "pending"
  | "in_progress"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export interface CustomerInfo {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  comment?: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  customer: CustomerInfo;
  total: number;
  subtotal: number;
  promocode?: {
    code: string;
    discount: number;
    freeShipping?: boolean;
  };
  trackingNumber?: string;
  paidAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  adminComment?: string;
}

interface OrdersStore {
  orders: Order[];
  addOrder: (
    customer: CustomerInfo,
    items: CartItem[],
    total: number,
    extra?: {
      subtotal?: number;
      promocode?: Order["promocode"];
    }
  ) => Order;
  updateStatus: (id: string, status: OrderStatus) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  remove: (id: string) => void;
  clear: () => void;

  // Массовые действия
  cancelOrders: (ids: string[]) => void;
  cancelOrder: (id: string) => void;
}

export const useOrders = create<OrdersStore>()(
  persist(
    (set) => ({
      orders: [],

      addOrder: (customer, items, total, extra) => {
        const now = new Date().toISOString();
        const order: Order = {
          id: `ES-${Date.now().toString().slice(-8)}`,
          createdAt: now,
          status: "pending",
          items,
          customer,
          total,
          subtotal: extra?.subtotal ?? total,
          promocode: extra?.promocode,
        };
        set((state) => ({ orders: [order, ...state.orders] }));
        return order;
      },

      updateStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((o) => {
            if (o.id !== id) return o;

            const updates: Partial<Order> = { status };
            const now = new Date().toISOString();

            if (status === "in_progress" && !o.paidAt) {
              updates.paidAt = now;
            }
            if (status === "shipped" && !o.shippedAt) {
              updates.shippedAt = now;
            }
            if (status === "delivered" && !o.deliveredAt) {
              updates.deliveredAt = now;
            }

            return { ...o, ...updates };
          }),
        })),

      updateOrder: (id, updates) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id ? { ...o, ...updates } : o
          ),
        })),

      remove: (id) =>
        set((state) => ({
          orders: state.orders.filter((o) => o.id !== id),
        })),

      clear: () => set({ orders: [] }),

      // Отменить один заказ
      cancelOrder: (id) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id ? { ...o, status: "cancelled" as OrderStatus } : o
          ),
        })),

      // Отменить несколько заказов
      cancelOrders: (ids) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            ids.includes(o.id)
              ? { ...o, status: "cancelled" as OrderStatus }
              : o
          ),
        })),
    }),
    { name: "escoot-orders" }
  )
);

export const selectOrdersCount = (state: OrdersStore) => state.orders.length;

export const selectNewOrdersCount = (state: OrdersStore) =>
  state.orders.filter(
    (o) => o.status === "pending" || o.status === "in_progress"
  ).length;