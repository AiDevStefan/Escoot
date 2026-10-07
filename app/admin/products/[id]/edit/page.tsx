"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useProducts } from "@/store/products";
import { usePriceHistory } from "@/store/priceHistory";
import { useAuth } from "@/store/auth";
import { useHistory } from "@/store/history";
import { categories } from "@/data/categories";
import type { CategorySlug, ProductSpec } from "@/types/product";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { cn } from "@/lib/utils";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);

  const products = useProducts((s) => s.products);
  const updateProduct = useProducts((s) => s.updateProduct);
  const removeProduct = useProducts((s) => s.removeProduct);
  const addPriceRecord = usePriceHistory((s) => s.addRecord);
  const user = useAuth((s) => s.user);
  const addHistory = useHistory((s) => s.add);

  const product = products.find((p) => p.id === id);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    shortDescription: "",
    description: "",
    price: "",
    oldPrice: "",
    category: "motors" as CategorySlug,
    brand: "",
    image: "",
    dimensions: "",
    weight: "",
    warranty: "",
    country: "",
    sku: "",
    inStock: true,
    isNew: false,
    isHit: false,
    hidden: false,
    rating: "5",
    reviewsCount: "0",
  });

  const [specs, setSpecs] = useState<ProductSpec[]>([
    { label: "", value: "" },
  ]);

  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (product && !loaded) {
      setForm({
        name: product.name,
        slug: product.slug,
        shortDescription: product.shortDescription,
        description: product.description,
        price: String(product.price / 100),
        oldPrice: product.oldPrice ? String(product.oldPrice / 100) : "",
        category: product.category,
        brand: product.brand,
        image: product.images[0] ?? "",
        dimensions: product.dimensions ?? "",
        weight: product.weight ?? "",
        warranty: product.warranty ?? "",
        country: product.country ?? "",
        sku: product.sku ?? "",
        inStock: product.inStock,
        isNew: !!product.isNew,
        isHit: !!product.isHit,
        hidden: !!product.hidden,
        rating: String(product.rating),
        reviewsCount: String(product.reviewsCount),
      });
      setSpecs(
        product.specs.length > 0
          ? product.specs
          : [{ label: "", value: "" }]
      );
      setLoaded(true);
    }
  }, [product, loaded]);

  if (!product && loaded) {
    return (
      <div>
        <Breadcrumbs
          items={[
            { label: "Админ-панель", href: "/admin" },
            { label: "Товары", href: "/admin/products" },
            { label: "Не найден" },
          ]}
        />
        <div className="py-20 text-center">
          <h1 className="mb-3 text-2xl font-bold">Товар не найден</h1>
          <p className="mb-6 text-text-muted">
            Возможно, товар был удалён
          </p>
          <Link
            href="/admin/products"
            className="inline-block rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            К списку товаров
          </Link>
        </div>
      </div>
    );
  }

  if (!product || !loaded) {
    return (
      <div className="py-20 text-center text-text-muted">
        Загрузка...
      </div>
    );
  }

  const handleChange = (
    field: keyof typeof form,
    value: string | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const addSpec = () => {
    setSpecs((prev) => [...prev, { label: "", value: "" }]);
  };

  const removeSpec = (i: number) => {
    setSpecs((prev) => prev.filter((_, index) => index !== i));
  };

  const updateSpec = (
    i: number,
    field: "label" | "value",
    value: string
  ) => {
    setSpecs((prev) =>
      prev.map((s, index) => (index === i ? { ...s, [field]: value } : s))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim()) return setError("Введите название товара");
    if (!form.slug.trim()) return setError("Введите slug (URL)");
    if (!form.shortDescription.trim())
      return setError("Введите краткое описание");
    if (!form.price || Number(form.price) <= 0)
      return setError("Введите цену больше 0");
    if (!form.brand.trim()) return setError("Введите бренд");

    const cleanSpecs = specs.filter(
      (s) => s.label.trim() && s.value.trim()
    );

    const newPrice = Math.round(Number(form.price) * 100);

    // Записываем изменение цены (до updateProduct)
    if (product.price !== newPrice) {
      addPriceRecord(product.id, product.price, newPrice);
    }

    updateProduct(id, {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase().replace(/\s+/g, "-"),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim() || form.shortDescription.trim(),
      price: newPrice,
      oldPrice: form.oldPrice
        ? Math.round(Number(form.oldPrice) * 100)
        : undefined,
      category: form.category,
      brand: form.brand.trim(),
      images: [form.image.trim() || "/placeholder-product.svg"],
      specs: cleanSpecs,
      dimensions: form.dimensions.trim() || undefined,
      weight: form.weight.trim() || undefined,
      warranty: form.warranty.trim() || undefined,
      country: form.country.trim() || undefined,
      sku: form.sku.trim() || undefined,
      inStock: form.inStock,
      isNew: form.isNew,
      isHit: form.isHit,
      hidden: form.hidden,
      rating: Number(form.rating) || 5,
      reviewsCount: Number(form.reviewsCount) || 0,
    });

    // 📝 Логируем изменение товара
    const changes: string[] = [];
    if (product.name !== form.name.trim()) changes.push("название");
    if (product.price !== newPrice) {
      changes.push(
        `цена (${(product.price / 100).toLocaleString("ru-RU")} ₽ → ${(newPrice / 100).toLocaleString("ru-RU")} ₽)`
      );
    }
    if (product.inStock !== form.inStock) {
      changes.push(`наличие (${form.inStock ? "в наличии" : "нет"})`);
    }
    if (product.hidden !== form.hidden) {
      changes.push(`видимость (${form.hidden ? "скрыт" : "показан"})`);
    }

    addHistory({
      action: "update",
      entity: "product",
      entityId: product.id,
      entityName: form.name.trim(),
      description:
        changes.length > 0
          ? `Изменено: ${changes.join(", ")}`
          : "Товар обновлён",
      userName: user?.email ?? "—",
    });

    router.push("/admin/products");
  };

  const handleDelete = () => {
    if (confirm(`Удалить товар «${product.name}»?`)) {
      addHistory({
        action: "delete",
        entity: "product",
        entityId: product.id,
        entityName: product.name,
        description: `Удалён товар «${product.name}»`,
        userName: user?.email ?? "—",
      });
      removeProduct(id);
      router.push("/admin/products");
    }
  };

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Админ-панель", href: "/admin" },
          { label: "Товары", href: "/admin/products" },
          { label: product.name },
        ]}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold">Редактирование</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleChange("hidden", !form.hidden)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition-colors",
              form.hidden
                ? "border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10"
                : "border-border text-text-muted hover:border-accent hover:text-accent-hover"
            )}
          >
            {form.hidden ? (
              <>
                <EyeOff className="h-4 w-4" />
                Скрыт
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" />
                Показан
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm text-text-muted transition-colors hover:border-red-500 hover:text-red-500"
          >
            <Trash2 className="h-4 w-4" />
            Удалить
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Section title="Основное">
          <Field label="Название" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Slug (URL)" required hint="латиница, дефисы">
            <input
              type="text"
              value={form.slug}
              onChange={(e) => handleChange("slug", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Краткое описание" required>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) =>
                handleChange("shortDescription", e.target.value)
              }
              className={inputClass}
            />
          </Field>

          <Field label="Полное описание">
            <textarea
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={4}
              className={cn(inputClass, "resize-none")}
            />
          </Field>
        </Section>

        <Section title="Цена и категория">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Цена, ₽" required>
              <input
                type="number"
                value={form.price}
                onChange={(e) => handleChange("price", e.target.value)}
                step="0.01"
                min="0"
                className={inputClass}
              />
            </Field>

            <Field label="Старая цена, ₽" hint="для скидки">
              <input
                type="number"
                value={form.oldPrice}
                onChange={(e) => handleChange("oldPrice", e.target.value)}
                step="0.01"
                min="0"
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Категория" required>
            <select
              value={form.category}
              onChange={(e) =>
                handleChange("category", e.target.value as CategorySlug)
              }
              className={cn(inputClass, "cursor-pointer")}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Бренд" required>
            <input
              type="text"
              value={form.brand}
              onChange={(e) => handleChange("brand", e.target.value)}
              className={inputClass}
            />
          </Field>
        </Section>

        <Section title="Фото">
          <Field label="URL картинки">
            <input
              type="text"
              value={form.image}
              onChange={(e) => handleChange("image", e.target.value)}
              className={inputClass}
            />
          </Field>

          {form.image && (
            <div className="mt-2">
              <p className="mb-2 text-xs text-text-muted">Превью:</p>
              <div className="h-32 w-32 overflow-hidden rounded-xl border border-border bg-surface-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.image}
                  alt="Превью"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}
        </Section>

        <Section
          title="Характеристики"
          action={
            <button
              type="button"
              onClick={addSpec}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
            >
              <Plus className="h-3.5 w-3.5" />
              Добавить
            </button>
          }
        >
          <div className="space-y-2">
            {specs.map((spec, i) => (
              <div key={i} className="flex gap-2">
                <input
                  type="text"
                  value={spec.label}
                  onChange={(e) => updateSpec(i, "label", e.target.value)}
                  placeholder="Напряжение"
                  className={cn(inputClass, "flex-1")}
                />
                <input
                  type="text"
                  value={spec.value}
                  onChange={(e) => updateSpec(i, "value", e.target.value)}
                  placeholder="48V"
                  className={cn(inputClass, "flex-1")}
                />
                {specs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSpec(i)}
                    aria-label="Удалить"
                    className="rounded-lg p-2 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Section>

        <Section title="Дополнительно">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Габариты">
              <input
                type="text"
                value={form.dimensions}
                onChange={(e) => handleChange("dimensions", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Вес">
              <input
                type="text"
                value={form.weight}
                onChange={(e) => handleChange("weight", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Гарантия">
              <input
                type="text"
                value={form.warranty}
                onChange={(e) => handleChange("warranty", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Страна производства">
              <input
                type="text"
                value={form.country}
                onChange={(e) => handleChange("country", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Артикул (SKU)">
              <input
                type="text"
                value={form.sku}
                onChange={(e) => handleChange("sku", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Рейтинг (0-5)">
              <input
                type="number"
                value={form.rating}
                onChange={(e) => handleChange("rating", e.target.value)}
                step="0.1"
                min="0"
                max="5"
                className={inputClass}
              />
            </Field>

            <Field label="Кол-во отзывов">
              <input
                type="number"
                value={form.reviewsCount}
                onChange={(e) =>
                  handleChange("reviewsCount", e.target.value)
                }
                min="0"
                className={inputClass}
              />
            </Field>
          </div>
        </Section>

        <Section title="Статусы">
          <div className="space-y-3">
            <CheckboxRow
              checked={form.inStock}
              onChange={(v) => handleChange("inStock", v)}
              label="В наличии"
            />
            <CheckboxRow
              checked={form.isNew}
              onChange={(v) => handleChange("isNew", v)}
              label="Новинка (бейдж NEW)"
            />
            <CheckboxRow
              checked={form.isHit}
              onChange={(v) => handleChange("isHit", v)}
              label="Хит продаж (бейдж ХИТ)"
            />
          </div>
        </Section>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            <Save className="h-4 w-4" />
            Сохранить
          </button>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 rounded-xl border border-border px-6 py-3 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
          >
            <X className="h-4 w-4" />
            Отмена
          </Link>
        </div>
      </form>
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted/60 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-text-muted">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
        {hint && (
          <span className="ml-2 font-normal text-text-muted/60">
            ({hint})
          </span>
        )}
      </label>
      {children}
    </div>
  );
}

function CheckboxRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-text">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-accent"
      />
      {label}
    </label>
  );
}