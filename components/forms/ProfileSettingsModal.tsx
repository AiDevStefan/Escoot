"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  Check,
  KeyRound,
  Lock,
  Save,
  Shield,
  User as UserIcon,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

const profileSchema = z.object({
  name: z
    .string()
    .min(2, "Минимум 2 символа")
    .max(60, "Максимум 60 символов")
    .regex(/^[А-Яа-яЁёA-Za-z\s-]+$/, "Только буквы, пробелы и дефис"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const passwordSchema = z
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

type PasswordFormData = z.infer<typeof passwordSchema>;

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

interface ProfileSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = "profile" | "security";

export function ProfileSettingsModal({
  isOpen,
  onClose,
}: ProfileSettingsModalProps) {
  const user = useAuth((s) => s.user);
  const [tab, setTab] = useState<Tab>("profile");

  useEffect(() => {
    if (!isOpen) {
      setTab("profile");
    }
  }, [isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Настройки профиля"
      className="max-w-lg"
    >
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-2 p-1">
        <TabButton
          active={tab === "profile"}
          onClick={() => setTab("profile")}
          icon={<UserIcon className="h-3.5 w-3.5" />}
        >
          Профиль
        </TabButton>
        <TabButton
          active={tab === "security"}
          onClick={() => setTab("security")}
          icon={<Shield className="h-3.5 w-3.5" />}
        >
          Безопасность
        </TabButton>
      </div>

      {tab === "profile" && user && (
        <ProfileTab user={user} onClose={onClose} />
      )}
      {tab === "security" && <SecurityTab />}
    </Modal>
  );
}

function ProfileTab({
  user,
  onClose,
}: {
  user: { name: string; email: string; createdAt: string };
  onClose: () => void;
}) {
  const updateProfile = useAuth((s) => s.updateProfile);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name },
  });

  const currentName = watch("name");
  const isDirty = currentName?.trim() !== user.name;

  const createdDate = new Date(user.createdAt).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const onSubmit = (data: ProfileFormData) => {
    setServerError(null);
    const result = updateProfile(data.name);

    if (!result.ok) {
      setServerError(result.error ?? "Ошибка сохранения");
      return;
    }

    toast.success("Профиль обновлён");
    onClose();
  };

  const handleReset = () => {
    reset({ name: user.name });
    setServerError(null);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Имя"
        placeholder="Иван"
        required
        error={errors.name?.message}
        {...register("name")}
      />

      <div>
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-text-muted">
          Email
          <Lock className="h-3 w-3" />
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-2/50 px-3 py-2.5">
          <span className="flex-1 text-sm text-text-muted">{user.email}</span>
        </div>
        <p className="mt-1 text-[11px] text-text-muted/70">
          Email нельзя изменить — обратитесь в поддержку
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-text-muted">
          Дата регистрации
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-2/50 px-3 py-2.5">
          <span className="text-sm text-text-muted">{createdDate}</span>
        </div>
      </div>

      {serverError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
          {serverError}
        </div>
      )}

      <div className="flex flex-col gap-2 pt-2 sm:flex-row-reverse">
        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover",
            "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
          )}
        >
          <Save className="h-4 w-4" />
          {isSubmitting ? "Сохраняем..." : "Сохранить"}
        </button>

        <button
          type="button"
          onClick={handleReset}
          disabled={!isDirty || isSubmitting}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-text-muted transition-colors",
            "hover:border-accent hover:text-accent-hover",
            "disabled:cursor-not-allowed disabled:opacity-50"
          )}
        >
          Сбросить
        </button>
      </div>

      {!isDirty && !serverError && (
        <p className="text-center text-[11px] text-text-muted">
          Измените имя, чтобы сохранить
        </p>
      )}
    </form>
  );
}

function SecurityTab() {
  const changePassword = useAuth((s) => s.changePassword);
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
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

  const onSubmit = (data: PasswordFormData) => {
    setServerError(null);

    const result = changePassword(data.currentPassword, data.newPassword);

    if (!result.ok) {
      setServerError(result.error ?? "Ошибка смены пароля");
      return;
    }

    setSaved(true);
    reset();
    toast.success("Пароль изменён", "Используйте новый пароль при следующем входе");
  };

  if (saved) {
    return (
      <div className="py-4 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
          <Check className="h-7 w-7 text-green-500" strokeWidth={3} />
        </div>
        <h3 className="mb-1.5 text-lg font-bold">Пароль изменён</h3>
        <p className="mb-5 text-sm text-text-muted">
          Используйте новый пароль при следующем входе в аккаунт.
        </p>
        <button
          type="button"
          onClick={() => setSaved(false)}
          className="rounded-md border border-border px-5 py-2.5 text-sm font-medium text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
        >
          Сменить ещё раз
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <PasswordInput
        label="Текущий пароль"
        placeholder="••••••••"
        required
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
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className={cn(
          "flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover",
          "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
        )}
      >
        <KeyRound className="h-4 w-4" />
        {isSubmitting ? "Меняем..." : "Сменить пароль"}
      </button>
    </form>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors",
        active
          ? "bg-accent text-white"
          : "text-text-muted hover:bg-surface-2/50 hover:text-text"
      )}
    >
      {icon}
      {children}
    </button>
  );
}