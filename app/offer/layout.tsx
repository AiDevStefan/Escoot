 import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Публичная оферта",
  description:
    "Публичная оферта EScoot Shop — условия покупки, оплаты, доставки и возврата товаров.",
  robots: { index: false, follow: true },
};

export default function OfferLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
