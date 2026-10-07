"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { siteConfig } from "@/data/site-config";

export interface SiteSettings {
  name: string;
  nameSuffix: string;
  tagline: string;
  description: string;
  heroTitle: string;
  heroSubtitle: string;

  contacts: {
    phone: string;
    phoneHref: string;
    email: string;
    emailHref: string;
    max: { label: string; href: string; username: string };
    telegram: { label: string; href: string; username: string };
    address: string;
    workHours: string;
  };

  social: {
    vk: string;
    youtube: string;
    dzen: string;
  };

  legal: {
    inn: string;
    ogrnip: string;
    entity: string;
  };

  url: string;
}

interface SettingsStore {
  settings: SiteSettings;
  updateSettings: (updates: Partial<SiteSettings>) => void;
  updateContacts: (updates: Partial<SiteSettings["contacts"]>) => void;
  updateSocial: (updates: Partial<SiteSettings["social"]>) => void;
  updateLegal: (updates: Partial<SiteSettings["legal"]>) => void;
  reset: () => void;
}

const DEFAULT_SETTINGS: SiteSettings = {
  name: siteConfig.name.split(" ")[0] ?? "EScoot",
  nameSuffix: siteConfig.name.split(" ")[1] ?? "Shop",
  tagline: "Запчасти · Тюнинг · Ремонт",
  description: siteConfig.description,
  heroTitle: "Запчасти для электроскутеров",
  heroSubtitle:
    "Запчасти, тюнинг и ремонт для электроскутеров, электросамокатов, электромотоциклов, электроэндуро и другой электротехники. Оригинальные комплектующие, диагностика, гарантия 12 месяцев.",
  contacts: siteConfig.contacts,
  social: {
    vk: "",
    youtube: "",
    dzen: "",
  },
  legal: siteConfig.legal,
  url: siteConfig.url,
};

function mergeWithDefaults(
  saved: Partial<SiteSettings> | undefined
): SiteSettings {
  if (!saved) return DEFAULT_SETTINGS;

  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    contacts: {
      ...DEFAULT_SETTINGS.contacts,
      ...(saved.contacts ?? {}),
      max: {
        ...DEFAULT_SETTINGS.contacts.max,
        ...(saved.contacts?.max ?? {}),
      },
      telegram: {
        ...DEFAULT_SETTINGS.contacts.telegram,
        ...(saved.contacts?.telegram ?? {}),
      },
    },
    social: {
      ...DEFAULT_SETTINGS.social,
      ...(saved.social ?? {}),
    },
    legal: {
      ...DEFAULT_SETTINGS.legal,
      ...(saved.legal ?? {}),
    },
  };
}

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,

      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),

      updateContacts: (updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            contacts: { ...state.settings.contacts, ...updates },
          },
        })),

      updateSocial: (updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            social: { ...state.settings.social, ...updates },
          },
        })),

      updateLegal: (updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            legal: { ...state.settings.legal, ...updates },
          },
        })),

      reset: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: "escoot-settings",
      version: 4,
      migrate: (persistedState: any, _version) => {
        return {
          settings: mergeWithDefaults(persistedState?.settings),
        };
      },
      merge: (persistedState: any, currentState) => {
        return {
          ...currentState,
          settings: mergeWithDefaults(persistedState?.settings),
        };
      },
    }
  )
);

export const selectSettings = (state: SettingsStore) => state.settings;
export const selectContacts = (state: SettingsStore) => state.settings.contacts;
export const selectLegal = (state: SettingsStore) => state.settings.legal;