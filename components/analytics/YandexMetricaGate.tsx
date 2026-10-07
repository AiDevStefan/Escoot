"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  YandexMetricaProvider,
  standardYMInitParameters,
} from "@artginzburg/next-ym";

const CONSENT_KEY = "escoot-cookie-consent";

interface YandexMetricaGateProps {
  children: ReactNode;
}

export function YandexMetricaGate({ children }: YandexMetricaGateProps) {
  const [consent, setConsent] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Читаем ID один раз — если пустой, вообще не грузим провайдера
  const rawId = process.env.NEXT_PUBLIC_YANDEX_METRICA_ID;
  const ymId = rawId ? Number(rawId) : 0;
  const hasValidId = Number.isFinite(ymId) && ymId > 0;

  useEffect(() => {
    setMounted(true);
    if (!hasValidId) return;
    setConsent(localStorage.getItem(CONSENT_KEY) === "accepted");
  }, [hasValidId]);

  useEffect(() => {
    if (!hasValidId) return;

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_KEY) {
        setConsent(e.newValue === "accepted");
      }
    };

    const handleConsentChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setConsent(detail === "accepted");
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("cookie-consent-change", handleConsentChange);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(
        "cookie-consent-change",
        handleConsentChange
      );
    };
  }, [hasValidId]);

  // Нет ID → вообще не оборачиваем, никаких warning от пакета
  if (!hasValidId) {
    return <>{children}</>;
  }

  // ID есть, но не смонтировались или нет согласия — просто дети
  if (!mounted || !consent) {
    return <>{children}</>;
  }

  return (
    <YandexMetricaProvider
      tagID={ymId}
      initParameters={standardYMInitParameters}
    >
      {children}
    </YandexMetricaProvider>
  );
}