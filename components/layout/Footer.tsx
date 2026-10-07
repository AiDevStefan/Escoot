"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Send, MessageCircle } from "lucide-react";
import { useSettings } from "@/store/settings";
import { Logo } from "./Logo";

export function Footer() {
  const settings = useSettings((s) => s.settings);
  const [mounted, setMounted] = useState(false);
  const year = new Date().getFullYear();

  useEffect(() => {
    setMounted(true);
  }, []);

  // До гидратации — ничего не показываем (избегаем мигания)
  if (!mounted) {
    return (
      <footer className="mt-24 border-t border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-64 animate-pulse rounded-2xl bg-surface-2" />
        </div>
      </footer>
    );
  }

  const { contacts, legal } = settings;

  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[280px_1fr_1fr_1fr_1fr]">
          {/* Логотип + описание */}
          <div>
            <Link href="/" className="mb-4 inline-flex items-center">
              <Logo />
            </Link>
            <p className="text-sm leading-relaxed text-text-muted">
              {settings.description}
            </p>
          </div>

          {/* Услуги */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text">
              Услуги
            </h3>
            <ul className="space-y-2 text-sm">
              <FooterLink href="/services">Ремонт электроскутеров</FooterLink>
              <FooterLink href="/services">Диагностика</FooterLink>
              <FooterLink href="/services">Тюнинг и апгрейд</FooterLink>
              <FooterLink href="/services">Гарантийное обслуживание</FooterLink>
            </ul>
          </div>

          {/* Покупателям */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text">
              Покупателям
            </h3>
            <ul className="space-y-2 text-sm">
              <FooterLink href="/catalog">Каталог</FooterLink>
              <FooterLink href="/about">О нас</FooterLink>
              <FooterLink href="/orders">Мои заказы</FooterLink>
              <FooterLink href="/favorites">Избранное</FooterLink>
            </ul>
          </div>

          {/* Документы */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text">
              Документы
            </h3>
            <ul className="space-y-2 text-sm">
              <FooterLink href="/privacy">Политика конфиденциальности</FooterLink>
              <FooterLink href="/offer">Публичная оферта</FooterLink>
              <FooterLink href="/consent">Согласие на обработку ПД</FooterLink>
              <FooterLink href="/cookies">Использование cookie</FooterLink>
            </ul>
          </div>

          {/* Контакты */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text">
              Контакты
            </h3>
            <ul className="space-y-3 text-sm">
              <ContactItem icon={<Phone className="h-4 w-4" />}>
                <a
                  href={contacts.phoneHref}
                  className="transition-colors hover:text-text"
                >
                  {contacts.phone}
                </a>
              </ContactItem>

              <ContactItem icon={<Mail className="h-4 w-4" />}>
                <a
                  href={contacts.emailHref}
                  className="transition-colors hover:text-text"
                >
                  {contacts.email}
                </a>
              </ContactItem>

              <ContactItem icon={<MessageCircle className="h-4 w-4" />}>
                <a
                  href={contacts.max.href}
                  target="_blank"
                  rel="noopener"
                  className="transition-colors hover:text-text"
                >
                  MAX
                </a>
              </ContactItem>

              <ContactItem icon={<Send className="h-4 w-4" />}>
                <a
                  href={contacts.telegram.href}
                  target="_blank"
                  rel="noopener"
                  className="transition-colors hover:text-text"
                >
                  Telegram
                </a>
              </ContactItem>

              <ContactItem icon={<MapPin className="h-4 w-4" />}>
                <span>{contacts.address}</span>
              </ContactItem>
            </ul>
          </div>
        </div>

        {/* Реквизиты + копирайт */}
        <div className="mt-12 border-t border-border pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1 text-xs text-text-muted">
              <p>
                {legal.entity} · ИНН {legal.inn} · ОГРНИП {legal.ogrnip}
              </p>
              <p>
                Адрес для корреспонденции: [индекс], {contacts.address}
              </p>
            </div>
            <p className="text-xs text-text-muted">
              © {year} {settings.name}. Все права защищены.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="text-text-muted transition-colors hover:text-accent-hover"
      >
        {children}
      </Link>
    </li>
  );
}

function ContactItem({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-2 text-text-muted">
      <span className="mt-0.5 text-accent-hover">{icon}</span>
      <span>{children}</span>
    </li>
  );
}