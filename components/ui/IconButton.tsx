import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type IconButtonVariant = "ghost" | "outline" | "accent" | "danger";
export type IconButtonSize = "sm" | "md" | "lg";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** Текст для скринридера + тултип */
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

const VARIANTS: Record<IconButtonVariant, string> = {
  ghost:
    "text-text-muted hover:bg-surface-2 hover:text-text",
  outline:
    "border border-border text-text-muted hover:border-accent hover:text-accent-hover",
  accent:
    "bg-accent text-white hover:bg-accent-hover",
  danger:
    "text-text-muted hover:bg-red-500/10 hover:text-red-500",
};

const SIZES: Record<IconButtonSize, string> = {
  sm: "h-7 w-7",
  md: "h-9 w-9",
  lg: "h-11 w-11",
};

const ICON_SIZES: Record<IconButtonSize, string> = {
  sm: "[&>svg]:h-3.5 [&>svg]:w-3.5",
  md: "[&>svg]:h-4 [&>svg]:w-4",
  lg: "[&>svg]:h-5 [&>svg]:w-5",
};

/**
 * Кнопка только с иконкой.
 * Обязателен `label` — для aria-label и title.
 *
 * Примеры:
 *   <IconButton label="Закрыть"><X /></IconButton>
 *   <IconButton label="Удалить" variant="danger"><Trash2 /></IconButton>
 *   <IconButton label="Настройки" variant="outline" size="lg"><Settings /></IconButton>
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ children, label, variant = "ghost", size = "md", className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex items-center justify-center rounded-lg transition-colors",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
          "disabled:cursor-not-allowed disabled:opacity-50",
          VARIANTS[variant],
          SIZES[size],
          ICON_SIZES[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";