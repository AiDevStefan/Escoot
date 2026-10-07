 "use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  AlertTriangle,
  X,
} from "lucide-react";
import { useToasts, type ToastType } from "@/store/toasts";
import { cn } from "@/lib/utils";

const META: Record<
  ToastType,
  {
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    iconColor: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    color: "border-green-500/30 bg-green-500/10",
    iconColor: "text-green-500",
  },
  error: {
    icon: AlertCircle,
    color: "border-red-500/30 bg-red-500/10",
    iconColor: "text-red-500",
  },
  warning: {
    icon: AlertTriangle,
    color: "border-yellow-500/30 bg-yellow-500/10",
    iconColor: "text-yellow-500",
  },
  info: {
    icon: Info,
    color: "border-accent/30 bg-accent/10",
    iconColor: "text-accent-hover",
  },
};

export function ToastContainer() {
  const toasts = useToasts((s) => s.toasts);
  const remove = useToasts((s) => s.remove);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[300] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const meta = META[toast.type];
          const Icon = meta.icon;

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 400, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 400, scale: 0.9 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
              }}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-2xl backdrop-blur-xl",
                "bg-surface/95",
                meta.color
              )}
            >
              <Icon
                className={cn("mt-0.5 h-5 w-5 flex-shrink-0", meta.iconColor)}
              />

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-text">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-text-muted">
                    {toast.description}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => remove(toast.id)}
                aria-label="Закрыть"
                className="rounded-lg p-0.5 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
