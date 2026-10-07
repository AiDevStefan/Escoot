 "use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterFormData } from "@/lib/validation";
import { useAuth } from "@/store/auth";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";

interface RegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
}

export function RegisterForm({
  onSuccess,
  onSwitchToLogin,
}: RegisterFormProps) {
  const registerUser = useAuth((s) => s.register);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    reset,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      consent: undefined,
    },
  });

  const consentChecked = watch("consent");

  const onSubmit = (data: RegisterFormData) => {
    setServerError(null);
    const result = registerUser(data.name, data.email, data.password);
    if (!result.ok) {
      setServerError(result.error ?? "Ошибка регистрации");
      return;
    }
    reset();
    onSuccess?.();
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

      <Input
        label="Email"
        type="email"
        placeholder="ivan@example.com"
        required
        error={errors.email?.message}
        {...register("email")}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Пароль"
          type="password"
          placeholder="Минимум 6 символов"
          required
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label="Повторите пароль"
          type="password"
          placeholder="Ещё раз"
          required
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>

      <Checkbox
        label={
          <>
            Согласен на обработку персональных данных в соответствии с{" "}
            <Link
              href="/privacy"
              target="_blank"
              className="text-accent-hover underline hover:text-accent"
            >
              Политикой конфиденциальности
            </Link>
          </>
        }
        error={errors.consent?.message}
        {...register("consent")}
      />

      {serverError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !consentChecked}
        className="w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
      >
        {isSubmitting ? "Создаём аккаунт..." : "Зарегистрироваться"}
      </button>

      {onSwitchToLogin && (
        <p className="text-center text-xs text-text-muted">
          Уже есть аккаунт?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-medium text-accent-hover underline transition-colors hover:text-accent"
          >
            Войти
          </button>
        </p>
      )}
    </form>
  );
}
