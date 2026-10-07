import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn — объединяет классы Tailwind.
 * Пример: cn("p-2", isActive && "bg-accent", "p-4") → "bg-accent p-4"
 * (p-2 и p-4 конфликтуют, tailwind-merge оставит последний)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}