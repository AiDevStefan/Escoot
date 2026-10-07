 "use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types/product";
import { products as seedProducts } from "@/data/products";

interface ProductsStore {
  products: Product[];
  /** Загружены ли начальные товары */
  initialized: boolean;
  /** Добавить товар */
  addProduct: (product: Omit<Product, "id">) => Product;
  /** Обновить товар */
  updateProduct: (id: string, updates: Partial<Product>) => void;
  /** Удалить товар */
  removeProduct: (id: string) => void;
  /** Сбросить к начальным 8 товарам */
  resetToSeed: () => void;
  /** Очистить всё */
  clear: () => void;
}

export const useProducts = create<ProductsStore>()(
  persist(
    (set, get) => ({
      products: [],
      initialized: false,

      addProduct: (product) => {
        // Генерируем уникальный ID
        const maxId = get().products.reduce((max, p) => {
          const num = Number(p.id);
          return isNaN(num) ? max : Math.max(max, num);
        }, 0);
        const newProduct: Product = {
          ...product,
          id: String(maxId + 1),
        };
        set((state) => ({ products: [newProduct, ...state.products] }));
        return newProduct;
      },

      updateProduct: (id, updates) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),

      removeProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),

      resetToSeed: () =>
        set({ products: [...seedProducts], initialized: true }),

      clear: () => set({ products: [], initialized: false }),
    }),
    {
      name: "escoot-products",
      onRehydrateStorage: () => (state) => {
        // При первой загрузке — заполняем начальными товарами
        if (state && !state.initialized) {
          state.resetToSeed();
        }
      },
    }
  )
);

/** Селектор: товары по категории */
export const selectProductsByCategory =
  (category: string) => (state: ProductsStore) =>
    category === "all"
      ? state.products
      : state.products.filter((p) => p.category === category);

/** Селектор: один товар по slug */
export const selectProductBySlug =
  (slug: string) => (state: ProductsStore) =>
    state.products.find((p) => p.slug === slug);

/** Селектор: один товар по id */
export const selectProductById = (id: string) => (state: ProductsStore) =>
  state.products.find((p) => p.id === id);
