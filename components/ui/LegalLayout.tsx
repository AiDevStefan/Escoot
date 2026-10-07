"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/store/settings";
import { Breadcrumbs } from "./Breadcrumbs";

interface LegalLayoutProps {
  title: string;
  updatedAt: string;
  children: React.ReactNode;
}

export function LegalLayout({ title, updatedAt, children }: LegalLayoutProps) {
  const settings = useSettings((s) => s.settings);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl bg-surface-2" />
      </div>
    );
  }

  const { contacts, legal } = settings;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: title }]} className="mb-6" />

      <h1 className="mb-2 text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mb-8 text-sm text-text-muted">
        Последнее обновление: {updatedAt}
      </p>

      <article className="prose-legal space-y-6 text-sm leading-relaxed text-text-muted">
        {children}
      </article>

      <div className="mt-12 rounded-2xl border border-border bg-surface p-5">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
          Контакты для обращений
        </p>
        <p className="text-sm text-text">
          {legal.entity} · ИНН {legal.inn} · ОГРНИП {legal.ogrnip}
        </p>
        <p className="mt-1 text-sm text-text-muted">
          Email:{" "}
          <a
            href={contacts.emailHref}
            className="text-accent-hover hover:underline"
          >
            {contacts.email}
          </a>
          {" · "}
          Адрес: {contacts.address}
        </p>
      </div>
    </div>
  );
}