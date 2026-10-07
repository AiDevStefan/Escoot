 import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Контакты",
  description:
    "Свяжитесь с EScoot Shop: телефон, email, Telegram. Реквизиты и адрес. Работаем ежедневно 10:00–20:00.",
};

export default function ContactsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
