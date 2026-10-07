 "use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  className,
}: ModalProps) {
  // Esc для закрытия + блокировка скролла body
  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Затемнение */}
          <motion.div
            key="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-sm"
          />

          {/* Модалка */}
          <div
            className="fixed inset-0 z-[151] flex items-center justify-center p-4"
            onClick={onClose}
          >
            <motion.div
              key="modal-content"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "relative w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl",
                className
              )}
            >
              {/* Заголовок */}
              {title && (
                <div className="flex items-center justify-between border-b border-border p-5">
                  <h2 className="text-lg font-bold">{title}</h2>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Закрыть"
                    className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              )}

              {/* Контент */}
              <div className="max-h-[calc(100vh-8rem)] overflow-y-auto p-5">
                {children}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
