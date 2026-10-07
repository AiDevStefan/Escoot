"use client";

import { useMemo, useState } from "react";
import {
  Check,
  FolderOpen,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useCategories } from "@/store/categories";
import { useProducts } from "@/store/products";
import { useAuth } from "@/store/auth";
import { useHistory } from "@/store/history";
import type { Category, CategorySlug } from "@/types/product";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button, Card, IconButton, Badge } from "@/components/ui";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

export default function AdminCategoriesPage() {
  const categories = useCategories((s) => s.categories);
  const addCategory = useCategories((s) => s.addCategory);
  const updateCategory = useCategories((s) => s.updateCategory);
  const removeCategory = useCategories((s) => s.removeCategory);
  const resetToSeed = useCategories((s) => s.resetToSeed);

  const products = useProducts((s) => s.products);
  const user = useAuth((s) => s.user);
  const addHistory = useHistory((s) => s.add);

  const [editingSlug, setEditingSlug] = useState<CategorySlug | null>(null);
  const [creating, setCreating] = useState(false);

  const productCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const handleDelete = (category: Category) => {
    const count = productCounts[category.slug] ?? 0;
    if (count > 0) {
      toast.error(
        `Нельзя удалить — в категории ${count} товаров`,
        "Сначала перенесите или удалите товары"
      );
      return;
    }
    if (confirm(`Удалить категорию «${category.name}»?`)) {
      removeCategory(category.slug);
      addHistory({
        action: "delete",
        entity: "category",
        entityId: category.slug,
        entityName: category.name,
        description: `Удалена категория «${category.name}»`,
        userName: user?.email ?? "—",
      });
      toast.success("Категория удалена");
    }
  };

  const handleReset = () => {
    if (
      confirm(
        "Сбросить категории к начальным? Ваши изменения будут потеряны."
      )
    ) {
      resetToSeed();
      addHistory({
        action: "update",
        entity: "category",
        description: "Категории сброшены к начальным",
        userName: user?.email ?? "—",
      });
      toast.success("Категории сброшены");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Админ-панель", href: "/admin" },
          { label: "Категории" },
        ]}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Категории</h1>
          <p className="text-sm text-text-muted">
            Всего: {categories.length}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={handleReset}
          >
            Сбросить
          </Button>

          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setCreating(true);
              setEditingSlug(null);
            }}
          >
            Добавить категорию
          </Button>
        </div>
      </div>

      {creating && (
        <CategoryForm
          mode="create"
          onCancel={() => setCreating(false)}
          onSubmit={(data) => {
            const newCat = addCategory(data);
            addHistory({
              action: "create",
              entity: "category",
              entityId: newCat.slug,
              entityName: newCat.name,
              description: `Создана категория «${newCat.name}»`,
              userName: user?.email ?? "—",
            });
            setCreating(false);
            toast.success("Категория создана");
          }}
        />
      )}

      {categories.length === 0 ? (
        <Card className="py-20 text-center">
          <FolderOpen className="mx-auto mb-3 h-12 w-12 text-text-muted/40" />
          <p className="mb-1 text-base font-medium">Категорий нет</p>
          <p className="text-sm text-text-muted">
            Нажмите «Добавить категорию» или «Сбросить»
          </p>
        </Card>
      ) : (
        <ul className="space-y-2">
          {categories.map((category) => {
            const isEditing = editingSlug === category.slug;
            const count = productCounts[category.slug] ?? 0;

            if (isEditing) {
              return (
                <li key={category.slug}>
                  <Card className="border-accent/40">
                    <CategoryForm
                      mode="edit"
                      initial={category}
                      onCancel={() => setEditingSlug(null)}
                      onSubmit={(data) => {
                        const oldName = category.name;
                        updateCategory(category.slug, data);
                        const nameChanged = oldName !== data.name;
                        addHistory({
                          action: "update",
                          entity: "category",
                          entityId: category.slug,
                          entityName: data.name,
                          description: nameChanged
                            ? `Переименована категория «${oldName}» → «${data.name}»`
                            : `Обновлена категория «${data.name}»`,
                          userName: user?.email ?? "—",
                        });
                        setEditingSlug(null);
                        toast.success("Категория обновлена");
                      }}
                    />
                  </Card>
                </li>
              );
            }

            return (
              <li key={category.slug}>
                <Card className="flex flex-wrap items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent/15 text-accent-hover">
                    <FolderOpen className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-text">
                        {category.name}
                      </p>
                      <Badge variant="muted" size="xs" shape="pill">
                        {count} товаров
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-text-muted">
                      <span className="font-mono">{category.slug}</span>
                    </p>
                    {category.description && (
                      <p className="mt-1 line-clamp-1 text-xs text-text-muted">
                        {category.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <IconButton
                      label="Редактировать"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingSlug(category.slug);
                        setCreating(false);
                      }}
                    >
                      <Pencil />
                    </IconButton>

                    <IconButton
                      label={
                        count > 0
                          ? "Нельзя удалить — есть товары"
                          : "Удалить"
                      }
                      size="sm"
                      variant="danger"
                      disabled={count > 0}
                      onClick={() => handleDelete(category)}
                    >
                      <Trash2 />
                    </IconButton>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function CategoryForm({
  mode,
  initial,
  onCancel,
  onSubmit,
}: {
  mode: "create" | "edit";
  initial?: Category;
  onCancel: () => void;
  onSubmit: (data: Omit<Category, "slug">) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "FolderOpen");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Введите название");
      return;
    }
    if (name.trim().length < 2) {
      setError("Минимум 2 символа");
      return;
    }

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      icon: icon.trim() || "FolderOpen",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">
          {mode === "create" ? "Новая категория" : "Редактирование"}
        </h2>
        <IconButton label="Отмена" size="sm" onClick={onCancel}>
          <X />
        </IconButton>
      </div>

      <Input
        label="Название"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Например: Запчасти для колёс"
        required
        autoFocus
        hint={
          mode === "create" && name.trim()
            ? "URL-адрес будет создан автоматически"
            : undefined
        }
      />

      <Textarea
        label="Описание"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Краткое описание категории"
        rows={2}
      />

      <Input
        label="Иконка (Lucide-имя, необязательно)"
        value={icon}
        onChange={(e) => setIcon(e.target.value)}
        placeholder="FolderOpen"
      />

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <Button
          type="submit"
          leftIcon={<Save className="h-4 w-4" />}
          className="flex-1"
        >
          {mode === "create" ? "Создать" : "Сохранить"}
        </Button>
        <Button
          type="button"
          variant="outline"
          leftIcon={<X className="h-4 w-4" />}
          onClick={onCancel}
          className="flex-1"
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}