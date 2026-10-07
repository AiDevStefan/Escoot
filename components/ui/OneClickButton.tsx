"use client";

import { useState } from "react";
import { Zap } from "lucide-react";
import type { Product } from "@/types/product";
import { useAuth } from "@/store/auth";
import { useRouter } from "next/navigation";
import { OneClickModal } from "./OneClickModal";
import { cn } from "@/lib/utils";

interface OneClickButtonProps {
  product: Product;
  className?: string;
}

export function OneClickButton({ product, className }: OneClickButtonProps) {
  const [open, setOpen] = useState(false);
  const user = useAuth((s) => s.user);
  const router = useRouter();

  const handleClick = () => {
    if (!user) {
      router.push("/?openAuth=1");
      return;
    }
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={!product.inStock}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-lg border border-accent/50 bg-accent/10 px-3 py-2 text-xs font-bold text-accent-hover transition-colors hover:bg-accent hover:text-white sm:py-2.5 sm:text-sm",
          "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-2 disabled:text-text-muted",
          className
        )}
      >
        <Zap className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        Купить в 1 клик
      </button>

      <OneClickModal
        product={product}
        isOpen={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}