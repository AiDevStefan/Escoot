"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, KeyRound } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Введите текущий пароль"),
    newPassword: z
      .string()
      .min(6, "Минимум 6 символов")
      .max(100, "Максимум 100 символов"),
    confirmPassword: z.string().min(6, "Минимум 6 символов"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: "Новый пароль совпадает с текущим",
    path: ["newPassword"],
  });

type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

type PasswordStrength = "weak" | "medium" | "strong" | "none";

function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return "none";
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 2) return "weak";
  if (score <= 4) return "medium";
  return "strong";
}

const STRENGTH_META: Record<
  Exclude<PasswordStrength, "none">,
  { label: string; color: string; barColor: string; width: string }
> = {
  weak: {
    label: "Слабый",
    color: "text-red-500",
    barColor: "bg-red-500",
    width: "w-1/3",
  },
  medium: {
    label: "Средний",
    color: "text-yellow-500",
    barColor: "bg-yellow-500",
    width: "w-2/3",
  },
  strong: {
    label: "Надёжный",
    color: "text-green-500",
    barColor: "bg-green-500",
    width: "w-full",
  },
};

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({
  isOpen,
  onClose,
}: ChangePasswordModalProps) {
  const changePassword = useAuth((s) => s.changePassword);

  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = watch("newPassword") ?? "";
  const strength = useMemo(
    () => getPasswordStrength(newPassword),
    [newPassword]
  );

  useEffect(() => {
    if (!isOpen) {
      reset();
      setServerError(null);
      setSaved(false);
    }
  }, [isOpen, reset]);

  const onSubmit = (data: ChangePasswordFormData) => {
    setServerError(null);

    const result = changePassword(data.currentPassword, data.newPassword);

    if (!result.ok) {
      setServerError(result.error ?? "Ошибка смены пароля");
      return;
    }

    setSaved(true);
    toast.success(
      "Пароль изменён",
      "Используйте новый пароль при следующем входе"
    );
  };

  const handleClose = () => {
    reset();
    setServerError(null);
    setSaved(false);
    onClose();
  };

  if (saved) {
    return (
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="Пароль изменён"
        className="max-w-md"
      >
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
            <Check className="h-7 w-7 text-green-500" strokeWidth={3} />
          </div>
          <h3 className="mb-1.5 text-lg font-bold">Готово!</h3>
          <p className="mb-6 text-sm text-text-muted">
            Пароль успешно изменён. Используйте новый пароль при следующем
            входе в аккаунт.
          </p>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md bg-accent px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            Понятно
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Смена пароля"
      className="max-w-md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <PasswordInput
          label="Текущий пароль"
          placeholder="••••••••"
          required
          autoFocus
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register("currentPassword")}
        />

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-surface px-2 text-[10px] uppercase tracking-wider text-text-muted">
              Новый пароль
            </span>
          </div>
        </div>

        <div>
          <PasswordInput
            label="Новый пароль"
            placeholder="Минимум 6 символов"
            required
            autoComplete="new-password"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />

          {newPassword && strength !== "none" && (
            <div className="mt-2">
              <div className="h-1 w-full overflow-hidden rounded-full bg-surface-2">
                <div
                  className={cn(
                    "h-full transition-all duration-300",
                    STRENGTH_META[strength].barColor,
                    STRENGTH_META[strength].width
                  )}
                />
              </div>
              <p
                className={cn(
                  "mt-1.5 flex items-center gap-1 text-[11px]",
                  STRENGTH_META[strength].color
                )}
              >
                <KeyRound className="h-3 w-3" />
                Надёжность: {STRENGTH_META[strength].label}
              </p>
            </div>
          )}
        </div>

        <PasswordInput
          label="Повторите новый пароль"
          placeholder="Ещё раз"
          required
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {serverError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
            <KeyRound className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
            {serverError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover",
            "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
          )}
        >
          {isSubmitting ? "Сохраняем..." : "Сменить пароль"}
        </button>
      </form>
    </Modal>
  );
}