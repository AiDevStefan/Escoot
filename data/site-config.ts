/**
 * Центральные настройки сайта — контакты, реквизиты, ссылки.
 * Это SEED — начальные значения для стора useSettings.
 * Меняй через админку /admin/settings, а не здесь.
 */

export const siteConfig = {
  name: "EScoot Shop",
  description:
    "Запчасти, тюнинг и ремонт для электроскутеров, электросамокатов, электромотоциклов, электроэндуро и другой электротехники. Оригинальные комплектующие, диагностика, гарантия 12 месяцев.",

  contacts: {
    phone: "+7 (000) 000-00-00",
    phoneHref: "tel:+70000000000",
    email: "info@escoot-shop.ru",
    emailHref: "mailto:info@escoot-shop.ru",

    max: {
      label: "MAX",
      href: "https://max.ru/escoot_shop",
      username: "@escoot_shop",
    },

    telegram: {
      label: "Telegram",
      href: "https://t.me/escoot_shop",
      username: "@escoot_shop",
    },

    address: "Москва, ул. Примерная, д. 1",
    workHours: "Пн–Вс: 10:00 – 20:00",
  },

  legal: {
    entity: "Самозанятый [Фамилия И.О.]",
    inn: "[000000000000]",
    ogrnip: "—",
  },

  url: "http://localhost:3000",
};

export type SiteConfig = typeof siteConfig;