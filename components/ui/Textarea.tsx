 "use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, ...props }, ref) => {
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
        <textarea
          ref={ref}
          id={inputId}
          {...props}
          className={cn(
            "w-full resize-none rounded-xl border bg-surface px-3 py-2.5 text-sm text-text",
            "placeholder:text-text-muted/60",
            "transition-colors focus:outline-none",
            "focus:ring-2 focus:ring-accent/20",
            error
              ? "border-red-500 focus:border-red-500"
              : "border-border focus:border-accent",
            className
          )}
        />
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
