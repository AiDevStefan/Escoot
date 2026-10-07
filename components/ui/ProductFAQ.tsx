"use client";

import { ChevronDown, HelpCircle, MessageCircle, Phone } from "lucide-react";
import type { Product } from "@/types/product";
import { Modal } from "./Modal";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface ProductFAQModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

interface FAQItem {
  question: string;
  answer: string;
}

function generateFAQ(product: Product): FAQItem[] {
  const faq: FAQItem[] = [];

  faq.push({
    question: "Сколько стоит доставка?",
    answer:
      "Доставка по РФ — 2-5 рабочих дней. Стоимость рассчитывается при оформлении заказа в зависимости от региона. При заказе от 50 000 ₽ — бесплатно.",
  });

  faq.push({
    question: "Как оплатить заказ?",
    answer:
      "Оплата банковской картой (Visa, Mastercard, МИР), через СБП (Система быстрых платежей) или ЮMoney. Все платежи защищены.",
  });

  faq.push({
    question: "Можно ли вернуть товар?",
    answer:
      "Да, возврат в течение 14 дней с момента получения. Товар должен быть в оригинальной упаковке. Подробнее — в публичной оферте.",
  });

  faq.push({
    question: "Какая гарантия на товар?",
    answer: `Гарантия ${product.warranty ?? "12 месяцев"} на все товары. При обнаружении брака — бесплатный ремонт или замена.`,
  });

  if (product.brand) {
    faq.push({
      question: `Это оригинальный ${product.brand}?`,
      answer: `Да, мы работаем только с проверенными поставщиками. Все товары ${product.brand} — оригинальные, с гарантией.`,
    });
  }

  if (product.country) {
    faq.push({
      question: "Откуда товар?",
      answer: `Страна производства — ${product.country}. Все товары проходят проверку перед отправкой.`,
    });
  }

  if (product.sku) {
    faq.push({
      question: "Какой артикул у товара?",
      answer: `Артикул (SKU): ${product.sku}. Используйте его для поиска совместимых запчастей.`,
    });
  }

  const voltageSpec = product.specs.find((s) =>
    s.label.toLowerCase().includes("напряжение")
  );
  if (voltageSpec) {
    faq.push({
      question: "Какое напряжение у товара?",
      answer: `Напряжение: ${voltageSpec.value}. Проверьте совместимость с вашим электроскутером перед покупкой.`,
    });
  }

  const compatSpec = product.specs.find((s) =>
    s.label.toLowerCase().includes("совместим")
  );
  if (compatSpec) {
    faq.push({
      question: "С какими моделями совместим?",
      answer: `Совместимость: ${compatSpec.value}. Если сомневаетесь — напишите нам, поможем подобрать.`,
    });
  }

  return faq;
}

export function ProductFAQModal({
  product,
  isOpen,
  onClose,
}: ProductFAQModalProps) {
  const faqItems = generateFAQ(product);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Частые вопросы"
      className="max-w-lg"
    >
      <div className="space-y-4">
        {/* Список вопросов */}
        <div className="space-y-2">
          {faqItems.map((item, i) => (
            <FAQRow key={i} item={item} />
          ))}
        </div>

        {/* Связаться с нами */}
        <div className="rounded-xl border border-border bg-surface-2/50 p-4">
          <p className="mb-3 flex items-center gap-2 text-sm font-medium text-text">
            <MessageCircle className="h-4 w-4 text-accent-hover" />
            Не нашли ответ?
          </p>
          <p className="mb-3 text-xs text-text-muted">
            Свяжитесь с нами — ответим в течение 15 минут
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="https://max.ru/escoot_shop"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-accent-hover"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Написать в MAX
            </Link>
            <Link
              href="tel:+70000000000"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
            >
              <Phone className="h-3.5 w-3.5" />
              Позвонить
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function FAQRow({ item }: { item: FAQItem }) {
  return (
    <details
      className={cn(
        "group rounded-lg border border-border bg-surface transition-colors",
        "hover:border-accent/40",
        "open:border-accent/60"
      )}
    >
      <summary
        className={cn(
          "flex cursor-pointer items-center justify-between gap-3 p-3",
          "text-sm font-medium text-text",
          "transition-colors hover:text-accent-hover",
          "list-none [&::-webkit-details-marker]:hidden"
        )}
      >
        <span className="flex-1">{item.question}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-text-muted transition-transform duration-300",
            "group-open:rotate-180 group-open:text-accent-hover"
          )}
        />
      </summary>

      <div className="border-t border-border px-3 py-2.5">
        <p className="text-xs leading-relaxed text-text-muted">
          {item.answer}
        </p>
      </div>
    </details>
  );
}