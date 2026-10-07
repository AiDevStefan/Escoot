"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  History as HistoryIcon,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Tag,
  Trash2,
  User,
  Wrench,
  XCircle,
} from "lucide-react";
import {
  useHistory,
  type HistoryAction,
  type HistoryEntity,
  type HistoryEntry,
} from "@/store/history";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button, Card, IconButton, Badge } from "@/components/ui";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

/* ============================================
   Метаданные действий
   ============================================ */

const ACTION_META: Record<
  HistoryAction,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeVariant: "accent" | "green" | "red" | "yellow" | "orange";
  }
> = {
  create: {
    label: "Создание",
    icon: Plus,
    badgeVariant: "green",
  },
  update: {
    label: "Изменение",
    icon: Pencil,
    badgeVariant: "accent",
  },
  delete: {
    label: "Удаление",
    icon: Trash2,
    badgeVariant: "red",
  },
  status_change: {
    label: "Смена статуса",
    icon: CheckCircle2,
    badgeVariant: "orange",
  },
  settings_change: {
    label: "Настройки",
    icon: Settings,
    badgeVariant: "yellow",
  },
};

const ENTITY_META: Record<
  HistoryEntity,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  product: { label: "Товар", icon: Package },
  order: { label: "Заказ", icon: ShoppingCart },
  category: { label: "Категория", icon: FileText },
  promocode: { label: "Промокод", icon: Tag },
  settings: { label: "Настройки", icon: Settings },
  review: { label: "Отзыв", icon: FileText },
  application: { label: "Заявка", icon: Wrench },
  return: { label: "Возврат", icon: AlertCircle },
  user: { label: "Пользователь", icon: User },
};

/* ============================================
   Основной компонент
   ============================================ */

export default function AdminHistoryPage() {
  const entries = useHistory((s) => s.entries);
  const clear = useHistory((s) => s.clear);

  const [query, setQuery] = useState("");
  const [filterEntity, setFilterEntity] = useState<HistoryEntity | "all">(
    "all"
  );
  const [filterAction, setFilterAction] = useState<HistoryAction | "all">(
    "all"
  );

  const filtered = useMemo(() => {
    let result = [...entries];

    if (filterEntity !== "all") {
      result = result.filter((e) => e.entity === filterEntity);
    }
    if (filterAction !== "all") {
      result = result.filter((e) => e.action === filterAction);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          (e.entityName ?? "").toLowerCase().includes(q) ||
          e.userName.toLowerCase().includes(q)
      );
    }

    return result;
  }, [entries, filterEntity, filterAction, query]);

  const counts = useMemo(() => {
    const byEntity: Record<string, number> = { all: entries.length };
    for (const e of entries) {
      byEntity[e.entity] = (byEntity[e.entity] ?? 0) + 1;
    }
    return byEntity;
  }, [entries]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Админ-панель", href: "/admin" },
          { label: "История" },
        ]}
      />

      {/* Заголовок */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">История изменений</h1>
          <p className="text-sm text-text-muted">
            Всего: {entries.length}
            {filtered.length !== entries.length &&
              ` · Показано: ${filtered.length}`}
          </p>
        </div>

        {entries.length > 0 && (
          <Button
            variant="outline"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => {
              if (confirm("Очистить всю историю? Это нельзя отменить.")) {
                clear();
                toast.success("История очищена");
              }
            }}
          >
            Очистить
          </Button>
        )}
      </div>

      {/* Поиск */}
      <div className="relative mb-4 lg:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по описанию, товару, админу..."
          className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
      </div>

      {/* Фильтр: сущность */}
      <div className="mb-3 flex flex-wrap gap-2">
        <FilterButton
          active={filterEntity === "all"}
          onClick={() => setFilterEntity("all")}
          count={counts.all}
        >
          Все
        </FilterButton>
        {(Object.keys(ENTITY_META) as HistoryEntity[]).map((entity) => {
          const count = counts[entity] ?? 0;
          if (count === 0) return null;
          const Icon = ENTITY_META[entity].icon;
          return (
            <FilterButton
              key={entity}
              active={filterEntity === entity}
              onClick={() => setFilterEntity(entity)}
              count={count}
            >
              <Icon className="mr-1 inline h-3 w-3" />
              {ENTITY_META[entity].label}
            </FilterButton>
          );
        })}
      </div>

      {/* Фильтр: действие */}
      <div className="mb-5 flex flex-wrap gap-2">
        <FilterButton
          active={filterAction === "all"}
          onClick={() => setFilterAction("all")}
          count={entries.length}
        >
          Все действия
        </FilterButton>
        {(Object.keys(ACTION_META) as HistoryAction[]).map((action) => {
          const count = entries.filter((e) => e.action === action).length;
          if (count === 0) return null;
          return (
            <FilterButton
              key={action}
              active={filterAction === action}
              onClick={() => setFilterAction(action)}
              count={count}
            >
              {ACTION_META[action].label}
            </FilterButton>
          );
        })}
      </div>

      {/* Список */}
      {filtered.length === 0 ? (
        <Card className="py-20 text-center">
          <HistoryIcon className="mx-auto mb-3 h-12 w-12 text-text-muted/40" />
          <p className="mb-1 text-base font-medium">
            {entries.length === 0 ? "История пуста" : "Ничего не найдено"}
          </p>
          <p className="text-sm text-text-muted">
            {entries.length === 0
              ? "Здесь будут появляться все изменения в админке"
              : "Попробуйте изменить фильтры или поиск"}
          </p>
        </Card>
      ) : (
        <ul className="space-y-2">
          {filtered.map((entry) => (
            <HistoryRow key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </div>
  );
}

/* ============================================
   Строка истории
   ============================================ */

function HistoryRow({ entry }: { entry: HistoryEntry }) {
  const actionMeta = ACTION_META[entry.action];
  const entityMeta = ENTITY_META[entry.entity];
  const ActionIcon = actionMeta.icon;
  const EntityIcon = entityMeta.icon;

  const date = new Date(entry.timestamp);
  const timeLabel = date.toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <li>
      <Card className="flex flex-wrap items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface-2 text-text-muted">
          <EntityIcon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge
              variant={actionMeta.badgeVariant}
              size="xs"
              shape="pill"
              className="gap-1"
            >
              <ActionIcon className="h-3 w-3" />
              {actionMeta.label}
            </Badge>
            <Badge variant="muted" size="xs" shape="pill">
              {entityMeta.label}
            </Badge>
            {entry.entityName && (
              <span className="text-xs font-medium text-text">
                {entry.entityName}
              </span>
            )}
          </div>

          <p className="text-sm text-text">{entry.description}</p>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-muted">
            <span className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {entry.userName}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {timeLabel}
            </span>
          </div>
        </div>
      </Card>
    </li>
  );
}

/* ============================================
   Кнопка фильтра
   ============================================ */

function FilterButton({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "bg-accent text-white"
          : "border border-border bg-surface text-text-muted hover:border-accent hover:text-accent-hover"
      )}
    >
      {children}
      <span
        className={cn(
          "ml-1.5",
          active ? "text-white/70" : "text-text-muted/60"
        )}
      >
        {count}
      </span>
    </button>
  );
}