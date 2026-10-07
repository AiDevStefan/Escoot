 "use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: React.ReactNode;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className, id, checked, ...props }, ref) => {
    const inputId = id || "checkbox";

    return (
      <div className="w-full">
        <label
          htmlFor={inputId}
          className="flex cursor-pointer items-start gap-2.5 text-sm text-text-muted"
        >
          <span className="relative mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center">
            <input
              ref={ref}
              id={inputId}
              type="checkbox"
              checked={checked}
              {...props}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex h-4 w-4 items-center justify-center rounded border-2 transition-colors",
                "border-border bg-surface",
                "peer-checked:border-accent peer-checked:bg-accent",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-accent/30",
                error && "border-red-500"
              )}
            >
              <Check
                className={cn(
                  "h-3 w-3 text-white transition-opacity",
                  checked ? "opacity-100" : "opacity-0"
                )}
                strokeWidth={3}
              />
            </span>
          </span>
          <span className="leading-snug">{label}</span>
        </label>
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
