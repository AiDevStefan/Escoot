"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

type ProgressState = "idle" | "loading" | "complete";

/**
 * Тонкий прогресс-бар вверху страницы.
 * Показывается при смене URL (App Router — pathname или search params).
 *
 * Работает так:
 * 1. URL изменился → "loading" → полоска растёт до 90%
 * 2. Через 300мс → "complete" → полоска до 100%
 * 3. Через 200мс → "idle" → полоска исчезает
 */
export function RouteProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [state, setState] = useState<ProgressState>("idle");
  const [progress, setProgress] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Сброс таймеров
  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    // При смене URL → начинаем загрузку
    setState("loading");
    setProgress(0);

    clearTimers();

    // Через 50мс — прогресс до 30% (быстрый старт)
    timersRef.current.push(
      setTimeout(() => setProgress(30), 50)
    );

    // Через 150мс — до 60%
    timersRef.current.push(
      setTimeout(() => setProgress(60), 150)
    );

    // Через 300мс — до 90% (имитация завершения)
    timersRef.current.push(
      setTimeout(() => setProgress(90), 300)
    );

    // Через 400мс — complete → 100%
    timersRef.current.push(
      setTimeout(() => {
        setProgress(100);
        setState("complete");
      }, 400)
    );

    // Через 600мс — hidden
    timersRef.current.push(
      setTimeout(() => {
        setState("idle");
        setProgress(0);
      }, 600)
    );

    return clearTimers;
  }, [pathname, searchParams]);

  const isVisible = state !== "idle";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-[9999] h-0.5"
      style={{
        opacity: isVisible ? 1 : 0,
        transition: "opacity 200ms ease",
      }}
    >
      <div
        className="h-full bg-accent shadow-[0_0_10px_var(--color-accent)]"
        style={{
          width: `${progress}%`,
          transition:
            state === "complete"
              ? "width 200ms ease, opacity 200ms ease"
              : "width 300ms ease",
          opacity: state === "idle" ? 0 : 1,
        }}
      />
    </div>
  );
}