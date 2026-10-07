"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

interface HeroCarouselProps {
  products: Product[];
}

const AUTOPLAY_INTERVAL = 4500;

type SlotKey = "hit" | "repair" | "tuning" | "sale" | "new";

interface Slot {
  key: SlotKey;
  title: string;
  pick: (all: Product[]) => Product[];
}

const SLOTS: Slot[] = [
  {
    key: "hit",
    title: "Хиты продаж",
    pick: (all) => all.filter((p) => p.isHit),
  },
  {
    key: "repair",
    title: "Ремонт",
    pick: (all) =>
      all.filter(
        (p) => p.category === "motors" || p.category === "electronics"
      ),
  },
  {
    key: "tuning",
    title: "Тюнинг и апгрейд",
    pick: (all) =>
      all.filter(
        (p) => p.category === "suspension" || p.category === "brakes"
      ),
  },
  {
    key: "sale",
    title: "Скидки",
    pick: (all) => all.filter((p) => p.oldPrice && p.oldPrice > p.price),
  },
  {
    key: "new",
    title: "Новинки",
    pick: (all) => all.filter((p) => p.isNew),
  },
];

function pickRandom<T>(arr: T[], excludeId?: string): T | null {
  if (arr.length === 0) return null;
  if (arr.length === 1) return arr[0];
  const filtered = excludeId
    ? arr.filter((item) => (item as Product).id !== excludeId)
    : arr;
  const source = filtered.length > 0 ? filtered : arr;
  return source[Math.floor(Math.random() * source.length)];
}

function WhiteFlame({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M12 2C12 2 13 5 13 7C13 9 12 10 12 10C12 10 14 10 15 8C15 8 16 10 16 12C16 14.5 14.5 16 14.5 16C14.5 16 15 15 15 14C15 14 17 15 17 18C17 21 14.5 22 12 22C9.5 22 7 21 7 18C7 15 9 13 9 13C9 13 9 15 10.5 15C10.5 15 9 13 9 10C9 7 12 2 12 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function HeroCarousel({ products }: HeroCarouselProps) {
  const [slotIndex, setSlotIndex] = useState(0);
  const [product, setProduct] = useState<Product | null>(null);
  const [paused, setPaused] = useState(false);
  const [mounted, setMounted] = useState(false);

  const pools = useMemo(() => {
    return SLOTS.map((slot) => ({
      slot,
      pool: slot.pick(products),
    }));
  }, [products]);

  const activePools = useMemo(
    () => pools.filter((p) => p.pool.length > 0),
    [pools]
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (activePools.length === 0) return;
    const safeIndex = slotIndex % activePools.length;
    const { pool } = activePools[safeIndex];
    const next = pickRandom(pool, product?.id);
    setProduct(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotIndex, activePools]);

  useEffect(() => {
    if (paused || activePools.length === 0) return;

    const timer = setInterval(() => {
      setSlotIndex((prev) => (prev + 1) % activePools.length);
    }, AUTOPLAY_INTERVAL);

    return () => clearInterval(timer);
  }, [paused, activePools.length]);

  if (!mounted || activePools.length === 0) return null;

  const safeIndex = slotIndex % activePools.length;
  const currentSlot = activePools[safeIndex].slot;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="w-[320px] xl:w-[360px]"
    >
      <div className="mb-2 flex items-center gap-2">
        <WhiteFlame className="h-4 w-4 text-white" />
        <AnimatePresence mode="wait">
          <motion.p
            key={currentSlot.key}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.3 }}
            className="text-xs font-bold uppercase tracking-wider text-white"
          >
            {currentSlot.title}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="relative h-[200px] overflow-hidden rounded-lg border border-white/20 bg-white/5 shadow-2xl backdrop-blur-xl">
        <AnimatePresence initial={false} mode="popLayout">
          {product && (
            <motion.div
              key={`${currentSlot.key}-${product.id}`}
              initial={{ x: "100%", opacity: 0, scale: 1.08 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: "-100%", opacity: 0, scale: 0.96 }}
              transition={{
                x: {
                  type: "spring",
                  stiffness: 200,
                  damping: 28,
                  mass: 0.8,
                },
                opacity: { duration: 0.5, ease: "easeInOut" },
                scale: { duration: 0.6, ease: "easeInOut" },
              }}
              className="absolute inset-0"
            >
              <Link href={`/product/${product.slug}`} className="block h-full">
                <div className="relative h-full w-full overflow-hidden">
                  <motion.div
                    initial={{ scale: 1.18 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 5, ease: "linear" }}
                    className="absolute inset-0 opacity-70 mix-blend-luminosity"
                  >
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="360px"
                      className="object-cover"
                    />
                  </motion.div>

                  <div className="absolute inset-0 bg-gradient-to-br from-accent/30 via-transparent to-accent-2/40" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  <div className="pointer-events-none absolute inset-0 rounded-lg shadow-[inset_0_0_20px_10px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(255,255,255,0.1)]" />

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.55,
                      delay: 0.2,
                      ease: "easeOut",
                    }}
                    className="absolute bottom-0 left-0 right-0 p-4 pb-7"
                  >
                    <p className="line-clamp-2 text-sm font-bold text-white drop-shadow-md">
                      {product.name}
                    </p>
                    <p className="mt-1 font-mono text-base font-bold text-accent-hover">
                      {formatPrice(product.price)}
                    </p>
                  </motion.div>
                </div>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Прогресс-бар: полоска снизу, заполняется за AUTOPLAY_INTERVAL */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 h-[3px] bg-white/10">
          <motion.div
            key={`progress-${slotIndex}-${paused ? "paused" : "playing"}`}
            initial={{ width: "0%" }}
            animate={{ width: paused ? undefined : "100%" }}
            transition={{
              duration: paused ? 0 : AUTOPLAY_INTERVAL / 1000,
              ease: "linear",
            }}
            style={{
              animationPlayState: paused ? "paused" : "running",
            }}
            className="h-full bg-gradient-to-r from-accent-hover to-accent shadow-[0_0_8px_rgba(110,132,175,0.8)]"
          />
        </div>

        {/* Точки-переключатели */}
        {activePools.length > 1 && (
          <div className="absolute bottom-3 right-3 z-20 flex gap-1">
            {activePools.map((p, i) => (
              <button
                key={p.slot.key}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSlotIndex(i);
                }}
                aria-label={`Показать: ${p.slot.title}`}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === safeIndex
                    ? "w-4 bg-white"
                    : "w-1.5 bg-white/40 hover:bg-white/70"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}