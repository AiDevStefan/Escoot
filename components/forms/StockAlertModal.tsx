"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Bell, Check } from "lucide-react";
import type { Product } from "@/types/product";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useStockAlerts } from "@/store/stockAlerts";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toasts";

interface StockAlertModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function StockAlertModal({
  product,
  isOpen,
  onClose,
}: StockAlertModalProps) {
  const addAlert = useStockAlerts((s) => s.addAlert);
  const user = useAuth((s) => s.user);

  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Предзаполняем email из аккаунта
  useEffect(() => {
    if (isOpen && user) {
      setEmail(user.email);
    }
    if (!isOpen) {
      setError(null);
      setSubmitted(false);
      setEmail(user?.email ?? "");
    }
  }, [isOpen, user]);

  if (!product) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError("Введите email");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Неверный email");
      return;
    }

    setIsSubmitting(true);

    addAlert({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      productImage: product.images[0] ?? "/placeholder-product.svg",
      email: trimmed,
    });

    setSubmitted(true);
    setIsSubmitting(false);
    toast.success(
      "Сообщим о поступлении",
      "Пришлём уведомление на email и в колокольчик"
    );
  };

  if (submitted) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="Готово!" className="max-w-md">
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
            <Check className="h-7 w-7 text-green-500" strokeWidth={3} />
          </div>
          <h3 className="mb-1.5 text-lg font-bold">Сообщим о поступлении</h3>
          <p className="mb-1 text-sm text-text-muted">
            Как только товар появится, мы отправим уведомление:
          </p>
          <p className="mb-5 text-sm font-medium text-accent-hover">
            {email}
          </p>
          <Button onClick={onClose} className="w-full sm:w-auto">
            Понятно
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Сообщить о поступлении"
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2/50 p-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
            <Image
              src={product.images[0] ?? "/placeholder-product.svg"}
              alt={product.name}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-xs font-medium">
              {product.name}
            </p>
            <p className="mt-0.5 text-[11px] text-red-500">
              Сейчас нет в наличии
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/5 p-3">
          <Bell className="mt-0.5 h-4 w-4 shrink-0 text-accent-hover" />
          <p className="text-xs leading-relaxed text-text-muted">
            Уведомим вас, когда товар появится в наличии. Пришлём
            уведомление в <strong className="text-text">колокольчик</strong>{" "}
            на сайте и на{" "}
            <strong className="text-text">электронную почту</strong>.
          </p>
        </div>

        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder="ivan@example.com"
          required
          autoFocus={!user}
          error={error ?? undefined}
        />

        <div className="flex flex-col gap-2 pt-2 sm:flex-row-reverse">
          <Button
            type="submit"
            loading={isSubmitting}
            leftIcon={<Bell className="h-4 w-4" />}
            className="flex-1"
          >
            Сообщить
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1"
          >
            Отмена
          </Button>
        </div>

        <p className="text-center text-[11px] text-text-muted">
          Нажимая «Сообщить», вы соглашаетесь с{" "}
          <a
            href="/privacy"
            target="_blank"
            className="text-accent-hover underline hover:text-accent"
          >
            политикой конфиденциальности
          </a>
        </p>
      </form>
    </Modal>
  );
}