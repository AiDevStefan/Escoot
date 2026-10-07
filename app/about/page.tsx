"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Award, Heart, ShieldCheck, Zap, ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Качество",
    text: "Проверенные запчасти и гарантия 12 месяцев",
    accent: "accent" as const,
  },
  {
    icon: Zap,
    title: "Скорость",
    text: "Доставка по РФ за 2-5 дней, ремонт от 1 дня",
    accent: "orange" as const,
  },
  {
    icon: Heart,
    title: "Забота",
    text: "Поможем подобрать, объясним как установить",
    accent: "red" as const,
  },
  {
    icon: Award,
    title: "Опыт",
    text: "9 лет работаем с электротехникой",
    accent: "violet" as const,
  },
];

const ACCENT_CLASSES = {
  accent: {
    icon: "bg-accent/15 text-accent-hover group-hover:bg-accent",
  },
  orange: {
    icon: "bg-orange-500/15 text-orange-400 group-hover:bg-orange-500",
  },
  red: {
    icon: "bg-red-500/15 text-red-400 group-hover:bg-red-500",
  },
  violet: {
    icon: "bg-violet-500/15 text-violet-400 group-hover:bg-violet-500",
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "О нас" }]} />

      {/* HERO */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-14 text-center"
      >
        <h1 className="mb-3 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
          Делаем сервис{" "}
          <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
            лучше
          </span>
        </h1>

        <p className="mx-auto max-w-lg text-sm text-text-muted sm:text-base">
          Запчасти, тюнинг и ремонт электротехники с 2017 года. Работаем по всей
          России.
        </p>
      </motion.div>

      {/* КОРОТКО О НАС + ФОТО */}
      <div className="mb-16 grid gap-6 lg:grid-cols-2 lg:items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-3 text-sm leading-relaxed text-text-muted"
        >
          <p>
            Начали в 2017 году с небольшой мастерской в Москве. Ремонтировали
            самокаты друзей, разбирались в устройстве, изучали модели.
          </p>
          <p>
            Сегодня <strong className="text-text">EScoot Shop</strong> — это
            магазин и сервис: продаём запчасти, ремонтируем и тюнингуем
            электроскутеры, электросамокаты, электромотоциклы и
            электроэндуро.
          </p>
          <p>
            Работаем с моделями Xiaomi, Kugoo, Ninebot, Halten и другими.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative aspect-square overflow-hidden rounded-2xl border border-border/60 bg-surface-2"
        >
          <Image
            src="/scooter-hero.png"
            alt="EScoot Shop"
            fill
            className="object-cover"
          />
        </motion.div>
      </div>

      {/* ПРИНЦИПЫ — 4 карточки */}
      <div className="mb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h2 className="text-2xl font-bold sm:text-3xl">
            Наши{" "}
            <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
              принципы
            </span>
          </h2>
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value, i) => {
            const accent = ACCENT_CLASSES[value.accent];
            return (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="group rounded-xl border border-border/60 bg-surface p-5 transition-all hover:border-accent/40 hover:shadow-[0_8px_30px_-8px_rgba(89,111,154,0.35)]"
              >
                <div
                  className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg transition-colors group-hover:text-white ${accent.icon}`}
                >
                  <value.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-1 text-sm font-bold">{value.title}</h3>
                <p className="text-xs leading-relaxed text-text-muted">
                  {value.text}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-accent to-accent-2 p-6 text-center text-white sm:p-8"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="relative">
          <h2 className="mb-3 text-lg font-bold sm:text-xl">
            Нужна помощь с техникой?
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/catalog"
              className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-accent-2 transition-transform hover:scale-105"
            >
              В каталог
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/services"
              className="rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Ремонт
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}