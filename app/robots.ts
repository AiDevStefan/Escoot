 import type { MetadataRoute } from "next";

/** Базовый URL. Позже заменим на реальный домен при деплое. */
const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/checkout", // не индексируем форму оформления
          "/payment/", // и страницы оплаты
          "/orders", // личные заказы — приватно
          "/favorites", // личное избранное
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
