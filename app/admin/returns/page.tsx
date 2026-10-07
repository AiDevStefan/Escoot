 "use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  XCircle,
} from "lucide-react";
import { useReturns, type ReturnStatus } from "@/store/returns";
import { formatPrice } from "@/lib/format";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

const STATUS_META: Record<
  ReturnStatus,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  }
> = {
  pending: {
    label: "Новый",
    icon: Clock,
    color: "text-yellow-500 bg-yellow-500/10",
  },
  approved: {
    label: "Одобрен",
    icon: CheckCircle2,
    color: "text-green-500 bg-green-500/10",
  },
  rejected: {
    label: "Отклонён",
    icon: XCircle,
    color: "text-red-500 bg-red-500/10",
  },
  refunded: {
    label: "Возвращены деньги",
    icon: RotateCcw,
    color: "text-accent-hover bg-accent/15",
  },
};

const FILTERS: { value: ReturnStatus | "all"; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "pending", label: "Новые" },
  { value: "approved", label: "Одобрены" },
  { value: "rejected", label: "Отклонены" },
  { value: "refunded", label: "Возвращены" },
];

export default function AdminReturnsPage() {
  const returns = useReturns((s) => s.returns);
  const updateStatus = useReturns((s) => s.updateStatus);
  const remove = useReturns((s) => s.remove);

  const [filter, setFilter] = useState<ReturnStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [comments, setComments] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    let result = [...returns];

    if (filter !== "all") {
      result = result.filter((r) => r.status === filter);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (r) =>
          r.id.toLowerCase().includes(q) ||
          r.orderId.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q) ||
          r.customerPhone.toLowerCase().includes(q)
      );
    }

    return result;
  }, [returns, filter, query]);

  const counts = useMemo(() => {
    const result: Record<ReturnStatus | "all", number> = {
      all: returns.length,
      pending: 0,
      approved: 0,
      rejected: 0,
      refunded: 0,
    };
    for (const r of returns) {
      result[r.status] = (result[r.status] ?? 0) + 1;
    }
    return result;
  }, [returns]);

  const handleStatus = (
    id: string,
    status: ReturnStatus,
    comment?: string
  ) => {
    updateStatus(id, status, comment);
    toast.success(`Статус: ${STATUS_META[status].label}`);
  };

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Админ-панель", href: "/admin" },
          { label: "Возвраты" },
        ]}
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold">Возвраты</h1>
        <p className="text-sm text-text-muted">Всего: {returns.length}</p>
      </div>

      <div className="relative mb-4 lg:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по номеру, заказу, клиенту..."
          className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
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

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface py-20 text-center">
          <RotateCcw className="mx-auto mb-3 h-12 w-12 text-text-muted/40" />
          <p className="mb-1 text-base font-medium">
            {returns.length === 0
              ? "Возвратов пока нет"
              : "Ничего не найдено"}
          </p>
          <p className="text-sm text-text-muted">
            {returns.length === 0
              ? "Возвраты появятся здесь после запросов клиентов"
              : "Попробуйте изменить фильтры или поиск"}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((ret) => {
            const meta = STATUS_META[ret.status];
            const Icon = meta.icon;
            const date = new Date(ret.createdAt).toLocaleDateString("ru-RU", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <li
                key={ret.id}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm font-bold text-accent-hover">
                    {ret.id}
                  </span>
                  <span className="text-xs text-text-muted">
                    Заказ:{" "}
                    <span className="font-mono text-text">{ret.orderId}</span>
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                      meta.color
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    {meta.label}
                  </span>
                  <span className="ml-auto text-xs text-text-muted">
                    {date}
                  </span>
                </div>

                <div className="mb-3 grid gap-2 rounded-md border border-border bg-surface-2/30 p-3 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-text-muted">Клиент: </span>
                    <span className="font-medium">{ret.customerName}</span>
                  </div>
                  <div>
                    <span className="text-text-muted">Телефон: </span>
                    <a
                      href={`tel:${ret.customerPhone}`}
                      className="font-medium text-accent-hover hover:underline"
                    >
                      {ret.customerPhone}
                    </a>
                  </div>
                  <div>
                    <span className="text-text-muted">Email: </span>
                    <a
                      href={`mailto:${ret.customerEmail}`}
                      className="font-medium text-accent-hover hover:underline"
                    >
                      {ret.customerEmail}
                    </a>
                  </div>
                  <div>
                    <span className="text-text-muted">Сумма: </span>
                    <span className="font-mono font-bold">
                      {formatPrice(ret.refundAmount)}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-text-muted">
                    Причина возврата
                  </h3>
                  <p className="text-sm text-text">{ret.reason}</p>
                </div>

                {ret.items.length > 0 && (
                  <div className="mb-3">
                    <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-text-muted">
                      Товары
                    </h3>
                    <ul className="space-y-1">
                      {ret.items.map((item) => (
                        <li
                          key={item.product.id}
                          className="flex items-center gap-2 text-xs"
                        >
                          <span className="text-text-muted">
                            {item.quantity} ×{" "}
                          </span>
                          <span className="text-text">
                            {item.product.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {ret.adminComment && (
                  <div className="mb-3 rounded-md border border-border bg-surface-2/30 p-3">
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-text-muted">
                      Комментарий админа
                    </p>
                    <p className="text-xs text-text">{ret.adminComment}</p>
                  </div>
                )}

                {ret.status !== "refunded" && ret.status !== "rejected" && (
                  <div className="mb-3">
                    <textarea
                      value={comments[ret.id] ?? ""}
                      onChange={(e) =>
                        setComments((prev) => ({
                          ...prev,
                          [ret.id]: e.target.value,
                        }))
                      }
                      placeholder="Комментарий к решению (необязательно)..."
                      rows={2}
                      className="w-full resize-none rounded-md border border-border bg-surface px-3 py-2 text-xs text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none"
                    />
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {ret.status === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleStatus(
                            ret.id,
                            "approved",
                            comments[ret.id]
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-md bg-green-500 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-green-600"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Одобрить
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleStatus(
                            ret.id,
                            "rejected",
                            comments[ret.id]
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-md bg-red-500 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-600"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Отклонить
                      </button>
                    </>
                  )}

                  {ret.status === "approved" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleStatus(
                          ret.id,
                          "refunded",
                          comments[ret.id]
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-accent-hover"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Деньги возвращены
                    </button>
                  )}

                  {(ret.status === "refunded" ||
                    ret.status === "rejected") && (
                    <span className="text-xs text-text-muted">
                      Возврат закрыт
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Удалить возврат ${ret.id}?`)) {
                        remove(ret.id);
                        toast.success("Возврат удалён");
                      }
                    }}
                    className="ml-auto rounded-md p-1.5 text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                    aria-label="Удалить"
                  >
                    <XCircle className="h-4 w-4" />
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
