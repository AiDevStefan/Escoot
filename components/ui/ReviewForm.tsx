"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, X } from "lucide-react";
import { reviewSchema, type ReviewFormData } from "@/lib/validation";
import { useAuth } from "@/store/auth";
import { useReviews } from "@/store/reviews";
import { toast } from "@/store/toasts";
import { Textarea } from "@/components/ui/Textarea";
import { Stars } from "@/components/ui/Stars";
import { cn } from "@/lib/utils";

interface ReviewFormProps {
  productId: string;
}

const MAX_PHOTOS = 5;
const MAX_SIZE_MB = 2;

export function ReviewForm({ productId }: ReviewFormProps) {
  const user = useAuth((s) => s.user);
  const addReview = useReviews((s) => s.addReview);
  const [rating, setRating] = useState(5);
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, text: "" },
  });

  const handlePhotoAdd = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setPhotoError(null);

    if (photos.length + files.length > MAX_PHOTOS) {
      setPhotoError(`Максимум ${MAX_PHOTOS} фото`);
      return;
    }

    const newPhotos: string[] = [];

    for (const file of files) {
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setPhotoError(`Файл ${file.name} больше ${MAX_SIZE_MB} МБ`);
        continue;
      }
      if (!file.type.startsWith("image/")) {
        setPhotoError(`Файл ${file.name} не является изображением`);
        continue;
      }

      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      newPhotos.push(base64);
    }

    setPhotos((prev) => [...prev, ...newPhotos]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePhotoRemove = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  if (!user) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5 text-center text-sm text-text-muted">
        <span className="text-accent-hover underline">Войдите в аккаунт</span>,
        чтобы оставить отзыв
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-5 text-center">
        <p className="text-sm font-medium text-green-500">
          Спасибо за отзыв!
        </p>
      </div>
    );
  }

  const onSubmit = (data: ReviewFormData) => {
    addReview({
      productId,
      userId: user.id,
      userName: user.name,
      rating,
      text: data.text,
      photos,
    });
    setSubmitted(true);
    setPhotos([]);
    reset();
    toast.success("Спасибо за отзыв!");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-2xl border border-border bg-surface p-5"
    >
      <h3 className="text-sm font-bold">Оставить отзыв</h3>

      <div>
        <label className="mb-2 block text-xs font-medium text-text-muted">
          Ваша оценка
        </label>
        <Stars value={rating} onChange={setRating} interactive size="lg" />
      </div>

      <Textarea
        label="Ваш отзыв"
        placeholder="Расскажите о товаре, качестве, доставке..."
        rows={4}
        required
        error={errors.text?.message}
        {...register("text")}
      />

      <div>
        <label className="mb-2 block text-xs font-medium text-text-muted">
          Фото (до {MAX_PHOTOS}, ≤ {MAX_SIZE_MB} МБ каждое)
        </label>

        {photos.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {photos.map((photo, i) => (
              <div
                key={i}
                className="group relative h-20 w-20 overflow-hidden rounded-lg border border-border"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt={`Фото ${i + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handlePhotoRemove(i)}
                  aria-label="Удалить фото"
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {photos.length < MAX_PHOTOS && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoAdd}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-4 text-sm text-text-muted",
                "transition-colors hover:border-accent hover:text-accent-hover"
              )}
            >
              <ImagePlus className="h-5 w-5" />
              Добавить фото
            </button>
          </>
        )}

        {photoError && (
          <p className="mt-2 text-xs text-red-500">{photoError}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={cn(
          "w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-white",
          "transition-colors hover:bg-accent-hover",
          "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted"
        )}
      >
        {isSubmitting ? "Отправляем..." : "Отправить отзыв"}
      </button>
    </form>
  );
}