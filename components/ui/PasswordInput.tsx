"use client";

import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface PasswordInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  showToggle?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ label, error, className, id, showToggle = true, ...props }, ref) => {
    const [visible, setVisible] = useState(false);
    const inputId = id || label.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="w-full">
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium text-text-muted"
        >
          {label}
          {props.required && <span className="ml-1 text-red-500">*</span>}
        </label>

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={visible ? "text" : "password"}
            {...props}
            className={cn(
              "w-full rounded-xl border bg-surface px-3 py-2.5 pr-11 text-sm text-text",
              "placeholder:text-text-muted/60",
              "transition-colors focus:outline-none",
              "focus:ring-2 focus:ring-accent/20",
              error
                ? "border-red-500 focus:border-red-500"
                : "border-border focus:border-accent",
              className
            )}
          />

          {showToggle && (
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
              title={visible ? "Скрыть пароль" : "Показать пароль"}
              tabIndex={-1}
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2",
                "flex h-7 w-7 items-center justify-center rounded-md",
                "text-text-muted transition-colors",
                "hover:bg-surface-2 hover:text-text",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
              )}
            >
              {visible ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";