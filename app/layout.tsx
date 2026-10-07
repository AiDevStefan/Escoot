import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Geist_Mono } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartPanel } from "@/components/layout/CartPanel";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { VisitTracker } from "@/components/ui/VisitTracker";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { RouteProgress } from "@/components/ui/RouteProgress";
import { YandexMetricaGate } from "@/components/analytics/YandexMetricaGate";
import { organizationJsonLd, websiteJsonLd } from "@/lib/json-ld";
import "./globals.css";

// Отключаем prerender на сервере — все страницы рендерятся по запросу.
// Причина: Zustand persist читает localStorage при инициализации,
// а на сборке localStorage нет — падает prerender.
export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default:
      "EScoot Shop — запчасти для электроскутеров, электросамокатов, электромотоциклов",
    template: "%s | EScoot Shop",
  },
  description:
    "Запчасти, тюнинг и ремонт для электроскутеров, электросамокатов, электромотоциклов, электроэндуро. Оригинальные комплектующие, диагностика, доставка по всей России.",
  keywords: [
    "запчасти для электроскутеров",
    "запчасти для электросамокатов",
    "запчасти для электромотоциклов",
    "запчасти для электроэндуро",
    "тюнинг электроскутеров",
    "ремонт электросамокатов",
    "сервис электротехники",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: BASE_URL,
    siteName: "EScoot Shop",
    title:
      "EScoot Shop — запчасти для электроскутеров, электросамокатов, электромотоциклов",
    description:
      "Запчасти, тюнинг и ремонт для электроскутеров, электросамокатов, электромотоциклов, электроэндуро.",
    images: [
      {
        url: "/scooter-hero.png",
        width: 1200,
        height: 630,
        alt: "EScoot Shop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "EScoot Shop — запчасти для электроскутеров, электросамокатов, электромотоциклов",
    description:
      "Запчасти, тюнинг и ремонт для электроскутеров, электросамокатов, электромотоциклов, электроэндуро.",
  },
  alternates: {
    canonical: BASE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const globalJsonLd = {
    "@context": "https://schema.org",
    "@graph": [organizationJsonLd(), websiteJsonLd()],
  };

  return (
    <html
      lang="ru"
      className={`${inter.variable} ${geistMono.variable}`}
      data-scroll-behavior="smooth"
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(globalJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <YandexMetricaGate>
          <Suspense fallback={null}>
            <RouteProgress />
          </Suspense>
          <VisitTracker />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartPanel />
          <CookieBanner />
          <ToastContainer />
          <ScrollToTop />
        </YandexMetricaGate>
      </body>
    </html>
  );
}