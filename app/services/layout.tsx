 import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ремонт электроскутеров",
  description:
    "Профессиональный ремонт электроскутеров в Москве. Диагностика бесплатно, гарантия 12 месяцев, срок от 30 минут.",
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
