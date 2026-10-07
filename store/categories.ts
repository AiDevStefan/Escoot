"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Category, CategorySlug } from "@/types/product";
import { categories as seedCategories } from "@/data/categories";

interface CategoriesStore {
  categories: Category[];
  initialized: boolean;

  addCategory: (data: Omit<Category, "slug">) => Category;
  updateCategory: (slug: CategorySlug, updates: Partial<Category>) => void;
  removeCategory: (slug: CategorySlug) => void;
  resetToSeed: () => void;
  clear: () => void;
}

/**
 * Генерация slug из названия категории.
 * Латиница, цифры, дефис. Транслит для кириллицы.
 */
function generateSlug(name: string): string {
  const translitMap: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e",
    ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
    н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u",
    ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch",
    ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };

  const base = name
    .toLowerCase()
    .split("")
    .map((ch) => translitMap[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  // Дефолт — если вообще ничего не осталось
  return base || `cat-${Date.now().toString().slice(-6)}`;
}

export const useCategories = create<CategoriesStore>()(
  persist(
    (set, get) => ({
      categories: [],
      initialized: false,

      addCategory: (data) => {
        const baseSlug = generateSlug(data.name);
        let slug = baseSlug;

        // Уникальность slug
        let n = 1;
        while (get().categories.some((c) => c.slug === slug)) {
          slug = `${baseSlug}-${n++}`;
        }

        const newCategory: Category = {
          ...data,
          slug: slug as CategorySlug,
        };

        set((state) => ({
          categories: [...state.categories, newCategory],
        }));

        return newCategory;
      },

      updateCategory: (slug, updates) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.slug === slug ? { ...c, ...updates, slug: c.slug } : c
          ),
        })),

      removeCategory: (slug) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.slug !== slug),
        })),

      resetToSeed: () =>
        set({ categories: [...seedCategories], initialized: true }),

      clear: () => set({ categories: [], initialized: false }),
    }),
    {
      name: "escoot-categories",
      version: 1,
      onRehydrateStorage: () => (state) => {
        if (state && !state.initialized) {
          state.resetToSeed();
        }
      },
    }
  )
);

/** Селектор: категория по slug */
export const selectCategoryBySlug =
  (slug: string) => (state: CategoriesStore) =>
    state.categories.find((c) => c.slug === slug);

/** Селектор: количество категорий */
export const selectCategoriesCount = (state: CategoriesStore) =>
  state.categories.length;