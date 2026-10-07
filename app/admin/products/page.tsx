"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  CheckSquare,
  Square,
} from "lucide-react";
import { useProducts } from "@/store/products";
import { categories } from "@/data/categories";
import type { CategorySlug } from "@/types/product";
import { formatPrice } from "@/lib/format";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { BulkActionsBar } from "@/components/admin/BulkActionsBar";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

export default function AdminProductsPage() {
  const products = useProducts((s) => s.products);
  const updateProduct = useProducts((s) => s.updateProduct);
  const removeProduct = useProducts((s) => s.removeProduct);
  const resetToSeed = useProducts((s) => s.resetToSeed);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategorySlug | "all">("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let result = [...products];

    if (category !== "all") {
      result = result.filter((p) => p.category === category);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [products, query, category]);

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: products.length };
    for (const cat of categories) {
      result[cat.slug] = products.filter(
        (p) => p.category === cat.slug
      ).length;
    }
    return result;
  }, [products]);

  const toggleSelectAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((p) => p.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelected(next);
  };

  const handleBulkHide = () => {
    selected.forEach((id) => updateProduct(id, { hidden: true }));
    toast.success(`Скрыто товаров: ${selected.size}`);
    setSelected(new Set());
  };

  const handleBulkShow = () => {
    selected.forEach((id) => updateProduct(id, { hidden: false }));
    toast.success(`Показано товаров: ${selected.size}`);
    setSelected(new Set());
  };

  const handleBulkDelete = () => {
    if (
      confirm(
        `Удалить ${selected.size} товаров? Это действие нельзя отменить.`
      )
    ) {
      selected.forEach((id) => removeProduct(id));
      toast.success(`Удалено товаров: ${selected.size}`);
      setSelected(new Set());
    }
  };

  const allSelected =
    filtered.length > 0 && selected.size === filtered.length;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Админ-панель", href: "/admin" },
          { label: "Товары" },
        ]}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Товары</h1>
          <p className="text-sm text-text-muted">
            Всего: {products.length}
            {selected.size > 0 && ` · Выбрано: ${selected.size}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (
                confirm(
                  "Сбросить каталог к начальным 8 товарам? Все изменения будут потеряны."
                )
              )
                resetToSeed();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
          >
            <RotateCcw className="h-4 w-4" />
            Сбросить
          </button>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" />
            Добавить товар
          </Link>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:max-w-md lg:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по названию, бренду, артикулу..."
            className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <FilterButton
            active={category === "all"}
            onClick={() => setCategory("all")}
          >
            Все ({counts.all})
          </FilterButton>
          {categories.map((cat) => (
            <FilterButton
              key={cat.slug}
              active={category === cat.slug}
              onClick={() => setCategory(cat.slug)}
            >
              {cat.name} ({counts[cat.slug] ?? 0})
            </FilterButton>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface py-20 text-center">
          <Package className="mx-auto mb-3 h-12 w-12 text-text-muted/40" />
          <p className="mb-1 text-base font-medium">
            {products.length === 0 ? "Товаров нет" : "Ничего не найдено"}
          </p>
          <p className="text-sm text-text-muted">
            {products.length === 0 ? (
              <>
                Нажмите{" "}
                <button
                  onClick={resetToSeed}
                  className="text-accent-hover underline"
                >
                  Сбросить
                </button>{" "}
                или{" "}
                <Link
                  href="/admin/products/new"
                  className="text-accent-hover underline"
                >
                  добавьте первый товар
                </Link>
              </>
            ) : (
              "Попробуйте изменить фильтры или поиск"
            )}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex items-center gap-3 border-b border-border bg-surface-2/50 p-3">
            <button
              type="button"
              onClick={toggleSelectAll}
              aria-label={allSelected ? "Снять все" : "Выбрать все"}
              className="flex-shrink-0 text-text-muted transition-colors hover:text-accent-hover"
            >
              {allSelected ? (
                <CheckSquare className="h-5 w-5 text-accent-hover" />
              ) : (
                <Square className="h-5 w-5" />
              )}
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
              {allSelected
                ? `Выбраны все (${filtered.length})`
                : `Выбрать все (${filtered.length})`}
            </span>
          </div>

          <ul className="divide-y divide-border">
            {filtered.map((product) => {
              const categoryName =
                categories.find((c) => c.slug === product.category)?.name ??
                product.category;
              const isSelected = selected.has(product.id);

              return (
                <li
                  key={product.id}
                  className={cn(
                    "flex flex-wrap items-center gap-3 p-3 transition-colors",
                    isSelected && "bg-accent/10",
                    !isSelected && "hover:bg-surface-2/50",
                    product.hidden && !isSelected && "opacity-50"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleSelect(product.id)}
                    aria-label={isSelected ? "Снять выбор" : "Выбрать"}
                    className="flex-shrink-0 text-text-muted transition-colors hover:text-accent-hover"
                  >
                    {isSelected ? (
                      <CheckSquare className="h-5 w-5 text-accent-hover" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>

                  <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-surface-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.images[0] || "/placeholder-product.svg"}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-text">
                        {product.name}
                      </p>
                      {product.hidden && (
                        <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-bold uppercase text-text-muted">
                          Скрыт
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-text-muted">
                      <span>{categoryName}</span>
                      <span>·</span>
                      <span>{product.brand}</span>
                      {product.sku && (
                        <>
                          <span>·</span>
                          <span className="font-mono">{product.sku}</span>
                        </>
                      )}
                      <span>·</span>
                      <span>Наличие: {product.inStock ? "Да" : "Нет"}</span>
                    </p>
                  </div>

                  <span className="font-mono text-sm font-bold text-text">
                    {formatPrice(product.price)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateProduct(product.id, {
                          hidden: !product.hidden,
                        })
                      }
                      aria-label={product.hidden ? "Показать" : "Скрыть"}
                      title={product.hidden ? "Показать" : "Скрыть"}
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
                    >
                      {product.hidden ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>

                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      aria-label="Редактировать"
                      title="Редактировать"
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-2 hover:text-accent-hover"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Удалить товар «${product.name}»?`))
                          removeProduct(product.id);
                      }}
                      aria-label="Удалить"
                      title="Удалить"
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <BulkActionsBar
        count={selected.size}
        onClear={() => setSelected(new Set())}
        onHide={handleBulkHide}
        onShow={handleBulkShow}
        onDelete={handleBulkDelete}
      />
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "bg-accent text-white"
          : "border border-border bg-surface text-text-muted hover:border-accent hover:text-accent-hover"
      )}
    >
      {children}
    </button>
  );
}