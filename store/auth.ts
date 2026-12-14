"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface AuthStore {
  user: User | null;
  /** Локальная база пользователей (для регистрации) */
  users: Array<User & { password: string }>;
  register: (
    name: string,
    email: string,
    password: string
  ) => { ok: boolean; error?: string };
  login: (
    email: string,
    password: string
  ) => { ok: boolean; error?: string };
  logout: () => void;

  /**
   * Обновление профиля (имя).
   * Обновляет user.name и users[].name.
   * Email менять нельзя — это read-only.
   */
  updateProfile: (newName: string) => { ok: boolean; error?: string };

  /**
   * Смена пароля.
   * Требует текущий пароль, обновляет в users[].
   */
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; error?: string };

  /**
   * Удаление аккаунта (152-ФЗ).
   * Убирает пользователя из локальной базы, разлогинивает,
   * и возвращает список ключей localStorage, которые надо очистить.
   */
  deleteAccount: () => string[];
}

/** Ключи localStorage, которые НЕ трогаем при удалении аккаунта */
const PRESERVED_KEYS = [
  "escoot-orders",
  "escoot-visits",
  "escoot-cookie-consent",
  "escoot-settings",
  "escoot-products",
  "escoot-promocodes",
];

/** Ключи, которые удаляем при удалении аккаунта */
const DELETABLE_KEYS = [
  "escoot-auth",
  "escoot-favorites",
  "escoot-viewed",
  "escoot-cart",
  "escoot-applications",
  "escoot-reviews",
  "escoot-returns",
  "escoot-price-history",
  "escoot-checkout-selection",
];

export const useAuth = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      users: [],

      register: (name, email, password) => {
        const existing = get().users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );
        if (existing) {
          return {
            ok: false,
            error: "Пользователь с таким email уже зарегистрирован",
          };
        }

        const newUser: User = {
          id: `U-${Date.now().toString().slice(-6)}`,
          name,
          email,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          users: [...state.users, { ...newUser, password }],
          user: newUser,
        }));

        return { ok: true };
      },

      login: (email, password) => {
        const found = get().users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );
        if (!found) {
          return { ok: false, error: "Пользователь не найден" };
        }
        if (found.password !== password) {
          return { ok: false, error: "Неверный пароль" };
        }
        const { password: _password, ...user } = found;
        void _password;
        set({ user });
        return { ok: true };
      },

      logout: () => set({ user: null }),

      updateProfile: (newName) => {
        const trimmed = newName.trim();

        if (trimmed.length < 2) {
          return { ok: false, error: "Имя должно быть минимум 2 символа" };
        }
        if (trimmed.length > 60) {
          return { ok: false, error: "Имя слишком длинное (макс. 60)" };
        }
        if (!/^[А-Яа-яЁёA-Za-z\s-]+$/.test(trimmed)) {
          return {
            ok: false,
            error: "Только буквы, пробелы и дефис",
          };
        }

        const current = get().user;
        if (!current) {
          return { ok: false, error: "Не авторизован" };
        }

        if (current.name === trimmed) {
          return { ok: false, error: "Имя не изменилось" };
        }

        set((state) => ({
          user: state.user ? { ...state.user, name: trimmed } : null,
          users: state.users.map((u) =>
            u.id === current.id ? { ...u, name: trimmed } : u
          ),
        }));

        return { ok: true };
      },

      changePassword: (currentPassword, newPassword) => {
        if (newPassword.length < 6) {
          return { ok: false, error: "Новый пароль — минимум 6 символов" };
        }

        const current = get().user;
        if (!current) {
          return { ok: false, error: "Не авторизован" };
        }

        const record = get().users.find((u) => u.id === current.id);
        if (!record) {
          return { ok: false, error: "Пользователь не найден" };
        }

        if (record.password !== currentPassword) {
          return { ok: false, error: "Текущий пароль неверный" };
        }

        if (currentPassword === newPassword) {
          return {
            ok: false,
            error: "Новый пароль совпадает с текущим",
          };
        }

        set((state) => ({
          users: state.users.map((u) =>
            u.id === current.id ? { ...u, password: newPassword } : u
          ),
        }));

        return { ok: true };
      },

      deleteAccount: () => {
        const current = get().user;

        if (current) {
          set((state) => ({
            users: state.users.filter((u) => u.id !== current.id),
            user: null,
          }));
        } else {
          set({ user: null });
        }

        if (typeof window === "undefined") {
          return DELETABLE_KEYS;
        }

        return DELETABLE_KEYS.filter((key) => {
          if (PRESERVED_KEYS.includes(key)) return false;
          return localStorage.getItem(key) !== null;
        });
      },
    }),
    {
      name: "escoot-auth",
      version: 2,
      migrate: (persistedState: unknown) => {
        const state = persistedState as
          | { user?: User | null; users?: Array<User & { password: string }> }
          | null
          | undefined;

        return {
          user: state?.user ?? null,
          users: Array.isArray(state?.users) ? state.users : [],
        };
      },
      partialize: (state) => ({
        user: state.user,
        users: state.users,
      }),
    }
  )
);

/** Селектор: залогинен ли пользователь */
export const selectIsAuthenticated = (state: AuthStore) =>
  state.user !== null;