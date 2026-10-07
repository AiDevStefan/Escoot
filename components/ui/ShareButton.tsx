 "use client";

import { useState } from "react";
import { Share2, Check, Link2 } from "lucide-react";
import type { Product } from "@/types/product";
import { Modal } from "./Modal";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

interface ShareButtonProps {
  product: Product;
  className?: string;
}

export function ShareButton({ product, className }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const productUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/product/${product.slug}`
      : `https://escoot-shop.ru/product/${product.slug}`;

  const shareText = `${product.name} — ${(product.price / 100).toLocaleString(
    "ru-RU"
  )} ₽`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: shareText,
          url: productUrl,
        });
      } catch (err) {
        // Пользователь отменил — игнорируем
      }
    } else {
      setOpen(true);
    }
  };

  const handleVK = () => {
    const url = `https://vk.com/share.php?url=${encodeURIComponent(
      productUrl
    )}&title=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,width=600,height=500");
    setOpen(false);
  };

  const handleMAX = () => {
    const url = `https://max.ru/share?url=${encodeURIComponent(
      productUrl
    )}&text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,width=600,height=500");
    setOpen(false);
  };

  const handleTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(
      productUrl
    )}&text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,width=600,height=500");
    setOpen(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(productUrl);
      setCopied(true);
      toast.success("Ссылка скопирована");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Не удалось скопировать");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleNativeShare}
        aria-label="Поделиться"
        title="Поделиться"
        className={cn(
          "flex items-center justify-center gap-1.5 rounded-md border border-border px-4 py-2.5 text-xs font-bold text-text-muted transition-colors hover:border-accent hover:text-accent-hover sm:text-sm",
          className
        )}
      >
        <Share2 className="h-4 w-4" />
        <span>Поделиться</span>
      </button>

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Поделиться товаром"
      >
        <div className="space-y-3">
          <p className="text-sm text-text-muted">
            Поделитесь ссылкой на товар:
          </p>

          <div className="grid gap-2">
            {/* ВКонтакте */}
            <button
              type="button"
              onClick={handleVK}
              className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-accent"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#0077FF] text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M13.162 18.994c.609 0 .858-.406.851-.915-.031-1.917.714-2.949 2.059-1.604 1.488 1.488 1.796 2.519 3.603 2.519h3.2c.808 0 1.126-.26 1.126-.668 0-.863-1.421-2.386-2.625-3.504-1.686-1.565-1.765-1.602-.313-3.486 1.801-2.339 4.157-5.336 2.073-5.336h-3.981c-.772 0-.828.435-1.103 1.083-.995 2.347-2.886 5.387-3.604 4.922-.751-.485-.407-2.406-.35-5.261.015-.754.011-1.271-1.141-1.539-.629-.145-1.241-.205-1.809-.205-2.273 0-3.841.953-2.95 1.119 1.571.293 1.42 3.692 1.054 5.16-.638 2.556-3.036-2.024-4.035-4.305-.241-.548-.315-.974-1.175-.974H.981c-.492 0-.787.16-.787.516 0 .602 2.96 6.72 5.786 9.77 2.756 2.975 5.48 2.708 7.182 2.708z" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-bold text-text">ВКонтакте</p>
                <p className="text-xs text-text-muted">Основная соцсеть РФ</p>
              </div>
            </button>

            {/* MAX */}
            <button
              type="button"
              onClick={handleMAX}
              className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-accent"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 4c2 0 3.5 1 4.5 2.5L15 10l-1.5-1.5L12 10 10.5 8.5 9 10l1.5 2.5L12 14l1.5-1.5L15 14l1.5-1.5C15.5 14 14 15 12 15s-3.5-1-4.5-2.5L9 14l1.5-1.5L12 14l1.5-1.5L15 14l-1.5-2.5L12 10l-1.5 1.5L9 10l1.5-2.5C11.5 7 12 6 12 6z" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-bold text-text">MAX</p>
                <p className="text-xs text-text-muted">
                  Национальный мессенджер
                </p>
              </div>
            </button>

            {/* Telegram */}
            <button
              type="button"
              onClick={handleTelegram}
              className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-accent"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#0088CC] text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-bold text-text">Telegram</p>
                <p className="text-xs text-text-muted">
                  Работает с ограничениями
                </p>
              </div>
            </button>

            {/* Копировать */}
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-accent"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-surface-2 text-text-muted">
                {copied ? (
                  <Check className="h-5 w-5 text-green-500" />
                ) : (
                  <Link2 className="h-5 w-5" />
                )}
              </span>
              <div>
                <p className="text-sm font-bold text-text">
                  {copied ? "Скопировано!" : "Копировать ссылку"}
                </p>
                <p className="text-xs text-text-muted">
                  Универсальный вариант
                </p>
              </div>
            </button>
          </div>

          <div className="mt-4 rounded-md border border-border bg-surface-2 p-3">
            <p className="mb-1 text-[10px] uppercase tracking-wider text-text-muted">
              Ссылка
            </p>
            <p className="break-all text-xs text-text">{productUrl}</p>
          </div>
        </div>
      </Modal>
    </>
  );
}
