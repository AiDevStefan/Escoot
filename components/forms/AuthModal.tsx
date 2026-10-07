 "use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { cn } from "@/lib/utils";

type Tab = "login" | "register";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: Tab;
}

export function AuthModal({
  isOpen,
  onClose,
  defaultTab = "login",
}: AuthModalProps) {
  const [tab, setTab] = useState<Tab>(defaultTab);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Аккаунт">
      {/* Табы */}
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-2 p-1">
        <button
          type="button"
          onClick={() => setTab("login")}
          className={cn(
            "rounded-lg py-2 text-sm font-medium transition-colors",
            tab === "login"
              ? "bg-accent text-white"
              : "text-text-muted hover:text-text"
          )}
        >
          Вход
        </button>
        <button
          type="button"
          onClick={() => setTab("register")}
          className={cn(
            "rounded-lg py-2 text-sm font-medium transition-colors",
            tab === "register"
              ? "bg-accent text-white"
              : "text-text-muted hover:text-text"
          )}
        >
          Регистрация
        </button>
      </div>

      {/* Формы */}
      {tab === "login" ? (
        <LoginForm
          onSuccess={onClose}
          onSwitchToRegister={() => setTab("register")}
        />
      ) : (
        <RegisterForm
          onSuccess={onClose}
          onSwitchToLogin={() => setTab("login")}
        />
      )}
    </Modal>
  );
}
