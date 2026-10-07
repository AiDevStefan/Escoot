"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { repairSchema, type RepairFormData } from "@/lib/validation";
import { useApplications } from "@/store/applications";
import { toast } from "@/store/toasts";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Checkbox } from "@/components/ui/Checkbox";

export function RepairForm() {
  const addApplication = useApplications((s) => s.addApplication);
  const [submitted, setSubmitted] = useState(false);
  const [appId, setAppId] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    reset,
  } = useForm<RepairFormData>({
    resolver: zodResolver(repairSchema),
    defaultValues: {
      name: "",
      phone: "",
      scooterModel: "",
      problem: "",
      consent: undefined,
    },
  });

  const consentChecked = watch("consent");

  const onSubmit = (data: RepairFormData) => {
    const application = addApplication({
      name: data.name,
      phone: data.phone,
      scooterModel: data.scooterModel,
      problem: data.problem,
    });
    setAppId(application.id);
    setSubmitted(true);
    reset();
    toast.success("Заявка отправлена", `Номер: ${application.id}`);
  };

  if (submitted) {
    return (
      <div className="py-4 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
          <Check className="h-7 w-7 text-green-500" strokeWidth={3} />
        </div>
        <h3 className="mb-1.5 text-lg font-bold">Заявка отправлена!</h3>
        <p className="mb-1 text-sm text-text-muted">
          Номер:{" "}
          <span className="font-mono font-bold text-accent-hover">{appId}</span>
        </p>
        <p className="text-sm text-text-muted">
          Свяжемся с вами в течение 15 минут
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Ваше имя"
        placeholder="Александр"
        required
        error={errors.name?.message}
        {...register("name")}
      />

      <Input
        label="Телефон"
        type="tel"
        placeholder="+7 (999) 123-45-67"
        required
        error={errors.phone?.message}
        {...register("phone")}
      />

      <Input
        label="Модель самоката"
        placeholder="Xiaomi Mi Pro 2"
        required
        error={errors.scooterModel?.message}
        {...register("scooterModel")}
      />

      <Textarea
        label="Опишите проблему"
        placeholder="Не включается, не заряжается, скрипят тормоза..."
        rows={4}
        required
        error={errors.problem?.message}
        {...register("problem")}
      />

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

      <button
        type="submit"
        disabled={isSubmitting || !consentChecked}
        className="w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
      >
        {isSubmitting ? "Отправляем..." : "Отправить заявку"}
      </button>

      {!consentChecked && (
        <p className="text-center text-[11px] text-text-muted">
          Для отправки нужно согласие на обработку ПД
        </p>
      )}
    </form>
  );
}