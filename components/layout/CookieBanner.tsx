"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Cookie, X } from "lucide-react";

const STORAGE_KEY = "escoot-cookie-consent";

/**
 * Кастомное событие — чтобы YandexMetricaGate сразу узнал об изменении
 * согласия, не дожидаясь storage event (который срабатывает только
 * между разными вкладками).
 */
function emitConsentChange(value: "accepted" | "declined") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<string>("cookie-consent-change", { detail: value })
    );
  }
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  // Проверяем localStorage только на клиенте (после hydration)
  useEffect(() => {
    const consent = localStorage.getItem(STORAGE_KEY);
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, "accepted");
    emitConsentChange("accepted");
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem(STORAGE_KEY, "declined");
    emitConsentChange("declined");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cookie-banner"
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
          className="fixed bottom-4 left-4 right-4 z-[200] mx-auto max-w-3xl"
        >
          <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
            <div className="pointer-events-none absolute -left-20 -top-20 h-40 w-40 rounded-full bg-accent/20 blur-3xl" />

            <div className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent-hover">
                <Cookie className="h-5 w-5" />
              </div>

              <div className="flex-1">
                <p className="mb-1 text-sm font-medium text-text">
                  Мы используем cookie
                </p>
                <p className="text-xs leading-relaxed text-text-muted">
                  Для корректной работы сайта, аналитики и улучшения сервиса.
                  Продолжая использовать сайт, вы соглашаетесь с{" "}
                  <Link
                    href="/privacy"
                    className="text-accent-hover underline transition-colors hover:text-accent"
                  >
                    Политикой конфиденциальности
                  </Link>{" "}
                  и{" "}
                  <Link
                    href="/cookies"
                    className="text-accent-hover underline transition-colors hover:text-accent"
                  >
                    Правилами использования cookie
                  </Link>
                  .
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={decline}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
                >
                  Отклонить
                </button>
                <button
                  type="button"
                  onClick={accept}
                  className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-accent-hover"
                >
                  Принять
                </button>
                <button
                  type="button"
                  onClick={decline}
                  aria-label="Закрыть"
                  className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-2 hover:text-text sm:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}