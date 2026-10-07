"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useSettings } from "@/store/settings";

interface LogoProps {
  /** Компактный режим — только иконка + короткое имя */
  compact?: boolean;
}

export function Logo({ compact = false }: LogoProps) {
  const settings = useSettings((s) => s.settings);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const name = mounted ? settings.name : "EScoot";
  const nameSuffix = mounted ? settings.nameSuffix : "Shop";
  const tagline = mounted ? settings.tagline : "Ремонт · Продажа";

  // На мобильных показываем только имя без suffix и tagline
  // (если не compact-режим принудительно)
  return (
    <div className="relative flex items-center gap-2 sm:gap-3">
      {/* Иконка */}
      <div className="relative h-8 w-8 sm:h-10 sm:w-10">
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="h-full w-full"
          aria-label={name}
        >
          <motion.circle
            cx="24"
            cy="24"
            r="22"
            stroke="url(#grad)"
            strokeWidth="2"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          />
          <motion.path
            d="M26 10 L16 26 L23 26 L21 38 L32 22 L25 22 Z"
            stroke="url(#grad)"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="url(#grad)"
            initial={{ pathLength: 0, fillOpacity: 0 }}
            animate={{ pathLength: 1, fillOpacity: 1 }}
            transition={{
              pathLength: { duration: 1, delay: 0.6, ease: "easeInOut" },
              fillOpacity: { duration: 0.5, delay: 1.4 },
            }}
          />
          <defs>
            <linearGradient id="grad" x1="0" y1="0" x2="48" y2="48">
              <stop offset="0%" stopColor="#596F9A" />
              <stop offset="100%" stopColor="#405577" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Название */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="flex flex-col leading-none"
      >
        <span className="font-bold text-base sm:text-lg tracking-tight">
          <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
            {name}
          </span>
          {/* Suffix и tagline только на десктопе или если не compact */}
          {!compact && nameSuffix && (
            <span className="hidden text-text sm:inline"> {nameSuffix}</span>
          )}
        </span>

        {!compact && tagline && (
          <span className="mt-0.5 hidden text-[10px] uppercase tracking-[0.2em] text-text-muted sm:inline">
            {tagline}
          </span>
        )}
      </motion.div>
    </div>
  );
}