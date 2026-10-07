import { z } from "zod";

/* ============================================
   Схема оформления заказа
   ============================================ */
export const checkoutSchema = z.object({
  fullName: z
    .string()
    .min(3, "Минимум 3 символа")
    .regex(/^[А-Яа-яЁёA-Za-z\s-]+$/, "Только буквы, пробелы и дефис"),

  phone: z
    .string()
    .min(1, "Введите телефон")
    .regex(
      /^(\+7|8)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}$/,
      "Неверный формат телефона"
    ),

  email: z.string().email("Неверный email"),

  city: z.string().min(2, "Минимум 2 символа"),

  address: z.string().min(5, "Минимум 5 символов"),

  comment: z.string().optional(),

  consent: z.literal(true, {
    message: "Необходимо согласие на обработку персональных данных",
  }),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;

/* ============================================
   Схема заявки на ремонт
   ============================================ */
export const repairSchema = z.object({
  name: z
    .string()
    .min(2, "Минимум 2 символа")
    .regex(/^[А-Яа-яЁёA-Za-z\s-]+$/, "Только буквы, пробелы и дефис"),

  phone: z
    .string()
    .min(1, "Введите телефон")
    .regex(
      /^(\+7|8)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}$/,
      "Неверный формат телефона"
    ),

  scooterModel: z
    .string()
    .min(2, "Минимум 2 символа")
    .max(60, "Слишком длинное название"),

  problem: z
    .string()
    .min(10, "Опишите проблему подробнее (минимум 10 символов)")
    .max(500, "Максимум 500 символов"),

  consent: z.literal(true, {
    message: "Необходимо согласие на обработку персональных данных",
  }),
});

export type RepairFormData = z.infer<typeof repairSchema>;

/* ============================================
   Схема входа
   ============================================ */
export const loginSchema = z.object({
  email: z.string().email("Неверный email"),
  password: z.string().min(6, "Минимум 6 символов"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

/* ============================================
   Схема регистрации
   ============================================ */
export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "Минимум 2 символа")
      .regex(/^[А-Яа-яЁёA-Za-z\s-]+$/, "Только буквы, пробелы и дефис"),

    email: z.string().email("Неверный email"),

    password: z.string().min(6, "Минимум 6 символов"),

    confirmPassword: z.string().min(6, "Минимум 6 символов"),

    consent: z.literal(true, {
      message: "Необходимо согласие на обработку персональных данных",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

/* ============================================
   Схема отзыва
   ============================================ */
export const reviewSchema = z.object({
  rating: z.number().min(1, "Поставьте оценку").max(5, "Максимум 5 звёзд"),

  text: z
    .string()
    .min(10, "Минимум 10 символов")
    .max(500, "Максимум 500 символов"),
});

export type ReviewFormData = z.infer<typeof reviewSchema>;

/* ============================================
   Схема возврата
   ============================================ */
export const returnSchema = z.object({
  reason: z
    .string()
    .min(10, "Опишите причину подробнее (минимум 10 символов)")
    .max(500, "Максимум 500 символов"),

  consent: z.literal(true, {
    message: "Необходимо подтвердить запрос на возврат",
  }),
});

export type ReturnFormData = z.infer<typeof returnSchema>;

/* ============================================
   Схема отмены заказа
   ============================================ */
export const cancelSchema = z.object({
  reason: z.string().max(500, "Максимум 500 символов"),

  consent: z.literal(true, {
    message: "Необходимо подтвердить отмену заказа",
  }),
});

export type CancelFormData = z.infer<typeof cancelSchema>;