"use client";

import { useState } from "react";
import {
  Calendar,
  Copy,
  Plus,
  Percent,
  Tag,
  Trash2,
  Truck,
  Power,
  X,
} from "lucide-react";
import { usePromocodes, type DiscountType } from "@/store/promocodes";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Badge } from "@/components/ui/Badge";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

const TYPE_LABELS: Record<
  DiscountType,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  percent: { label: "Процент", icon: Percent },
  fixed: { label: "Фикс. сумма", icon: Tag },
  free_shipping: { label: "Бесплатная доставка", icon: Truck },
};

export default function AdminPromocodesPage() {
  const promocodes = usePromocodes((s) => s.promocodes);
  const addPromocode = usePromocodes((s) => s.addPromocode);
  const removePromocode = usePromocodes((s) => s.removePromocode);
  const toggleActive = usePromocodes((s) => s.toggleActive);

  const [formOpen, setFormOpen] = useState(false);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Админ-панель", href: "/admin" },
          { label: "Промокоды" },
        ]}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Промокоды</h1>
          <p className="text-sm text-text-muted">
            Всего: {promocodes.length}
          </p>
        </div>
        <Button
          onClick={() => setFormOpen(true)}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          Создать промокод
        </Button>
      </div>

      {formOpen && (
        <PromocodeForm
          onClose={() => setFormOpen(false)}
          onSubmit={(data) => {
            addPromocode(data);
            setFormOpen(false);
            toast.success("Промокод создан");
          }}
        />
      )}

      {promocodes.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface py-20 text-center">
          <Tag className="mx-auto mb-3 h-12 w-12 text-text-muted/40" />
          <p className="mb-1 text-base font-medium">Промокодов пока нет</p>
          <p className="text-sm text-text-muted">
            Создайте первый, чтобы дать скидку клиентам
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {promocodes.map((promo) => {
            const TypeIcon = TYPE_LABELS[promo.type].icon;
            const isExpired = new Date(promo.expiresAt) < new Date();
            const isExhausted =
              promo.usageLimit > 0 && promo.usageCount >= promo.usageLimit;
            const status = !promo.isActive
              ? "disabled"
              : isExpired
              ? "expired"
              : isExhausted
              ? "exhausted"
              : "active";

            // Форматирование значения — с учётом типа
            const valueLabel =
              promo.type === "percent"
                ? `−${promo.value}%`
                : promo.type === "fixed"
                ? `−${(promo.value / 100).toLocaleString("ru-RU")} ₽`
                : "Бесплатная доставка";

            return (
              <li
                key={promo.id}
                className="rounded-2xl border border-border bg-surface p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-hover">
                      <TypeIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-lg font-bold text-accent-hover">
                          {promo.code}
                        </span>
                        <IconButton
                          label="Скопировать код"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(promo.code);
                            toast.success("Код скопирован");
                          }}
                        >
                          <Copy />
                        </IconButton>
                      </div>
                      <p className="mt-1 text-xs text-text-muted">
                        {TYPE_LABELS[promo.type].label}:{" "}
                        <strong className="text-text">{valueLabel}</strong>
                      </p>
                      <p className="mt-0.5 text-xs text-text-muted">
                        Мин. заказ:{" "}
                        {(promo.minOrderAmount / 100).toLocaleString("ru-RU")} ₽
                        {" · "}
                        Использован: {promo.usageCount}
                        {promo.usageLimit > 0 && ` из ${promo.usageLimit}`}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-text-muted">
                        <Calendar className="h-3 w-3" />
                        До{" "}
                        {new Date(promo.expiresAt).toLocaleDateString("ru-RU")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusBadge status={status} />

                    <IconButton
                      label={promo.isActive ? "Отключить" : "Включить"}
                      size="sm"
                      onClick={() => toggleActive(promo.id)}
                    >
                      {promo.isActive ? <X /> : <Power />}
                    </IconButton>

                    <IconButton
                      label="Удалить"
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        if (confirm(`Удалить промокод ${promo.code}?`)) {
                          removePromocode(promo.id);
                          toast.success("Промокод удалён");
                        }
                      }}
                    >
                      <Trash2 />
                    </IconButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: "active" | "disabled" | "expired" | "exhausted";
}) {
  const map = {
    active: { label: "Активен", variant: "green" as const },
    disabled: { label: "Отключён", variant: "muted" as const },
    expired: { label: "Истёк", variant: "red" as const },
    exhausted: { label: "Исчерпан", variant: "red" as const },
  };

  return (
    <Badge variant={map[status].variant} size="sm" shape="pill">
      {map[status].label}
    </Badge>
  );
}

/* ============================================
   Форма создания промокода
   ============================================ */
function PromocodeForm({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (data: {
    code: string;
    type: DiscountType;
    value: number;
    minOrderAmount: number;
    expiresAt: string;
    usageLimit: number;
  }) => void;
}) {
  const [code, setCode] = useState("");
  const [type, setType] = useState<DiscountType>("percent");
  const [value, setValue] = useState("");
  const [minOrder, setMinOrder] = useState("");
  const [days, setDays] = useState("30");
  const [limit, setLimit] = useState("0");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!code.trim()) {
      setError("Введите код промокода");
      return;
    }
    if (type !== "free_shipping" && (!value || Number(value) <= 0)) {
      setError("Введите значение скидки больше 0");
      return;
    }

    // Валидация процента: не больше 100
    if (type === "percent") {
      const v = Number(value);
      if (v > 100) {
        setError("Процент не может быть больше 100");
        return;
      }
      if (v < 1) {
        setError("Процент должен быть минимум 1");
        return;
      }
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + Number(days));

    // ВАЖНО:
    // - percent: value = проценты (10 = 10%)
    // - fixed: value = КОПЕЙКИ (50000 = 500 ₽)
    let normalizedValue: number;
    if (type === "percent") {
      normalizedValue = Number(value); // 10 = 10%
    } else if (type === "fixed") {
      normalizedValue = Number(value) * 100; // 500 ₽ → 50000 копеек
    } else {
      normalizedValue = 0;
    }

    onSubmit({
      code: code.trim().toUpperCase(),
      type,
      value: normalizedValue,
      minOrderAmount: (Number(minOrder) || 0) * 100,
      expiresAt: expiresAt.toISOString(),
      usageLimit: Number(limit) || 0,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 space-y-4 rounded-2xl border border-border bg-surface p-5"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">Новый промокод</h2>
        <IconButton label="Закрыть" size="sm" onClick={onClose}>
          <X />
        </IconButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-text-muted">
            Код
          </span>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="SALE10"
            required
            className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-text-muted">
            Тип скидки
          </span>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value as DiscountType);
              setValue("");
            }}
            className="w-full cursor-pointer rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          >
            <option value="percent">Процент (%)</option>
            <option value="fixed">Фиксированная сумма (₽)</option>
            <option value="free_shipping">Бесплатная доставка</option>
          </select>
        </label>

        {type === "percent" && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-text-muted">
              Процент скидки
            </span>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="10"
              required
              min="1"
              max="100"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </label>
        )}

        {type === "fixed" && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-text-muted">
              Сумма скидки (₽)
            </span>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="500"
              required
              min="1"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </label>
        )}

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-text-muted">
            Мин. сумма заказа (₽)
          </span>
          <input
            type="number"
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value)}
            placeholder="0"
            min="0"
            className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-text-muted">
            Срок действия (дней)
          </span>
          <input
            type="number"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            required
            min="1"
            className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-text-muted">
            Лимит использований (0 = без лимита)
          </span>
          <input
            type="number"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            min="0"
            className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </label>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit">Создать</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Отмена
        </Button>
      </div>
    </form>
  );
}