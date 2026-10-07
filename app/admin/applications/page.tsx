 "use client";

import { useState } from "react";
import {
  Check,
  Clock,
  Phone,
  Trash2,
  X,
  Wrench,
  Circle,
  CircleCheck,
  CircleX,
} from "lucide-react";
import {
  useApplications,
  type ApplicationStatus,
} from "@/store/applications";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

const STATUS_META: Record<
  ApplicationStatus,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  }
> = {
  new: {
    label: "Новая",
    icon: Circle,
    color: "text-yellow-500 bg-yellow-500/10",
  },
  in_progress: {
    label: "В работе",
    icon: Clock,
    color: "text-accent-hover bg-accent/15",
  },
  done: {
    label: "Выполнена",
    icon: CircleCheck,
    color: "text-green-500 bg-green-500/10",
  },
  cancelled: {
    label: "Отменена",
    icon: CircleX,
    color: "text-red-500 bg-red-500/10",
  },
};

const FILTERS: { value: ApplicationStatus | "all"; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "new", label: "Новые" },
  { value: "in_progress", label: "В работе" },
  { value: "done", label: "Выполнены" },
  { value: "cancelled", label: "Отменены" },
];

export default function AdminApplicationsPage() {
  const applications = useApplications((s) => s.applications);
  const updateStatus = useApplications((s) => s.updateStatus);
  const remove = useApplications((s) => s.remove);
  const clear = useApplications((s) => s.clear);
  const [filter, setFilter] = useState<ApplicationStatus | "all">("all");

  const filtered = applications.filter(
    (a) => filter === "all" || a.status === filter
  );

  const counts = {
    all: applications.length,
    new: applications.filter((a) => a.status === "new").length,
    in_progress: applications.filter((a) => a.status === "in_progress").length,
    done: applications.filter((a) => a.status === "done").length,
    cancelled: applications.filter((a) => a.status === "cancelled").length,
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[{ label: "Админ-панель" }, { label: "Заявки на ремонт" }]}
      />

      {/* Заголовок */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Заявки на ремонт</h1>
          <p className="text-sm text-text-muted">
            {applications.length > 0
              ? `Всего: ${applications.length}`
              : "Пока нет заявок"}
          </p>
        </div>
        {applications.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (confirm("Удалить все заявки?")) clear();
            }}
            className="rounded-lg border border-border px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-red-500 hover:text-red-500"
          >
            Очистить всё
          </button>
        )}
      </div>

      {/* Фильтры */}
      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const isActive = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "bg-accent text-white"
                  : "border border-border bg-surface text-text-muted hover:border-accent hover:text-accent-hover"
              )}
            >
              {f.label}
              <span
                className={cn(
                  "ml-1.5",
                  isActive ? "text-white/70" : "text-text-muted/60"
                )}
              >
                {counts[f.value]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Список */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface py-20 text-center">
          <Wrench className="mb-4 h-12 w-12 text-text-muted/40" />
          <p className="mb-1 text-lg font-medium">
            {applications.length === 0
              ? "Заявок пока нет"
              : "В этом фильтре нет заявок"}
          </p>
          <p className="text-sm text-text-muted">
            {applications.length === 0
              ? "Заявки появятся здесь, когда клиенты отправят их через форму"
              : "Попробуйте другой фильтр"}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((app) => {
            const meta = STATUS_META[app.status];
            const Icon = meta.icon;
            const date = new Date(app.createdAt).toLocaleDateString("ru-RU", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <li
                key={app.id}
                className="overflow-hidden rounded-2xl border border-border bg-surface"
              >
                {/* Шапка */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-2/50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-accent-hover">
                      {app.id}
                    </span>
                    <span className="text-xs text-text-muted">{date}</span>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                      meta.color
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {meta.label}
                  </span>
                </div>

                {/* Данные */}
                <div className="space-y-3 p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-text-muted">
                        Имя
                      </p>
                      <p className="text-sm font-medium text-text">
                        {app.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-text-muted">
                        Телефон
                      </p>
                      <a
                        href={`tel:${app.phone}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-hover transition-colors hover:text-accent"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {app.phone}
                      </a>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-text-muted">
                      Модель самоката
                    </p>
                    <p className="text-sm font-medium text-text">
                      {app.scooterModel}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-text-muted">
                      Описание проблемы
                    </p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-muted">
                      {app.problem}
                    </p>
                  </div>
                </div>

                {/* Действия */}
                <div className="flex flex-wrap items-center gap-2 border-t border-border bg-surface-2/30 px-4 py-3">
                  {app.status !== "in_progress" && app.status !== "done" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(app.id, "in_progress")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      В работу
                    </button>
                  )}

                  {app.status !== "done" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(app.id, "done")}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-green-500/15 px-3 py-1.5 text-xs font-medium text-green-500 transition-colors hover:bg-green-500 hover:text-white"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Выполнена
                    </button>
                  )}

                  {app.status !== "cancelled" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(app.id, "cancelled")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-red-500 hover:text-red-500"
                    >
                      <X className="h-3.5 w-3.5" />
                      Отменить
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Удалить заявку ${app.id}?`))
                        remove(app.id);
                    }}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg p-1.5 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                    aria-label="Удалить"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
