 "use client";

import { useEffect } from "react";
import { useViewed } from "@/store/viewed";
import type { Product } from "@/types/product";

interface ViewTrackerProps {
  product: Product;
}

/**
 * Невидимый компонент — при монтировании добавляет товар
 * в «недавно просмотренные».
 */
export function ViewTracker({ product }: ViewTrackerProps) {
  useEffect(() => {
    useViewed.getState().add(product);
  }, [product]);

  return null;
}
