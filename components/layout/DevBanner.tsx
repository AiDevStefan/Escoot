"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { useAuth } from "@/store/auth";
import { isAdminEmail } from "@/lib/admin";
import {
  DEV_BANNER_ENABLED,
  DEV_BANNER_TEXT,
  DEV_BANNER_SUBTEXT,
} from "@/lib/dev-config";

const STORAGE_KEY = "escoot-dev-banner-closed";

export function DevBanner() {
  const user = useAuth((s) => s.user);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    if (!DEV_BANNER_ENABLED) return;

    // Скрываем для админов
    if (user && isAdminEmail(user.email)) return;

    // Скрываем, если юзер уже закрыл баннер
    const closed = sessionStorage.getItem(STORAGE_KEY) === "1";
    if (closed) return;

    setVisible(true);
  }, [user]);

  const handleClose = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  };

  if (!mounted || !DEV_BANNER_ENABLED) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-40 overflow-hidden border-b border-yellow-500/30 bg-yellow-500/10 backdrop-blur-sm"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
            <AlertTriangle className="h-4 w-4 flex-shrink-0 text-yellow-500" />

            <p className="flex-1 text-xs text-yellow-500 sm:text-sm">
              <span className="font-bold">{DEV_BANNER_TEXT}</span>{" "}
              <span className="text-yellow-500/90">{DEV_BANNER_SUBTEXT}</span>
            </p>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Закрыть"
              className="flex-shrink-0 rounded-lg p-1 text-yellow-500 transition-colors hover:bg-yellow-500/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}