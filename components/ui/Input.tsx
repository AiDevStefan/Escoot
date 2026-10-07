"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  /** Подсказка рядом с label (серая, в скобках) */
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="w-full">
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium text-text-muted"
        >
          {label}
          {props.required && <span className="ml-1 text-red-500">*</span>}
          {hint && (
            <span className="ml-2 font-normal text-text-muted/60">
              ({hint})
            </span>
          )}
        </label>
        <input
          ref={ref}
          id={inputId}
          {...props}
          className={cn(
            "w-full rounded-xl border bg-surface px-3 py-2.5 text-sm text-text",
            "placeholder:text-text-muted/60",
            "transition-colors focus:outline-none",
            "focus:ring-2 focus:ring-accent/20",
            error
              ? "border-red-500 focus:border-red-500"
              : "border-border focus:border-accent",
            className
          )}
        />
        {error && (
          <p className="mt-1 text-xs text-red-500">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";