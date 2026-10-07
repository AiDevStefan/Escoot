import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "accent"
  | "accent-2"
  | "red"
  | "green"
  | "yellow"
  | "orange"
  | "blue"
  | "muted";

export type BadgeSize = "xs" | "sm" | "md";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  shape?: "default" | "pill";
  withDot?: boolean;
  className?: string;
}

const VARIANTS: Record<BadgeVariant, string> = {
  accent: "bg-accent/15 text-accent-hover",
  "accent-2": "bg-accent-2/15 text-accent-2",
  red: "bg-red-500/15 text-red-500",
  green: "bg-green-500/15 text-green-500",
  yellow: "bg-yellow-500/15 text-yellow-500",
  orange: "bg-orange-500/15 text-orange-500",
  blue: "bg-blue-500/15 text-blue-500",
  muted: "bg-surface-2 text-text-muted",
};

const SOLID_VARIANTS: Record<BadgeVariant, string> = {
  accent: "bg-accent text-white",
  "accent-2": "bg-accent-2 text-white",
  red: "bg-red-500 text-white",
  green: "bg-green-500 text-white",
  yellow: "bg-yellow-500 text-white",
  orange: "bg-orange-500 text-white",
  blue: "bg-blue-500 text-white",
  muted: "bg-surface-2 text-text",
};

const SIZES: Record<BadgeSize, string> = {
  xs: "px-1.5 py-0.5 text-[9px] gap-1",
  sm: "px-2 py-0.5 text-[10px] gap-1",
  md: "px-2.5 py-1 text-xs gap-1.5",
};

const DOT_SIZES: Record<BadgeSize, string> = {
  xs: "h-1 w-1",
  sm: "h-1.5 w-1.5",
  md: "h-1.5 w-1.5",
};

/** Прозрачный бейдж (для статусов, меток) */
export function Badge({
  children,
  variant = "accent",
  size = "sm",
  shape = "pill",
  withDot = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-bold uppercase tracking-wider",
        shape === "pill" ? "rounded-full" : "rounded-md",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
    >
      {withDot && (
        <span className={cn("rounded-full bg-current", DOT_SIZES[size])} />
      )}
      {children}
    </span>
  );
}

/** Solid-бейдж (для NEW/ХИТ/-% поверх фото товара) */
export function SolidBadge({
  children,
  variant = "accent",
  size = "sm",
  shape = "pill",
  className,
}: Omit<BadgeProps, "withDot">) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-bold uppercase tracking-wider",
        shape === "pill" ? "rounded-full" : "rounded-md",
        SOLID_VARIANTS[variant],
        SIZES[size],
        className
      )}
    >
      {children}
    </span>
  );
}