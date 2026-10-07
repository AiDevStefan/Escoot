 import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Правила использования cookie",
  description:
    "Правила использования cookie на сайте EScoot Shop. Как управлять cookie в браузере.",
  robots: { index: false, follow: true },
};

export default function CookiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
