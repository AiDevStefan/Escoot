 "use client";

import { use } from "react";
import Link from "next/link";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";
import { useOrders } from "@/store/orders";
import { formatPrice } from "@/lib/format";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export default function PaymentPage({ params }: PageProps) {
  const { orderId } = use(params);
  const order = useOrders((s) => s.orders.find((o) => o.id === orderId));

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Мои заказы", href: "/orders" },
            { label: "Оплата" },
          ]}
        />
        <div className="py-20 text-center">
          <h1 className="mb-3 text-2xl font-bold">Заказ не найден</h1>
          <p className="mb-6 text-text-muted">
            Возможно, заказ был удалён или ссылка устарела
          </p>
          <Link
            href="/orders"
            className="inline-block rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            Мои заказы
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Мои заказы", href: "/orders" },
          { label: "Оплата" },
        ]}
      />

      <h1 className="mb-2 text-2xl font-bold">Оплата заказа</h1>
      <p className="mb-6 text-sm text-text-muted">
        Заказ{" "}
        <span className="font-mono font-bold text-accent-hover">{order.id}</span>
      </p>

      <div className="mb-6 rounded-2xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-text-muted">К оплате</span>
          <span className="font-mono text-3xl font-bold">
            {formatPrice(order.total)}
          </span>
        </div>

        <div className="mb-6 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between text-text-muted">
            <span>Получатель</span>
            <span className="text-text">{order.customer.fullName}</span>
          </div>
          <div className="flex justify-between text-text-muted">
            <span>Телефон</span>
            <span className="text-text">{order.customer.phone}</span>
          </div>
          <div className="flex justify-between text-text-muted">
            <span>Адрес</span>
            <span className="text-right text-text">
              {order.customer.city}, {order.customer.address}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            alert(
              "Здесь будет интеграция с ЮKassa.\n\n" +
                "Пока — это заглушка. ЮKassa подключим после регистрации ИП/самозанятости."
            )
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3.5 text-base font-bold text-white transition-colors hover:bg-accent-hover"
        >
          <CreditCard className="h-5 w-5" />
          Перейти к оплате
        </button>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-text-muted">
          <Lock className="h-3 w-3" />
          Безопасная оплата через ЮKassa
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-sm font-bold">Что дальше?</h2>
        <ul className="space-y-2 text-sm text-text-muted">
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-hover" />
            <span>
              После оплаты мы отправим чек на email{" "}
              <span className="text-text">{order.customer.email}</span>
            </span>
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-hover" />
            <span>Соберём и отправим заказ в течение 1-2 рабочих дней</span>
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-hover" />
            <span>
              Отследить статус можно в разделе{" "}
              <Link href="/orders" className="text-accent-hover underline">
                «Мои заказы»
              </Link>
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
