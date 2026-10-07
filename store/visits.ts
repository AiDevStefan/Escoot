 "use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface VisitsStore {
  /** Общее число посещений */
  total: number;
  /** Дата последнего визита (ISO) */
  lastVisit: string | null;
  /** Уникальные визиты по дням: { "2026-09-28": 5, ... } */
  byDay: Record<string, number>;
  /** Записать визит */
  track: () => void;
  /** Сбросить */
  reset: () => void;
}

export const useVisits = create<VisitsStore>()(
  persist(
    (set, get) => ({
      total: 0,
      lastVisit: null,
      byDay: {},

      track: () => {
        const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

        set((state) => ({
          total: state.total + 1,
          lastVisit: new Date().toISOString(),
          byDay: {
            ...state.byDay,
            [today]: (state.byDay[today] ?? 0) + 1,
          },
        }));
      },

      reset: () => set({ total: 0, lastVisit: null, byDay: {} }),
    }),
    { name: "escoot-visits" }
  )
);

/** Селектор: посещений за сегодня */
export const selectTodayVisits = (state: VisitsStore) => {
  const today = new Date().toISOString().slice(0, 10);
  return state.byDay[today] ?? 0;
};

/** Селектор: посещений за последние 7 дней */
export const selectWeekVisits = (state: VisitsStore) => {
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    sum += state.byDay[key] ?? 0;
  }
  return sum;
};
