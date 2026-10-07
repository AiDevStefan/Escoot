 "use client";

import { useEffect } from "react";
import { useVisits } from "@/store/visits";

/**
 * Невидимый компонент — считает посещения.
 * Подключается один раз в layout.tsx.
 *
 * Использует sessionStorage, чтобы считать 1 визит за сессию
 * (а не за каждую перезагрузку страницы).
 */
export function VisitTracker() {
  useEffect(() => {
    const SESSION_KEY = "escoot-visit-tracked";

    // Если в этой сессии уже записали — не дублируем
    if (sessionStorage.getItem(SESSION_KEY)) return;

    // Записываем визит
    useVisits.getState().track();
    sessionStorage.setItem(SESSION_KEY, "1");
  }, []);

  return null;
}
