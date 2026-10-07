"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Checkbox } from "@/components/ui/Checkbox";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Слово-подтверждение для удаления аккаунта.
 * Принимаем и кириллицу, и латиницу (пользователи часто путают раскладку).
 */
const CONFIRM_WORD = "УДАЛИТЬ";
const CONFIRM_WORD_LATIN = "YJDKBNM"; // "УДАЛИТЬ" в латинской раскладке

/** Что именно удаляется — показываем юзеру */
const DELETED_ITEMS = [
  "Профиль и вход в аккаунт",
  "Избранные товары",
  "Недавно просмотренные",
  "Корзина",
  "Заявки на ремонт",
  "Ваши отзывы",
  "История возвратов",
];

/** Что останется — тоже показываем (для прозрачности) */
const PRESERVED_ITEMS = [
  "История заказов (требование бухгалтерии)",
  "Согласие на cookie",
  "Технические настройки магазина",
];

type Step = "info" | "confirm";

export function DeleteAccountModal({
  isOpen,
  onClose,
}: DeleteAccountModalProps) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const deleteAccount = useAuth((s) => s.deleteAccount);

  /** Текущий шаг: сначала информация, потом подтверждение */
  const [step, setStep] = useState<Step>("info");

  /** Чекбоксы и ввод слова */
  const [understand, setUnderstand] = useState(false);
  const [agree, setAgree] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Сбрасываем всё при закрытии
  useEffect(() => {
    if (!isOpen) {
      setStep("info");
      setUnderstand(false);
      setAgree(false);
      setConfirmText("");
      setIsDeleting(false);
    }
  }, [isOpen]);

  const isConfirmValid =
    confirmText.trim().toUpperCase() === CONFIRM_WORD ||
    confirmText.trim().toUpperCase() === CONFIRM_WORD_LATIN;

  const canDelete = understand && agree && isConfirmValid && !isDeleting;

  const handleDelete = () => {
    if (!canDelete) return;
    setIsDeleting(true);

    try {
      // 1. Удаляем аккаунт из стора → получаем список ключей для очистки
      const keysToRemove = deleteAccount();

      // 2. Чистим localStorage по списку
      let removed = 0;
      for (const key of keysToRemove) {
        try {
          if (localStorage.getItem(key) !== null) {
            localStorage.removeItem(key);
            removed++;
          }
        } catch {
          // ignore — не валим процесс из-за одного ключа
        }
      }

      // 3. Уведомляем юзера
      toast.success(
        "Аккаунт удалён",
        `Очищено разделов: ${removed}. Спасибо, что были с нами!`
      );

      // 4. Закрываем модалку
      onClose();

      // 5. Редирект на главную
      setTimeout(() => {
        router.push("/");
      }, 300);
    } catch (err) {
      console.error("Delete account error:", err);
      toast.error("Не удалось удалить аккаунт", "Попробуйте ещё раз");
      setIsDeleting(false);
    }
  };

  // ============================================
  // ШАГ 1: Информация
  // ============================================
  if (step === "info") {
    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Удаление аккаунта"
        className="max-w-xl"
      >
        <div className="space-y-5">
          {/* Заголовок с иконкой */}
          <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
            <ShieldAlert className="mt-0.5 h-6 w-6 flex-shrink-0 text-red-500" />
            <div>
              <p className="text-sm font-bold text-red-500">
                Это действие необратимо
              </p>
              <p className="mt-1 text-xs leading-relaxed text-red-500/80">
                Аккаунт{" "}
                <strong className="text-red-500">{user?.email}</strong> будет
                удалён навсегда. Восстановить его невозможно.
              </p>
            </div>
          </div>

          {/* Что будет удалено */}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
              Что будет удалено
            </h3>
            <ul className="space-y-1.5">
              {DELETED_ITEMS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm text-text"
                >
                  <Trash2 className="h-3.5 w-3.5 flex-shrink-0 text-red-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Что останется */}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-text-muted">
              Что останется (по закону)
            </h3>
            <ul className="space-y-1.5">
              {PRESERVED_ITEMS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm text-text-muted"
                >
                  <Check className="h-3.5 w-3.5 flex-shrink-0 text-green-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Ссылка на политику */}
          <p className="text-xs leading-relaxed text-text-muted">
            Удаление производится в соответствии со ст. 9 и 21 Федерального
            закона № 152-ФЗ «О персональных данных».{" "}
            <Link
              href="/privacy"
              target="_blank"
              className="text-accent-hover underline hover:text-accent"
            >
              Политика конфиденциальности
            </Link>
          </p>

          {/* Кнопки */}
          <div className="flex flex-col gap-2 pt-2 sm:flex-row-reverse">
            <button
              type="button"
              onClick={() => setStep("confirm")}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
            >
              Понятно, продолжить
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
            >
              <X className="h-4 w-4" />
              Отмена
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  // ============================================
  // ШАГ 2: Подтверждение
  // ============================================
  return (
    <Modal
      isOpen={isOpen}
      onClose={isDeleting ? () => {} : onClose}
      title="Подтверждение удаления"
      className="max-w-xl"
    >
      <div className="space-y-5">
        {/* Короткое напоминание */}
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500" />
          <p className="text-xs leading-relaxed text-red-500/90">
            Вы удаляете аккаунт{" "}
            <strong className="text-red-500">{user?.email}</strong>. Это
            действие <strong>нельзя отменить</strong>.
          </p>
        </div>

        {/* Чекбоксы подтверждения */}
        <div className="space-y-3 rounded-xl border border-border bg-surface-2/30 p-4">
          <Checkbox
            label={
              <span className="text-sm">
                Я понимаю, что <strong>аккаунт будет удалён навсегда</strong>{" "}
                и восстановить его нельзя
              </span>
            }
            checked={understand}
            onChange={(e) =>
              setUnderstand((e.target as HTMLInputElement).checked)
            }
          />

          <Checkbox
            label={
              <span className="text-sm">
                Я согласен на удаление всех моих персональных данных, кроме
                истории заказов
              </span>
            }
            checked={agree}
            onChange={(e) => setAgree((e.target as HTMLInputElement).checked)}
          />
        </div>

        {/* Поле ввода слова */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-text-muted">
            Для подтверждения введите слово{" "}
            <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-red-500">
              {CONFIRM_WORD}
            </code>
          </label>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={CONFIRM_WORD}
            disabled={isDeleting}
            className={cn(
              "w-full rounded-xl border bg-surface px-3 py-2.5 font-mono text-sm uppercase text-text",
              "placeholder:text-text-muted/40 placeholder:normal-case",
              "transition-colors focus:outline-none focus:ring-2 focus:ring-accent/20",
              isConfirmValid
                ? "border-green-500 focus:border-green-500"
                : "border-border focus:border-accent",
              isDeleting && "cursor-not-allowed opacity-60"
            )}
            autoComplete="off"
          />
          {confirmText && !isConfirmValid && (
            <p className="mt-1.5 text-xs text-red-500">
              Слово введено неверно. Нужно: {CONFIRM_WORD}
            </p>
          )}
          {isConfirmValid && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-green-500">
              <Check className="h-3 w-3" />
              Слово введено верно
            </p>
          )}
        </div>

        {/* Кнопки */}
        <div className="flex flex-col gap-2 pt-2 sm:flex-row-reverse">
          <button
            type="button"
            onClick={handleDelete}
            disabled={!canDelete}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition-colors",
              canDelete
                ? "bg-red-500 hover:bg-red-600"
                : "cursor-not-allowed bg-surface-2 text-text-muted"
            )}
          >
            {isDeleting ? (
              <>
                <AlertTriangle className="h-4 w-4 animate-pulse" />
                Удаляем...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                Удалить навсегда
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setStep("info")}
            disabled={isDeleting}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-text-muted transition-colors",
              "hover:border-accent hover:text-accent-hover",
              isDeleting && "cursor-not-allowed opacity-60"
            )}
          >
            <ArrowLeft className="h-4 w-4" />
            Назад
          </button>
        </div>

        {/* Подсказка, если что-то не заполнено */}
        {!canDelete && !isDeleting && (
          <p className="text-center text-[11px] text-text-muted">
            {!understand || !agree
              ? "Отметьте оба чекбокса"
              : !isConfirmValid
              ? `Введите слово «${CONFIRM_WORD}»`
              : ""}
          </p>
        )}
      </div>
    </Modal>
  );
}