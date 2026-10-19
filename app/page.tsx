"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wrench,
  Shield,
  Truck,
  ArrowRight,
  Settings2,
  RotateCcw,
} from "lucide-react";
import { useProducts } from "@/store/products";
import { useSettings } from "@/store/settings";
import { ProductCard } from "@/components/ui/ProductCard";
import { BentoProductCard } from "@/components/ui/BentoProductCard";
import { HeroCarousel } from "@/components/ui/HeroCarousel";
import { RepairModal } from "@/components/forms/RepairModal";
import { RecentlyViewed } from "@/components/ui/RecentlyViewed";
import { PriceDropBanner } from "@/components/ui/PriceDropBanner";

const HERO_WORDS = [
  { text: "электроскутеров", color: "from-accent to-accent-hover" },
  { text: "электросамокатов", color: "from-emerald-400 to-teal-500" },
  { text: "электромотоциклов", color: "from-violet-400 to-fuchsia-500" },
  { text: "электроэндуро", color: "from-orange-400 to-amber-500" },
  { text: "любой электротехники", color: "from-sky-400 to-cyan-500" },
];

const WORDS_INTERVAL = 3500;

export default function HomePage() {
  const allProducts = useProducts((s) => s.products);
  const settings = useSettings((s) => s.settings);
  const [mounted, setMounted] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);

  const featured = allProducts
    .filter((p) => p.isHit || p.isNew)
    .slice(0, 4);

  const [repairOpen, setRepairOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % HERO_WORDS.length);
    }, WORDS_INTERVAL);
    return () => clearInterval(timer);
  }, []);

  const heroSubtitle = mounted
    ? settings.heroSubtitle
    : "Запчасти, тюнинг и ремонт для электроскутеров, электросамокатов, электромотоциклов, электроэндуро и другой электротехники. Оригинальные комплектующие, диагностика, гарантия 12 месяцев.";

  const currentWord = HERO_WORDS[wordIndex];
  const useBento = featured.length >= 4;

  return (
    <>
      <PriceDropBanner />

      {/* HERO */}
      <section className="relative flex min-h-[85vh] items-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-30">
          <Image
            src="/hero-bg.svg"
            alt=""
            fill
            priority
            className="pointer-events-none object-cover opacity-60"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 -z-20"
        >
          <Image
            src="/scooter-hero.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="pointer-events-none object-cover object-right opacity-30 sm:opacity-40 lg:opacity-50"
          />
        </motion.div>

        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-bg via-bg/90 to-transparent" />

        <div className="pointer-events-none absolute right-0 top-1/2 -z-10 h-[70%] w-[50%] -translate-y-1/2 rounded-full bg-accent/20 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="absolute right-4 top-6 z-20 flex items-center gap-3 sm:right-6 sm:top-8 lg:right-8"
        >
          <Truck className="h-8 w-8 text-accent-hover" aria-label="Доставка" />
          <Shield className="h-8 w-8 text-accent-hover" aria-label="Гарантия" />
          <RotateCcw
            className="h-8 w-8 text-accent-hover"
            aria-label="Возврат"
          />
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-2 pb-24 sm:px-6 sm:pt-4 sm:pb-20 lg:px-8 lg:pt-6">
          <div className="max-w-3xl">
            <motion.h1
              initial={{ opacity: 0, x: -40, y: 20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mb-4 leading-tight"
            >
              {/* Первая строка — мелкая, три слова */}
              <span className="block text-base font-medium uppercase tracking-[0.18em] text-text-muted sm:text-lg">
                Запчасти · Тюнинг · Ремонт
              </span>

              {/* Вторая строка — крупная, меняется */}
              <span className="relative mt-2 block text-2xl font-bold sm:text-3xl lg:text-5xl">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={wordIndex}
                    initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -24, filter: "blur(8px)" }}
                    transition={{
                      duration: 0.55,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`inline-block bg-gradient-to-r ${currentWord.color} bg-clip-text text-transparent`}
                  >
                    для {currentWord.text}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mb-8 max-w-2xl text-sm text-text-muted sm:text-base lg:text-lg"
            >
              {heroSubtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="relative z-10 flex flex-wrap gap-4"
            >
              <Link
                href="/catalog"
                className="group inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-accent-hover hover:shadow-[0_0_25px_rgba(89,111,154,0.55)] sm:px-6 sm:py-3 sm:text-base"
              >
                В каталог
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 sm:h-5 sm:w-5" />
              </Link>
              <button
                type="button"
                onClick={() => setRepairOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface/80 px-5 py-2.5 text-sm font-bold text-text backdrop-blur-sm transition-colors hover:border-accent hover:text-accent-hover sm:px-6 sm:py-3 sm:text-base"
              >
                <Wrench className="h-4 w-4 sm:h-5 sm:w-5" />
                Ремонт
              </button>
            </motion.div>
          </div>
        </div>

        {featured.length > 0 && (
          <div className="absolute bottom-8 right-4 z-20 hidden lg:block lg:right-8">
            <HeroCarousel products={featured} />
          </div>
        )}

        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-bg to-transparent" />
      </section>

      {/* РЕМОНТ + ТЮНИНГ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <h2 className="mb-3 text-3xl font-bold sm:text-4xl lg:text-5xl">
            <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
              Ремонт
            </span>
            {" и "}
            <span className="bg-gradient-to-r from-accent-2 to-accent bg-clip-text text-transparent">
              тюнинг
            </span>
          </h2>
          <p className="max-w-2xl text-sm text-text-muted sm:text-base">
            Профессиональный сервис и индивидуальный подход к каждому самокату
          </p>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="group relative overflow-hidden rounded-2xl border border-border/60 bg-surface p-6 transition-colors hover:border-accent/40 sm:p-8"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/15 blur-3xl" />
            <div className="relative">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent-hover transition-colors group-hover:bg-accent group-hover:text-white">
                <Wrench className="h-7 w-7" />
              </div>
              <h3 className="mb-3 text-2xl font-bold">Ремонт</h3>
              <p className="mb-5 text-sm leading-relaxed text-text-muted">
                Диагностика, замена батарей, ремонт контроллеров и моторов.
                Работаем со всеми популярными моделями. Гарантия 12 месяцев.
              </p>
              <ul className="mb-6 space-y-2 text-sm">
                {["Бесплатная диагностика", "Срок ремонта от 1 дня", "Оригинальные запчасти"].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2 text-text-muted">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent-hover" />
                      {item}
                    </li>
                  )
                )}
              </ul>
              <button
                type="button"
                onClick={() => setRepairOpen(true)}
                className="group/link inline-flex items-center gap-2 text-sm font-bold text-accent-hover transition-colors hover:text-accent"
              >
                Записаться на ремонт
                <ArrowRight className="h-4 w-4 transition-transform group-hover/link:translate-x-1" />
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="group relative overflow-hidden rounded-2xl border border-border/60 bg-surface p-6 transition-colors hover:border-accent-2/40 sm:p-8"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent-2/20 blur-3xl" />
            <div className="relative">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-2/20 text-accent-2 transition-colors group-hover:bg-accent-2 group-hover:text-white">
                <Settings2 className="h-7 w-7" />
              </div>
              <h3 className="mb-3 text-2xl font-bold">Тюнинг и апгрейд</h3>
              <p className="mb-5 text-sm leading-relaxed text-text-muted">
                Увеличение мощности и скорости, установка дополнительных
                аккумуляторов, замена контроллеров, стайлинг.
              </p>
              <ul className="mb-6 space-y-2 text-sm">
                {["Мощность до +100%", "Пробег +50-70%", "Индивидуальный подход"].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2 text-text-muted">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent-2" />
                      {item}
                    </li>
                  )
                )}
              </ul>
              <button
                type="button"
                onClick={() => setRepairOpen(true)}
                className="group/link inline-flex items-center gap-2 text-sm font-bold text-accent-2 transition-colors hover:text-accent-hover"
              >
                Обсудить тюнинг
                <ArrowRight className="h-4 w-4 transition-transform group-hover/link:translate-x-1" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ХИТЫ */}
      {featured.length > 0 && (
        <section className="border-t border-border">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-10 flex flex-wrap items-end justify-between gap-4"
            >
              <h2 className="text-3xl font-bold sm:text-4xl">
                <span className="bg-gradient-to-r from-orange-400 to-amber-500 bg-clip-text text-transparent">
                  Хиты
                </span>{" "}
                продаж
              </h2>
              <Link
                href="/catalog"
                className="group inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
              >
                Все товары
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {useBento ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
                <BentoProductCard
                  product={featured[0]}
                  className="md:col-span-2 lg:col-span-2 lg:row-span-2"
                />
                {featured.slice(1, 4).map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i + 1} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {featured.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <RecentlyViewed title="Вы недавно смотрели" />
      </div>

      <RepairModal isOpen={repairOpen} onClose={() => setRepairOpen(false)} />
    </>
  );
}