"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, XCircle } from "lucide-react";
import type { Order } from "@/store/orders";
import { cancelSchema, type CancelFormData } from "@/lib/validation";
import { useOrders } from "@/store/orders";
import { toast } from "@/store/toasts";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { Checkbox } from "@/components/ui/Checkbox";

interface CancelModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CancelModal({ order, isOpen, onClose }: CancelModalProps) {
  const updateOrder = useOrders((s) => s.updateOrder);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    reset,
  } = useForm<CancelFormData>({
    resolver: zodResolver(cancelSchema),
    defaultValues: {
      reason: "",
      consent: undefined,
    },
  });

  const consentChecked = watch("consent");

  if (!order) return null;

  const handleClose = () => {
    reset();
    setSubmitted(false);
    onClose();
  };

  const onSubmit = (data: CancelFormData) => {
    updateOrder(order.id, {
      status: "cancelled",
      adminComment: data.reason
        ? `Причина отмены клиентом: ${data.reason}`
        : "Отменён клиентом",
    });
    setSubmitted(true);
    toast.success("Заказ отменён");
  };

  if (submitted) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} title="Заказ отменён">
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/20">
            <XCircle className="h-7 w-7 text-red-500" strokeWidth={3} />
          </div>
          <h3 className="mb-1.5 text-lg font-bold">Заказ отменён</h3>
          <p className="mb-6 text-sm text-text-muted">
            Заказ{" "}
            <span className="font-mono font-bold text-accent-hover">
              {order.id}
            </span>{" "}
            успешно отменён
          </p>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md bg-accent px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            Понятно
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Отменить заказ">
      <div className="space-y-4">
        <div className="rounded-md border border-border bg-surface-2/30 p-3">
          <div className="mb-1 flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-accent-hover">
              {order.id}
            </span>
            <span className="font-mono text-sm font-bold">
              {(order.total / 100).toLocaleString("ru-RU")} ₽
            </span>
          </div>
          <p className="text-xs text-text-muted">
            {order.items.length} товаров
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-md border border-yellow-500/30 bg-yellow-500/10 p-3 text-xs text-yellow-500">
          <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>
            После отмены заказ <strong>нельзя восстановить</strong>. Если товар
            уже отправлен — свяжитесь с нами для возврата.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Textarea
            label="Причина отмены (опционально)"
            placeholder="Почему решили отменить заказ?"
            rows={3}
            error={errors.reason?.message}
            {...register("reason")}
          />

          <Checkbox
            label={
              <>
                Я подтверждаю отмену заказа. С{" "}
                <Link
                  href="/returns"
                  target="_blank"
                  className="text-accent-hover underline hover:text-accent"
                >
                  правилами возврата
                </Link>{" "}
                ознакомлен(а)
              </>
            }
            error={errors.consent?.message}
            {...register("consent")}
          />

          <button
            type="submit"
            disabled={isSubmitting || !consentChecked}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-red-500 py-3 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
          >
            <XCircle className="h-4 w-4" />
            {isSubmitting ? "Отменяем..." : "Отменить заказ"}
          </button>

          {!consentChecked && (
            <p className="text-center text-[11px] text-text-muted">
              Для отмены нужно подтверждение
            </p>
          )}
        </form>
      </div>
    </Modal>
  );
}