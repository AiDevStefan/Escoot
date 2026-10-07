"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  LogOut,
  Menu,
  Package,
  User as UserIcon,
  Wrench,
  X,
} from "lucide-react";
import { useAuth } from "@/store/auth";
import { cn } from "@/lib/utils";

interface MobileMenuProps {
  onRepairClick: () => void;
  onAuthClick: () => void;
}

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/services", label: "Ремонт", isButton: true },
  { href: "/about", label: "О нас" },
  { href: "/contacts", label: "Контакты" },
];

export function MobileMenu({ onRepairClick, onAuthClick }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  // Portal рендерится только после гидратации
  useEffect(() => {
    setMounted(true);
  }, []);

  // Блокируем скролл body при открытом меню
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);

  const handleRepair = () => {
    close();
    setTimeout(() => onRepairClick(), 100);
  };

  const handleAuth = () => {
    close();
    setTimeout(() => onAuthClick(), 100);
  };

  const handleLogout = () => {
    close();
    setTimeout(() => {
      logout();
    }, 100);
  };

  // Содержимое меню (что будет в портале)
  const menuContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Затемнение */}
          <motion.div
            key="mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
            className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm md:hidden"
          />

          {/* Панель слева */}
          <motion.aside
            key="mobile-panel"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 z-[201] flex h-full w-[280px] max-w-[85vw] flex-col border-r border-border bg-surface shadow-2xl md:hidden"
          >
            {/* Заголовок */}
            <div className="flex items-center justify-between border-b border-border p-4">
              <span className="text-sm font-bold uppercase tracking-wider text-text-muted">
                Меню
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Закрыть"
                className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Навигация */}
            <nav className="flex-1 overflow-y-auto p-3">
              <ul className="space-y-1">
                {NAV.map((item) => {
                  const isActive = pathname === item.href;

                  if (item.isButton) {
                    return (
                      <li key={item.href}>
                        <button
                          type="button"
                          onClick={handleRepair}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
                        >
                          <Wrench className="h-4 w-4" />
                          {item.label}
                        </button>
                      </li>
                    );
                  }

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={close}
                        className={cn(
                          "flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-accent/15 text-accent-hover"
                            : "text-text-muted hover:bg-surface-2 hover:text-text"
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}

                <li>
                  <Link
                    href="/orders"
                    onClick={close}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      pathname === "/orders"
                        ? "bg-accent/15 text-accent-hover"
                        : "text-text-muted hover:bg-surface-2 hover:text-text"
                    )}
                  >
                    <Package className="h-4 w-4" />
                    Мои заказы
                  </Link>
                </li>

                <li>
                  <Link
                    href="/favorites"
                    onClick={close}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      pathname === "/favorites"
                        ? "bg-accent/15 text-accent-hover"
                        : "text-text-muted hover:bg-surface-2 hover:text-text"
                    )}
                  >
                    <Heart className="h-4 w-4" />
                    Избранное
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Профиль внизу */}
            <div className="border-t border-border p-3">
              {user ? (
                <div className="space-y-2">
                  <Link
                    href="/account"
                    onClick={close}
                    className="flex items-center gap-3 rounded-lg bg-surface-2 px-3 py-2.5 transition-colors hover:bg-surface"
                  >
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-hover">
                      <UserIcon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-text">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-text-muted">
                        {user.email}
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                  >
                    <LogOut className="h-4 w-4" />
                    Выйти
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAuth}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
                >
                  <UserIcon className="h-4 w-4" />
                  Войти / Регистрация
                </button>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <>
      {/* Бургер-кнопка (остаётся в Header) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Открыть меню"
        className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Портал в body — меню рендерится ВНЕ Header */}
      {mounted && createPortal(menuContent, document.body)}
    </>
  );
}