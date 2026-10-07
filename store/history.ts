"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type HistoryAction =
  | "create"
  | "update"
  | "delete"
  | "status_change"
  | "settings_change";

export type HistoryEntity =
  | "product"
  | "order"
  | "category"
  | "promocode"
  | "settings"
  | "review"
  | "application"
  | "return"
  | "user";

export interface HistoryEntry {
  id: string;
  /** Действие: создание / изменение / удаление */
  action: HistoryAction;
  /** Тип сущности */
  entity: HistoryEntity;
  /** ID сущности (если есть) */
  entityId?: string;
  /** Название / короткое описание сущности */
  entityName?: string;
  /** Человекочитаемое описание: «Изменена цена с 8990 ₽ на 7990 ₽» */
  description: string;
  /** Кто сделал (email или имя админа) */
  userName: string;
  /** Когда */
  timestamp: string;
}

/** Максимум записей — старые удаляются */
const MAX_ENTRIES = 500;

interface HistoryStore {
  entries: HistoryEntry[];
  /** Добавить запись */
  add: (entry: Omit<HistoryEntry, "id" | "timestamp">) => void;
  /** Очистить всю историю */
  clear: () => void;
}

export const useHistory = create<HistoryStore>()(
  persist(
    (set) => ({
      entries: [],

      add: (entry) => {
        const newEntry: HistoryEntry = {
          ...entry,
          id: `H-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          entries: [newEntry, ...state.entries].slice(0, MAX_ENTRIES),
        }));
      },

      clear: () => set({ entries: [] }),
    }),
    {
      name: "escoot-history",
      version: 1,
    }
  )
);

/** Селектор: количество записей */
export const selectHistoryCount = (state: HistoryStore) =>
  state.entries.length;