"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Wrench,
  Zap,
  Battery,
  Disc,
  CircuitBoard,
  Wifi,
  Clock,
  PhoneCall,
  ArrowRight,
  Check,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { RepairModal } from "@/components/forms/RepairModal";

const SERVICES = [
  {
    icon: Zap,
    title: "Диагностика",
    price: "от 500 ₽",
    description:
      "Полная проверка электрики, механики и электроники. Найдём причину любой неисправности.",
    duration: "30 минут",
    features: ["Проверка контроллера", "Тест батареи", "Диагностика мотора"],
  },
  {
    icon: Battery,
    title: "Замена аккумулятора",
    price: "от 2 500 ₽",
    description:
      "Замена батареи на новую с гарантией. Подберём под ваш самокат и стиль езды.",
    duration: "1-2 часа",
    features: ["Подбор батареи", "Установка BMS", "Проверка баланса"],
  },
  {
    icon: CircuitBoard,
    title: "Ремонт контроллера",
    price: "от 1 800 ₽",
    description:
      "Ремонт или замена контроллера, настройка параметров, восстановление прошивки.",
    duration: "1-3 часа",
    features: ["Диагностика платы", "Пайка компонентов", "Прошивка"],
  },
  {
    icon: Wrench,
    title: "Замена мотора",
    price: "от 3 000 ₽",
    description:
      "Замена мотор-колеса с балансировкой, проверкой подшипников и настройкой контроллера.",
    duration: "2-4 часа",
    features: ["Установка мотора", "Балансировка", "Настройка"],
  },
  {
    icon: Disc,
    title: "Ремонт тормозов",
    price: "от 1 000 ₽",
    description:
      "Замена колодок, прокачка гидравлики, регулировка дисковых и барабанных тормозов.",
    duration: "30-60 минут",
    features: ["Замена колодок", "Прокачка", "Регулировка"],
  },
  {
    icon: Wifi,
    title: "Полное ТО",
    price: "от 4 500 ₽",
    description:
      "Комплексное обслуживание: чистка, смазка, регулировка, диагностика всех систем.",
    duration: "3-4 часа",
    features: ["Чистка и смазка", "Регулировка", "Проверка всех систем"],
  },
];

const STEPS = [
  { n: 1, title: "Заявка", text: "Оставьте заявку через форму на сайте" },
  { n: 2, title: "Диагностика", text: "Бесплатно оценим стоимость работ" },
  { n: 3, title: "Ремонт", text: "Выполним работу в оговорённые сроки" },
  { n: 4, title: "Гарантия", text: "Дадим гарантию 12 месяцев на работы" },
];

export default function ServicesPage() {
  const [repairOpen, setRepairOpen] = useState(false);

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Ремонт" }]} />

        {/* HERO */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <h1 className="mb-3 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Ремонт{" "}
            <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
              электротехники
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-base text-text-muted">
            Профессиональный ремонт и обслуживание любых моделей. Диагностика
            бесплатно, гарантия на работы — 12 месяцев.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setRepairOpen(true)}
              className="group inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-accent-hover hover:shadow-[0_0_25px_rgba(89,111,154,0.55)]"
            >
              <PhoneCall className="h-4 w-4" />
              Записаться на ремонт
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <Link
              href="/contacts"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-text transition-colors hover:border-accent hover:text-accent-hover"
            >
              Контакты
            </Link>
          </div>
        </motion.div>

        {/* УСЛУГИ */}
        <div className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-8 text-center"
          >
            <h2 className="text-2xl font-bold sm:text-3xl">
              Что мы{" "}
              <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
                делаем
              </span>
            </h2>
          </motion.div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, i) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="group flex flex-col rounded-xl border border-border/60 bg-surface p-5 transition-all hover:border-accent/40 hover:shadow-[0_8px_30px_-8px_rgba(89,111,154,0.35)]"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent-hover transition-colors group-hover:bg-accent group-hover:text-white">
                  <service.icon className="h-5 w-5" />
                </div>

                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold">{service.title}</h3>
                  <span className="whitespace-nowrap font-mono text-sm font-bold text-accent-hover">
                    {service.price}
                  </span>
                </div>

                <p className="mb-3 text-xs leading-relaxed text-text-muted">
                  {service.description}
                </p>

                <ul className="mb-3 space-y-1">
                  {service.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-[11px] text-text-muted"
                    >
                      <Check className="h-3 w-3 flex-shrink-0 text-accent-hover" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex items-center gap-1.5 border-t border-border pt-3 text-[11px] text-text-muted">
                  <Clock className="h-3 w-3" />
                  {service.duration}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* КАК РАБОТАЕМ */}
        <div className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-8 text-center"
          >
            <h2 className="text-2xl font-bold sm:text-3xl">
              Как мы{" "}
              <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
                работаем
              </span>
            </h2>
          </motion.div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="relative rounded-xl border border-border/60 bg-surface p-5"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 font-mono text-sm font-bold text-white shadow-lg">
                  {step.n}
                </div>
                <h3 className="mb-1 text-sm font-bold">{step.title}</h3>
                <p className="text-xs text-text-muted">{step.text}</p>

                {i < STEPS.length - 1 && (
                  <ArrowRight className="absolute -right-2 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-accent-hover lg:block" />
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-accent to-accent-2 p-6 text-center text-white sm:p-10"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

          <div className="relative">
            <h2 className="mb-2 text-xl font-bold sm:text-2xl">
              Оставьте заявку на ремонт
            </h2>
            <p className="mx-auto mb-5 max-w-md text-sm text-white/90">
              Ответим в течение 15 минут, назовём стоимость и сроки
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setRepairOpen(true)}
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-accent-2 transition-transform hover:scale-105"
              >
                Оставить заявку
              </button>
              <Link
                href="tel:+70000000000"
                className="rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Позвонить
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      <RepairModal isOpen={repairOpen} onClose={() => setRepairOpen(false)} />
    </>
  );
}