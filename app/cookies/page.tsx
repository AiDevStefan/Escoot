 import { LegalLayout } from "@/components/ui/LegalLayout";

export default function CookiesPage() {
  return (
    <LegalLayout
      title="Правила использования cookie"
      updatedAt="24 сентября 2026 г."
    >
      <section>
        <h2 className="mb-3 text-lg font-bold text-text">
          1. Что такое cookie
        </h2>
        <p>
          Cookie — небольшие текстовые файлы, которые сохраняются в вашем
          браузере при посещении сайта{" "}
          <strong className="text-text">ESCOOT-SHOP.RU</strong> (далее —
          Сайт). Они помогают Сайту запоминать ваши действия и предпочтения
          (например, содержимое корзины) на протяжении определённого времени.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-text">
          2. Какие cookie мы используем
        </h2>
        <ul className="ml-5 list-disc space-y-1">
          <li>
            <strong className="text-text">Обязательные</strong> — нужны для
            работы Сайта (авторизация, корзина, избранное).
          </li>
          <li>
            <strong className="text-text">Аналитические</strong> — помогают
            понять, как пользователи используют Сайт (Яндекс.Метрика).
          </li>
          <li>
            <strong className="text-text">Функциональные</strong> — запоминают
            ваши предпочтения (язык, регион).
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-text">
          3. Зачем мы их используем
        </h2>
        <ul className="ml-5 list-disc space-y-1">
          <li>обеспечение работы корзины, избранного, заказов;</li>
          <li>анализ поведения пользователей и улучшение Сайта;</li>
          <li>запоминание согласия на использование cookie.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-text">
          4. Управление cookie
        </h2>
        <p>
          Вы можете в любой момент отключить или удалить cookie в настройках
          своего браузера. Однако учтите, что это может повлиять на работу
          Сайта — например, корзина и избранное не будут сохраняться.
        </p>
        <p>Инструкции для популярных браузеров:</p>
        <ul className="ml-5 list-disc space-y-1">
          <li>Chrome: Настройки → Конфиденциальность и безопасность → Cookie;</li>
          <li>Firefox: Настройки → Приватность и защита → Cookie;</li>
          <li>Safari: Настройки → Конфиденциальность → Cookie;</li>
          <li>Edge: Настройки → Файлы cookie и разрешения сайтов.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-text">
          5. Согласие на использование cookie
        </h2>
        <p>
          При первом посещении Сайта появляется уведомление об использовании
          cookie. Продолжая использовать Сайт, вы соглашаетесь с настоящими
          Правилами. Если вы не согласны — закройте Сайт или отключите cookie
          в браузере.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-text">
          6. Контакты
        </h2>
        <p>
          По вопросам использования cookie обращайтесь на email:{" "}
          <a
            href="mailto:info@escoot-shop.ru"
            className="text-accent-hover hover:underline"
          >
            info@escoot-shop.ru
          </a>
        </p>
      </section>
    </LegalLayout>
  );
}
