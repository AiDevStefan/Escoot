"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

/** Схема валидации имени */
const editNameSchema = z.object({
  name: z
    .string()
    .min(2, "Минимум 2 символа")
    .max(60, "Максимум 60 символов")
    .regex(/^[А-Яа-яЁёA-Za-z\s-]+$/, "Только буквы, пробелы и дефис"),
});

type EditNameFormData = z.infer<typeof editNameSchema>;

interface EditNameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EditNameModal({ isOpen, onClose }: EditNameModalProps) {
  const user = useAuth((s) => s.user);
  const updateProfile = useAuth((s) => s.updateProfile);

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<EditNameFormData>({
    resolver: zodResolver(editNameSchema),
    defaultValues: {
      name: "",
    },
  });

  // При открытии — подставляем текущее имя
  useEffect(() => {
    if (isOpen && user) {
      setValue("name", user.name);
      setServerError(null);
    }
  }, [isOpen, user, setValue]);

  // Сброс при закрытии
  useEffect(() => {
    if (!isOpen) {
      reset();
      setServerError(null);
    }
  }, [isOpen, reset]);

  const onSubmit = (data: EditNameFormData) => {
    setServerError(null);

    const result = updateProfile(data.name);

    if (!result.ok) {
      setServerError(result.error ?? "Ошибка сохранения");
      return;
    }

    toast.success("Имя обновлено");
    reset();
    onClose();
  };

  const handleClose = () => {
    reset();
    setServerError(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Редактировать имя"
      className="max-w-md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Имя"
          placeholder="Иван"
          required
          autoFocus
          error={errors.name?.message}
          {...register("name")}
        />

        {serverError && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
            {serverError}
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <button
            type="submit"
            disabled={isSubmitting}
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
            onClick={handleClose}
            disabled={isSubmitting}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-text-muted transition-colors",
              "hover:border-accent hover:text-accent-hover",
              isSubmitting && "cursor-not-allowed opacity-60"
            )}
          >
            <X className="h-4 w-4" />
            Отмена
          </button>
        </div>
      </form>
    </Modal>
  );
}