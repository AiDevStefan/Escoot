 "use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Check, RotateCcw } from "lucide-react";
import type { Order } from "@/store/orders";
import { returnSchema, type ReturnFormData } from "@/lib/validation";
import { useReturns } from "@/store/returns";
import { useOrders } from "@/store/orders";
import { formatPrice } from "@/lib/format";
import { toast } from "@/store/toasts";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { Checkbox } from "@/components/ui/Checkbox";

interface ReturnModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ReturnModal({ order, isOpen, onClose }: ReturnModalProps) {
  const addReturn = useReturns((s) => s.addReturn);
  const updateOrder = useOrders((s) => s.updateOrder);
  const [submitted, setSubmitted] = useState(false);
  const [returnId, setReturnId] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    reset,
  } = useForm<ReturnFormData>({
    resolver: zodResolver(returnSchema),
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
    setReturnId("");
    onClose();
  };

  const onSubmit = (data: ReturnFormData) => {
    // Создаём возврат
    const newReturn = addReturn({
      orderId: order.id,
      customerName: order.customer.fullName,
      customerPhone: order.customer.phone,
      customerEmail: order.customer.email,
      items: order.items,
      reason: data.reason,
      refundAmount: order.total,
    });

    // Обновляем статус заказа на "returned"
    updateOrder(order.id, { status: "returned" });

    setReturnId(newReturn.id);
    setSubmitted(true);
    toast.success("Запрос на возврат отправлен", `Номер: ${newReturn.id}`);
  };

  // Успех
  if (submitted) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} title="Запрос отправлен">
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
            <Check className="h-7 w-7 text-green-500" strokeWidth={3} />
          </div>
          <h3 className="mb-1.5 text-lg font-bold">Заявка на возврат создана!</h3>
          <p className="mb-1 text-sm text-text-muted">
            Номер:{" "}
            <span className="font-mono font-bold text-accent-hover">
              {returnId}
            </span>
          </p>
          <p className="mb-6 text-sm text-text-muted">
            Менеджер свяжется с вами в течение 24 часов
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
    <Modal isOpen={isOpen} onClose={handleClose} title="Запросить возврат">
      <div className="space-y-4">
        {/* Информация о заказе */}
        <div className="rounded-lg border border-border bg-surface-2/30 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-accent-hover">
              {order.id}
            </span>
            <span className="font-mono text-sm font-bold">
              {formatPrice(order.total)}
            </span>
          </div>
          <p className="text-xs text-text-muted">
            {order.items.length} товаров · {order.customer.city},{" "}
            {order.customer.address}
          </p>
        </div>

        {/* Товары */}
        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
            Товары к возврату
          </h3>
          <ul className="max-h-48 space-y-2 overflow-y-auto">
            {order.items.map((item) => (
              <li
                key={item.product.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-surface p-2"
              >
                <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-md bg-surface-2">
                  <Image
                    src={item.product.images[0] ?? "/placeholder-product.svg"}
                    alt={item.product.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">
                    {item.product.name}
                  </p>
                  <p className="text-[10px] text-text-muted">
                    {item.quantity} × {formatPrice(item.product.price)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Инфо про возврат */}
        <div className="flex items-start gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-xs text-yellow-500">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>
            Возврат возможен в течение <strong>14 дней</strong> с момента
            получения. Товар должен быть в оригинальной упаковке.
          </p>
        </div>

        {/* Форма */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Textarea
            label="Причина возврата"
            placeholder="Опишите, почему хотите вернуть товар (минимум 10 символов)..."
            rows={4}
            required
            error={errors.reason?.message}
            {...register("reason")}
          />

          <Checkbox
            label={
              <>
                Я подтверждаю, что товар не использовался и находится в
                оригинальной упаковке. Ознакомлен(а) с{" "}
                <Link
                  href="/returns"
                  target="_blank"
                  className="text-accent-hover underline hover:text-accent"
                >
                  правилами возврата
                </Link>
              </>
            }
            error={errors.consent?.message}
            {...register("consent")}
          />

          <button
            type="submit"
            disabled={isSubmitting || !consentChecked}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-accent py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
          >
            <RotateCcw className="h-4 w-4" />
            {isSubmitting ? "Отправляем..." : "Отправить запрос"}
          </button>

          {!consentChecked && (
            <p className="text-center text-[11px] text-text-muted">
              Для отправки нужно подтверждение
            </p>
          )}
        </form>
      </div>
    </Modal>
  );
}
