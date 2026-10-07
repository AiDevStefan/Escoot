 import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "О нас",
  description:
    "EScoot Shop — ремонт и продажа электроскутеров с 2017 года. Команда мастеров, оригинальные запчасти, гарантия 12 месяцев.",
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
