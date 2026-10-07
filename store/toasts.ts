 "use client";

import { create } from "zustand";

export type ToastType = "success" | "error" | "warning" | "info";

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  /** Время жизни в мс */
  duration: number;
}

interface ToastsStore {
  toasts: Toast[];
  show: (
    type: ToastType,
    title: string,
    options?: { description?: string; duration?: number }
  ) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useToasts = create<ToastsStore>((set, get) => ({
  toasts: [],

  show: (type, title, options) => {
    const id = `T-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const duration = options?.duration ?? 3000;

    const toast: Toast = {
      id,
      type,
      title,
      description: options?.description,
      duration,
    };

    set((state) => ({ toasts: [...state.toasts, toast] }));

    // Авто-удаление
    if (duration > 0) {
      setTimeout(() => {
        get().remove(id);
      }, duration);
    }
  },

  remove: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  clear: () => set({ toasts: [] }),
}));

/** Утилиты для удобства */
export const toast = {
  success: (title: string, description?: string) =>
    useToasts.getState().show("success", title, { description }),
  error: (title: string, description?: string) =>
    useToasts.getState().show("error", title, { description }),
  warning: (title: string, description?: string) =>
    useToasts.getState().show("warning", title, { description }),
  info: (title: string, description?: string) =>
    useToasts.getState().show("info", title, { description }),
};
