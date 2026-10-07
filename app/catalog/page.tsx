"use client";

import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useCategories } from "@/store/categories";
import { useProducts } from "@/store/products";
import { searchProducts } from "@/lib/search";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductGridSkeleton } from "@/components/ui/ProductCardSkeleton";
import {
  CategoryTabs,
  type CategoryFilter,
} from "@/components/ui/CategoryTabs";
import { SearchBar } from "@/components/ui/SearchBar";
import { SortSelect, type SortValue } from "@/components/ui/SortSelect";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import {
  FiltersPanel,
  DEFAULT_FILTERS,
  type Filters,
} from "@/components/ui/FiltersPanel";
import { FiltersDrawer } from "@/components/ui/FiltersDrawer";
import { cn } from "@/lib/utils";

export default function CatalogPage() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") as CategoryFilter | null;
  const shouldFocusSearch = searchParams.get("focus") === "search";

  const allProducts = useProducts((s) => s.products);
  const categories = useCategories((s) => s.categories);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const [active, setActive] = useState<CategoryFilter>(
    categoryParam ?? "all"
  );
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortValue>("default");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const deferredQuery = useDeferredValue(query);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (shouldFocusSearch && mounted) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldFocusSearch, mounted]);

  useEffect(() => {
    if (categoryParam) {
      setActive(categoryParam);
      setFilters((f) => ({ ...f, category: categoryParam }));
    }
  }, [categoryParam]);

  useEffect(() => {
    setFilters((f) => ({ ...f, category: active }));
  }, [active]);

  const counts = useMemo(() => {
    const result: Record<string, number> = {
      all: allProducts.length,
    };
    for (const cat of categories) {
      result[cat.slug] = 0;
    }
    for (const p of allProducts) {
      result[p.category] = (result[p.category] ?? 0) + 1;
    }
    return result as Record<CategoryFilter, number>;
  }, [allProducts, categories]);

  const filtered = useMemo(() => {
    let result = [...allProducts];

    if (active !== "all") {
      result = result.filter((p) => p.category === active);
    }

    const q = deferredQuery.trim();
    if (q) {
      result = searchProducts(result, q);
    }

    const min = filters.priceMin * 100;
    const max = filters.priceMax * 100;
    result = result.filter((p) => p.price >= min && p.price <= max);

    if (filters.brands.length > 0) {
      result = result.filter((p) => filters.brands.includes(p.brand));
    }

    if (filters.inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    switch (sort) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "new":
        result.sort((a, b) => Number(b.isNew ?? 0) - Number(a.isNew ?? 0));
        break;
      default:
        break;
    }

    return result;
  }, [allProducts, active, deferredQuery, sort, filters]);

  const activeFiltersCount =
    (filters.category !== "all" ? 1 : 0) +
    (filters.priceMin > 0 ? 1 : 0) +
    (filters.priceMax < 99999999 ? 1 : 0) +
    filters.brands.length +
    (filters.inStockOnly ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Каталог" }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl">
          <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
            Каталог
          </span>{" "}
          запчастей
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          {allProducts.length} товаров в {categories.length} категориях
        </p>
      </div>

      {/* Табы категорий — только на десктопе */}
      <div className="hidden lg:block">
        <CategoryTabs
          categories={categories}
          active={active}
          onChange={setActive}
          counts={counts}
        />
      </div>

      {/* Общий grid: слева фильтры (sticky), справа товары */}
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* ЛЕВАЯ КОЛОНКА — фильтры (только lg+) */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-border/60 bg-surface p-4 hide-scrollbar">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold">
                <SlidersHorizontal className="h-4 w-4 text-accent-hover" />
                Фильтры
                {activeFiltersCount > 0 && (
                  <span className="ml-1 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {activeFiltersCount}
                  </span>
                )}
              </h2>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFilters(DEFAULT_FILTERS);
                    setActive("all");
                  }}
                  aria-label="Сбросить фильтры"
                  className="rounded-md p-1 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <FiltersPanel
              filters={filters}
              onChange={setFilters}
              showReset={false}
            />
          </div>
        </aside>

        {/* ПРАВАЯ КОЛОНКА — контент */}
        <div className="min-w-0">
          {/* Поиск + сортировка + кнопка мобильных фильтров */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchBar
              value={query}
              onChange={setQuery}
              className="flex-1 sm:max-w-md"
              inputRef={searchInputRef}
            />
            <SortSelect value={sort} onChange={setSort} className="sm:w-56" />

            {/* Мобильная кнопка фильтров — только < lg */}
            <div className="lg:hidden">
              <FiltersDrawer
                filters={filters}
                onChange={setFilters}
                activeCount={activeFiltersCount}
              />
            </div>

            <span className="whitespace-nowrap text-sm text-text-muted sm:ml-auto">
              {filtered.length} из {allProducts.length}
            </span>
          </div>

          {/* Мобильные табы категорий — только < lg */}
          <div className="lg:hidden">
            <CategoryTabs
              categories={categories}
              active={active}
              onChange={setActive}
              counts={counts}
            />
          </div>

          {!mounted ? (
            <ProductGridSkeleton count={8} />
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-border/60 bg-surface py-16 text-center">
              <Search className="mx-auto mb-3 h-10 w-10 text-text-muted/40" />
              <p className="text-text-muted">
                {query
                  ? `По запросу «${query}» ничего не найдено`
                  : "Ничего не найдено по выбранным фильтрам"}
              </p>
              <p className="mt-2 text-xs text-text-muted/70">
                Попробуйте изменить запрос или сбросить фильтры
              </p>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFilters(DEFAULT_FILTERS);
                    setActive("all");
                  }}
                  className="mt-4 text-sm text-accent-hover underline"
                >
                  Сбросить фильтры
                </button>
              )}
            </div>
          ) : (
            <div
              className={cn(
                "grid grid-cols-2 gap-4",
                "md:grid-cols-3",
                // С учётом левой колонки фильтров — 4 колонки макс
                "lg:grid-cols-4 xl:grid-cols-4"
              )}
            >
              {filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}