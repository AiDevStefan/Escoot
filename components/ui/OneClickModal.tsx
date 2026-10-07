 "use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/store/auth";
import { useOrders } from "@/store/orders";
import { toast } from "@/store/toasts";
import { Modal } from "./Modal";
import { Input } from "./Input";
import { Checkbox } from "./Checkbox";
import { cn } from "@/lib/utils";

const oneClickSchema = z.object({
  fullName: z
    .string()
    .min(3, "Минимум 3 символа")
    .regex(/^[А-Яа-яЁёA-Za-z\s-]+$/, "Только буквы, пробелы и дефис"),

  phone: z
    .string()
    .min(1, "Введите телефон")
    .regex(
      /^(\+7|8)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}$/,
      "Неверный формат телефона"
    ),

  email: z.string().email("Неверный email"),

  city: z.string().min(2, "Минимум 2 символа"),

  address: z.string().min(5, "Минимум 5 символов"),

  consent: z.literal(true, {
    message: "Необходимо согласие на обработку ПД",
  }),
});

type OneClickFormData = z.infer<typeof oneClickSchema>;

interface OneClickModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function OneClickModal({
  product,
  isOpen,
  onClose,
}: OneClickModalProps) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const addOrder = useOrders((s) => s.addOrder);
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    reset,
  } = useForm<OneClickFormData>({
    resolver: zodResolver(oneClickSchema),
    defaultValues: {
      fullName: user?.name ?? "",
      phone: "",
      email: user?.email ?? "",
      city: "",
      address: "",
      consent: undefined,
    },
  });

  const consentChecked = watch("consent");

  if (!product) return null;

  const handleClose = () => {
    reset();
    setSubmitted(false);
    setOrderId("");
    onClose();
  };

  const onSubmit = (data: OneClickFormData) => {
    const order = addOrder(
      {
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
        city: data.city,
        address: data.address,
        comment: "Покупка в 1 клик",
      },
      [{ product, quantity: 1 }],
      product.price
    );
    setOrderId(order.id);
    setSubmitted(true);
    toast.success("Заказ оформлен!", `Номер: ${order.id}`);
  };

  // Если не залогинен — просим войти
  if (!user) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} title="Купить в 1 клик">
        <div className="py-4 text-center">
          <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-text-muted/40" />
          <p className="mb-4 text-sm text-text-muted">
            Войдите в аккаунт, чтобы купить в 1 клик
          </p>
          <Link
            href="/"
            onClick={handleClose}
            className="inline-block rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            На главную (войти через иконку профиля)
          </Link>
        </div>
      </Modal>
    );
  }

  // Успех
  if (submitted) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} title="Заказ оформлен">
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
            <Check className="h-7 w-7 text-green-500" strokeWidth={3} />
          </div>
          <h3 className="mb-1.5 text-lg font-bold">Заказ оформлен!</h3>
          <p className="mb-1 text-sm text-text-muted">
            Номер:{" "}
            <span className="font-mono font-bold text-accent-hover">
              {orderId}
            </span>
          </p>
          <p className="mb-6 text-sm text-text-muted">
            Перейдите к оплате или свяжитесь с нами
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                handleClose();
                router.push(`/payment/${orderId}`);
              }}
              className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
            >
              Перейти к оплате
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
            >
              Закрыть
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Купить в 1 клик">
      <div className="space-y-4">
        {/* Товар */}
        <div className="flex gap-3 rounded-xl border border-border bg-surface-2 p-3">
          <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-bg">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <p className="line-clamp-2 text-sm font-medium">
              {product.name}
            </p>
            <p className="mt-1 font-mono text-sm font-bold">
              {formatPrice(product.price)}
            </p>
          </div>
        </div>

        {/* Форма */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="ФИО"
            placeholder="Иванов Иван Иванович"
            required
            error={errors.fullName?.message}
            {...register("fullName")}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Телефон"
              type="tel"
              placeholder="+7 (999) 123-45-67"
              required
              error={errors.phone?.message}
              {...register("phone")}
            />
            <Input
              label="Email"
              type="email"
              placeholder="ivan@example.com"
              required
              error={errors.email?.message}
              {...register("email")}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Город"
              placeholder="Москва"
              required
              error={errors.city?.message}
              {...register("city")}
            />
            <Input
              label="Адрес"
              placeholder="ул. Примерная, д. 1"
              required
              error={errors.address?.message}
              {...register("address")}
            />
          </div>

          <Checkbox
            label={
              <>
                Согласен на обработку персональных данных в соответствии с{" "}
                <Link
                  href="/privacy"
                  target="_blank"
                  className="text-accent-hover underline hover:text-accent"
                >
                  Политикой конфиденциальности
                </Link>
              </>
            }
            error={errors.consent?.message}
            {...register("consent")}
          />

          <button
            type="submit"
            disabled={isSubmitting || !consentChecked}
            className={cn(
              "w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover",
              "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
            )}
          >
            {isSubmitting ? "Оформляем..." : "Заказать"}
          </button>

          {!consentChecked && (
            <p className="text-center text-[11px] text-text-muted">
              Для заказа нужно согласие на обработку ПД
            </p>
          )}
        </form>
      </div>
    </Modal>
  );
}
