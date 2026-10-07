"use client";

import { useEffect, useState } from "react";
import {
  Save,
  RotateCcw,
  Building2,
  Phone,
  Mail,
  MessageCircle,
  Send,
  MapPin,
  Clock,
  FileText,
  Sparkles,
  Share2,
  Globe,
} from "lucide-react";
import { useSettings, type SiteSettings } from "@/store/settings";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

/** Дефолтная структура — защита от undefined в старых настройках */
const EMPTY_SOCIAL: SiteSettings["social"] = {
  vk: "",
  youtube: "",
  dzen: "",
};

const EMPTY_LEGAL: SiteSettings["legal"] = {
  inn: "",
  ogrnip: "",
  entity: "",
};

const EMPTY_CONTACTS: SiteSettings["contacts"] = {
  phone: "",
  phoneHref: "",
  email: "",
  emailHref: "",
  max: { label: "MAX", href: "", username: "" },
  telegram: { label: "Telegram", href: "", username: "" },
  address: "",
  workHours: "",
};

export default function AdminSettingsPage() {
  const settings = useSettings((s) => s.settings);
  const updateSettings = useSettings((s) => s.updateSettings);
  const updateContacts = useSettings((s) => s.updateContacts);
  const updateSocial = useSettings((s) => s.updateSocial);
  const updateLegal = useSettings((s) => s.updateLegal);
  const reset = useSettings((s) => s.reset);

  const [form, setForm] = useState<SiteSettings>(settings);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Синхронизация формы со стором — с защитой от undefined
  useEffect(() => {
    setForm({
      ...settings,
      contacts: settings.contacts ?? EMPTY_CONTACTS,
      social: settings.social ?? EMPTY_SOCIAL,
      legal: settings.legal ?? EMPTY_LEGAL,
    });
  }, [settings]);

  const handleChange = (
    section: "root" | "contacts" | "social" | "legal",
    field: string,
    value: string
  ) => {
    if (section === "root") {
      setForm((prev) => ({ ...prev, [field]: value }));
    } else if (section === "contacts") {
      setForm((prev) => ({
        ...prev,
        contacts: { ...prev.contacts, [field]: value },
      }));
    } else if (section === "social") {
      setForm((prev) => ({
        ...prev,
        social: { ...(prev.social ?? EMPTY_SOCIAL), [field]: value },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        legal: { ...(prev.legal ?? EMPTY_LEGAL), [field]: value },
      }));
    }
  };

  const handleNestedChange = (
    subSection: "max" | "telegram",
    field: "label" | "href" | "username",
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      contacts: {
        ...prev.contacts,
        [subSection]: {
          ...prev.contacts[subSection],
          [field]: value,
        },
      },
    }));
  };

  const handleSave = () => {
    updateSettings({
      name: form.name,
      nameSuffix: form.nameSuffix,
      tagline: form.tagline,
      description: form.description,
      heroTitle: form.heroTitle,
      heroSubtitle: form.heroSubtitle,
      url: form.url,
    });

    updateContacts({
      phone: form.contacts.phone,
      phoneHref: form.contacts.phoneHref,
      email: form.contacts.email,
      emailHref: form.contacts.emailHref,
      max: form.contacts.max,
      telegram: form.contacts.telegram,
      address: form.contacts.address,
      workHours: form.contacts.workHours,
    });

    updateSocial(form.social ?? EMPTY_SOCIAL);
    updateLegal(form.legal ?? EMPTY_LEGAL);

    toast.success("Настройки сохранены!");
  };

  const handleReset = () => {
    if (
      confirm(
        "Сбросить все настройки к начальным значениям? Это действие нельзя отменить."
      )
    ) {
      reset();
      toast.success("Настройки сброшены");
    }
  };

  if (!mounted) {
    return (
      <div className="py-20 text-center text-text-muted">Загрузка...</div>
    );
  }

  // Защита — если по какой-то причине form.social / legal / contacts undefined
  const safeSocial = form.social ?? EMPTY_SOCIAL;
  const safeLegal = form.legal ?? EMPTY_LEGAL;
  const safeContacts = form.contacts ?? EMPTY_CONTACTS;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Админ-панель", href: "/admin" },
          { label: "Настройки" },
        ]}
      />

      {/* Заголовок */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Настройки магазина</h1>
          <p className="text-sm text-text-muted">
            Изменения отобразятся на всём сайте
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm text-text-muted transition-colors hover:border-red-500 hover:text-red-500"
          >
            <RotateCcw className="h-4 w-4" />
            Сбросить
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            <Save className="h-4 w-4" />
            Сохранить
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Бренд */}
        <Section title="Бренд" icon={<Building2 className="h-4 w-4" />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Название" hint="первая часть логотипа">
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange("root", "name", e.target.value)}
                placeholder="EScoot"
                className={inputClass}
              />
            </Field>

            <Field label="Вторая часть" hint="вторая часть логотипа">
              <input
                type="text"
                value={form.nameSuffix}
                onChange={(e) =>
                  handleChange("root", "nameSuffix", e.target.value)
                }
                placeholder="Shop"
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Подзаголовок" hint="под логотипом">
            <input
              type="text"
              value={form.tagline}
              onChange={(e) =>
                handleChange("root", "tagline", e.target.value)
              }
              placeholder="Ремонт · Продажа"
              className={inputClass}
            />
          </Field>

          <Field label="Описание" hint="для футера и SEO">
            <textarea
              value={form.description}
              onChange={(e) =>
                handleChange("root", "description", e.target.value)
              }
              rows={2}
              className={cn(inputClass, "resize-none")}
            />
          </Field>

          <Field label="URL сайта" hint="например https://escoot-shop.ru">
            <input
              type="text"
              value={form.url}
              onChange={(e) => handleChange("root", "url", e.target.value)}
              className={inputClass}
            />
          </Field>
        </Section>

        {/* Hero */}
        <Section
          title="Заголовок на главной (Hero)"
          icon={<Sparkles className="h-4 w-4" />}
        >
          <Field label="Заголовок" hint="большой текст вверху">
            <input
              type="text"
              value={form.heroTitle}
              onChange={(e) =>
                handleChange("root", "heroTitle", e.target.value)
              }
              placeholder="Электроскутеры нового поколения"
              className={inputClass}
            />
          </Field>

          <Field label="Подзаголовок" hint="под большим заголовком">
            <textarea
              value={form.heroSubtitle}
              onChange={(e) =>
                handleChange("root", "heroSubtitle", e.target.value)
              }
              rows={2}
              className={cn(inputClass, "resize-none")}
            />
          </Field>
        </Section>

        {/* Контакты */}
        <Section title="Контакты" icon={<Phone className="h-4 w-4" />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Телефон (отображение)">
              <input
                type="text"
                value={safeContacts.phone}
                onChange={(e) =>
                  handleChange("contacts", "phone", e.target.value)
                }
                placeholder="+7 (999) 123-45-67"
                className={inputClass}
              />
            </Field>

            <Field label="Телефон (ссылка)" hint="tel:+7...">
              <input
                type="text"
                value={safeContacts.phoneHref}
                onChange={(e) =>
                  handleChange("contacts", "phoneHref", e.target.value)
                }
                placeholder="tel:+79991234567"
                className={inputClass}
              />
            </Field>

            <Field label="Email (отображение)">
              <input
                type="text"
                value={safeContacts.email}
                onChange={(e) =>
                  handleChange("contacts", "email", e.target.value)
                }
                placeholder="info@escoot-shop.ru"
                className={inputClass}
              />
            </Field>

            <Field label="Email (ссылка)" hint="mailto:...">
              <input
                type="text"
                value={safeContacts.emailHref}
                onChange={(e) =>
                  handleChange("contacts", "emailHref", e.target.value)
                }
                placeholder="mailto:info@escoot-shop.ru"
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Адрес">
            <input
              type="text"
              value={safeContacts.address}
              onChange={(e) =>
                handleChange("contacts", "address", e.target.value)
              }
              className={inputClass}
            />
          </Field>

          <Field label="Режим работы">
            <input
              type="text"
              value={safeContacts.workHours}
              onChange={(e) =>
                handleChange("contacts", "workHours", e.target.value)
              }
              placeholder="Пн–Вс: 10:00 – 20:00"
              className={inputClass}
            />
          </Field>
        </Section>

        {/* MAX */}
        <Section
          title="MAX (национальный мессенджер)"
          icon={<MessageCircle className="h-4 w-4" />}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Username" hint="отображается клиенту">
              <input
                type="text"
                value={safeContacts.max.username}
                onChange={(e) =>
                  handleNestedChange("max", "username", e.target.value)
                }
                placeholder="@escoot_shop"
                className={inputClass}
              />
            </Field>

            <Field label="Ссылка" hint="https://max.ru/...">
              <input
                type="text"
                value={safeContacts.max.href}
                onChange={(e) =>
                  handleNestedChange("max", "href", e.target.value)
                }
                placeholder="https://max.ru/escoot_shop"
                className={inputClass}
              />
            </Field>
          </div>
        </Section>

        {/* Telegram */}
        <Section title="Telegram" icon={<Send className="h-4 w-4" />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Username" hint="отображается клиенту">
              <input
                type="text"
                value={safeContacts.telegram.username}
                onChange={(e) =>
                  handleNestedChange("telegram", "username", e.target.value)
                }
                placeholder="@escoot_shop"
                className={inputClass}
              />
            </Field>

            <Field label="Ссылка" hint="https://t.me/...">
              <input
                type="text"
                value={safeContacts.telegram.href}
                onChange={(e) =>
                  handleNestedChange("telegram", "href", e.target.value)
                }
                placeholder="https://t.me/escoot_shop"
                className={inputClass}
              />
            </Field>
          </div>
        </Section>

        {/* Соцсети */}
        <Section
          title="Соцсети (необязательно)"
          icon={<Share2 className="h-4 w-4" />}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="ВКонтакте" hint="https://vk.com/...">
              <input
                type="text"
                value={safeSocial.vk}
                onChange={(e) =>
                  handleChange("social", "vk", e.target.value)
                }
                placeholder="https://vk.com/escoot_shop"
                className={inputClass}
              />
            </Field>

            <Field label="YouTube" hint="https://youtube.com/...">
              <input
                type="text"
                value={safeSocial.youtube}
                onChange={(e) =>
                  handleChange("social", "youtube", e.target.value)
                }
                placeholder="https://youtube.com/@escoot_shop"
                className={inputClass}
              />
            </Field>

            <Field label="Дзен" hint="https://dzen.ru/...">
              <input
                type="text"
                value={safeSocial.dzen}
                onChange={(e) =>
                  handleChange("social", "dzen", e.target.value)
                }
                placeholder="https://dzen.ru/escoot_shop"
                className={inputClass}
              />
            </Field>
          </div>
        </Section>

        {/* Юридические данные */}
        <Section
          title="Юридические данные"
          icon={<FileText className="h-4 w-4" />}
        >
          <Field label="Наименование" hint="ИП / ООО">
            <input
              type="text"
              value={safeLegal.entity}
              onChange={(e) =>
                handleChange("legal", "entity", e.target.value)
              }
              placeholder="ИП Иванов Иван Иванович"
              className={inputClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ИНН">
              <input
                type="text"
                value={safeLegal.inn}
                onChange={(e) =>
                  handleChange("legal", "inn", e.target.value)
                }
                placeholder="123456789012"
                className={inputClass}
              />
            </Field>

            <Field label="ОГРНИП">
              <input
                type="text"
                value={safeLegal.ogrnip}
                onChange={(e) =>
                  handleChange("legal", "ogrnip", e.target.value)
                }
                placeholder="123456789012345"
                className={inputClass}
              />
            </Field>
          </div>
        </Section>
      </div>

      {/* Нижняя кнопка — на мобильных */}
      <div className="mt-6 flex justify-end sm:hidden">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
        >
          <Save className="h-4 w-4" />
          Сохранить
        </button>
      </div>
    </div>
  );
}

/* ============================================
   Вспомогательные компоненты
   ============================================ */
const inputClass =
  "w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-muted/60 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center gap-2">
        {icon && <span className="text-accent-hover">{icon}</span>}
        <h2 className="text-base font-bold">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-text-muted">
        {label}
        {hint && (
          <span className="ml-2 font-normal text-text-muted/60">
            ({hint})
          </span>
        )}
      </label>
      {children}
    </div>
  );
}