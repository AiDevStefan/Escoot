"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Clock,
  MessageCircle,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import { useSettings } from "@/store/settings";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export default function ContactsPage() {
  const settings = useSettings((s) => s.settings);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl bg-surface-2" />
      </div>
    );
  }

  const { contacts, legal } = settings;

  const contactItems = [
    {
      icon: Phone,
      title: "Телефон",
      value: contacts.phone,
      href: contacts.phoneHref,
      hint: contacts.workHours,
      external: false,
      accent: "accent" as const,
    },
    {
      icon: Mail,
      title: "Email",
      value: contacts.email,
      href: contacts.emailHref,
      hint: "Ответим в течение 24 часов",
      external: false,
      accent: "violet" as const,
    },
    {
      icon: MessageCircle,
      title: "MAX",
      value: contacts.max.username,
      href: contacts.max.href,
      hint: "Национальный мессенджер",
      external: true,
      accent: "accent-2" as const,
    },
    {
      icon: Send,
      title: "Telegram",
      value: contacts.telegram.username,
      href: contacts.telegram.href,
      hint: "Работает с ограничениями",
      external: true,
      accent: "sky" as const,
    },
  ];

  const ACCENT_ICONS = {
    accent: "bg-accent/15 text-accent-hover group-hover:bg-accent",
    "accent-2": "bg-accent-2/20 text-accent-2 group-hover:bg-accent-2",
    violet: "bg-violet-500/15 text-violet-400 group-hover:bg-violet-500",
    sky: "bg-sky-500/15 text-sky-400 group-hover:bg-sky-500",
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Контакты" }]} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-14 text-center"
      >
        <h1 className="mb-3 text-3xl font-bold sm:text-4xl lg:text-5xl">
          Свяжитесь с{" "}
          <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">
            нами
          </span>
        </h1>
        <p className="text-base text-text-muted">
          Любым удобным способом — мы всегда на связи
        </p>
      </motion.div>

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {contactItems.map((item, i) => {
          const iconClass = ACCENT_ICONS[item.accent];
          return (
            <motion.a
              key={item.title}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener" : undefined}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="group flex flex-col items-center rounded-2xl border border-border/60 bg-surface p-5 text-center transition-all hover:border-accent/40 hover:shadow-[0_8px_30px_-8px_rgba(89,111,154,0.35)]"
            >
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl transition-colors group-hover:text-white ${iconClass}`}
              >
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-text-muted">
                {item.title}
              </h3>
              <p className="mb-1 text-sm font-medium text-text group-hover:text-accent-hover">
                {item.value}
              </p>
              <p className="text-[11px] text-text-muted">{item.hint}</p>
            </motion.a>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="grid gap-6 lg:grid-cols-2"
      >
        <div className="rounded-2xl border border-border/60 bg-surface p-6">
          <h2 className="mb-5 text-lg font-bold">Реквизиты</h2>

          <ul className="space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent-hover" />
              <div>
                <p className="font-medium text-text">Адрес</p>
                <p className="text-text-muted">{contacts.address}</p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent-hover" />
              <div>
                <p className="font-medium text-text">Режим работы</p>
                <p className="text-text-muted">{contacts.workHours}</p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <MessageSquare className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent-hover" />
              <div>
                <p className="font-medium text-text">Реквизиты</p>
                <p className="text-text-muted">
                  {legal.entity}
                  <br />
                  ИНН {legal.inn}
                  <br />
                  ОГРНИП {legal.ogrnip}
                </p>
              </div>
            </li>
          </ul>
        </div>

        <div className="relative aspect-video overflow-hidden rounded-2xl border border-border/60 bg-surface-2 lg:aspect-auto">
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-surface-2 to-surface">
            <svg
              className="absolute inset-0 h-full w-full opacity-30"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id="grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="#596F9A"
                    strokeWidth="0.5"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>

            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6, type: "spring", stiffness: 200 }}
              className="relative flex flex-col items-center"
            >
              <div className="absolute h-24 w-24 animate-ping rounded-full bg-accent/30" />
              <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white shadow-2xl">
                <MapPin className="h-6 w-6" />
              </div>
              <p className="relative z-10 mt-3 rounded-full bg-surface px-3 py-1 text-xs font-medium text-text shadow-lg">
                {contacts.address}
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="mt-10 rounded-2xl border border-border/60 bg-surface p-6 text-center"
      >
        <h2 className="mb-2 text-lg font-bold">
          Не нашли ответ на свой вопрос?
        </h2>
        <p className="mb-5 text-sm text-text-muted">
          Напишите нам в MAX — ответим в течение 15 минут
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href={contacts.max.href}
            target="_blank"
            rel="noopener"
            className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-all hover:bg-accent-hover hover:shadow-[0_0_25px_rgba(89,111,154,0.55)]"
          >
            <MessageCircle className="h-4 w-4" />
            Написать в MAX
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href={contacts.telegram.href}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 rounded-xl border border-border px-6 py-3 text-sm font-bold text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
          >
            <Send className="h-4 w-4" />
            Telegram
          </Link>
        </div>
      </motion.div>
    </div>
  );
}