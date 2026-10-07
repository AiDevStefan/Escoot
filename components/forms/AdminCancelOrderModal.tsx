"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, XCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { useOrders, type Order } from "@/store/orders";
import { useAuth } from "@/store/auth";
import { useHistory } from "@/store/history";
import { formatPrice } from "@/lib/format";
import { toast } from "@/store/toasts";

/** Готовые шаблоны причин — для быстрого выбора */
const QUICK_REASONS = [
  "Клиент передумал",
  "Нет в наличии",
  "Ошибка в цене",
  "Клиент не выходит на связь",
  "Проблема с оплатой",
  "Дубликат заказа",
];

interface AdminCancelOrderModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AdminCancelOrderModal({
  order,
  isOpen,
  onClose,
}: AdminCancelOrderModalProps) {
  const updateStatus = useOrders((s) => s.updateStatus);
  const updateOrder = useOrders((s) => s.updateOrder);
  const user = useAuth((s) => s.user);
  const addHistory = useHistory((s) => s.add);

  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Сброс при закрытии/открытии
  useEffect(() => {
    if (!isOpen) {
      setReason("");
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!order) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = reason.trim();
    if (trimmed.length < 10) {
      setError("Опишите причину — минимум 10 символов");
      return;
    }

    setIsSubmitting(true);

    const oldStatus = order.status;

    // Меняем статус
    updateStatus(order.id, "cancelled");

    // Сохраняем причину в комментарий админа
    const adminComment = order.adminComment
      ? `${order.adminComment}\n\n[Отмена] ${trimmed}`
      : `[Отмена] ${trimmed}`;

    updateOrder(order.id, { adminComment });

    // Логируем
    addHistory({
      action: "status_change",
      entity: "order",
      entityId: order.id,
      entityName: order.customer.fullName,
      description: `Заказ ${order.id} отменён админом. Причина: ${trimmed}`,
      userName: user?.email ?? "—",
    });

    toast.success("Заказ отменён", `Причина сохранена`);

    onClose();
  };

  const handleQuickReason = (text: string) => {
    setReason(text);
    setError(null);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Отмена заказа"
      className="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Предупреждение */}
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <div>
            <p className="text-sm font-bold text-red-500">
              Заказ будет отменён
            </p>
            <p className="mt-1 text-xs leading-relaxed text-red-500/80">
              Заказ <strong className="text-red-500">{order.id}</strong> на
              сумму{" "}
              <strong className="text-red-500">
                {formatPrice(order.total)}
              </strong>{" "}
              для {order.customer.fullName}. Действие можно отменить позже,
              только вернув статус вручную.
            </p>
          </div>
        </div>

        {/* Быстрые шаблоны */}
        <div>
          <p className="mb-2 text-xs font-medium text-text-muted">
            Быстрые причины
          </p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleQuickReason(r)}
                className={
                  reason === r
                    ? "rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-white"
                    : "rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
                }
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Поле причины */}
        <Textarea
          label="Причина отмены"
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Опишите, почему заказ отменяется..."
          rows={4}
          required
          autoFocus
          error={error ?? undefined}
        />

        {/* Кнопки */}
        <div className="flex flex-col gap-2 pt-2 sm:flex-row-reverse">
          <Button
            type="submit"
            variant="danger"
            loading={isSubmitting}
            leftIcon={<XCircle className="h-4 w-4" />}
            className="flex-1"
            disabled={reason.trim().length < 10}
          >
            Отменить заказ
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1"
          >
            Назад
          </Button>
        </div>

        {reason.trim().length > 0 && reason.trim().length < 10 && (
          <p className="text-center text-[11px] text-text-muted">
            Ещё {10 - reason.trim().length} символов до минимума
          </p>
        )}
      </form>
    </Modal>
  );
}