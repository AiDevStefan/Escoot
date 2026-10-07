// ============================================
// UI-компоненты — центральный экспорт
// ============================================
// Использование:
//   import { Button, Badge, Card } from "@/components/ui";
// ============================================

// Базовые UI
export { Button } from "./Button";
export type { ButtonVariant, ButtonSize, ButtonShape } from "./Button";

export { Badge, SolidBadge } from "./Badge";
export type { BadgeVariant, BadgeSize } from "./Badge";

export { Card, CardHeader, CardTitle, CardContent } from "./Card";

export { IconButton } from "./IconButton";
export type { IconButtonVariant, IconButtonSize } from "./IconButton";

// Формы
export { Input } from "./Input";
export { Textarea } from "./Textarea";
export { Checkbox } from "./Checkbox";
export { PasswordInput } from "./PasswordInput";

// Модалки
export { Modal } from "./Modal";

// Утилиты
export { Skeleton } from "./Skeleton";
export { Stars } from "./Stars";
export { Breadcrumbs } from "./Breadcrumbs";

// Карточки товара
export { ProductCard } from "./ProductCard";
export { ProductCardSkeleton, ProductGridSkeleton } from "./ProductCardSkeleton";
export { ProductGallery } from "./ProductGallery";

// Специфичные
export { PriceDropBadge } from "./PriceDropBadge";
export { PriceDropBanner } from "./PriceDropBanner";
export { PriceDropHint } from "./PriceDropHint";
export { RecentlyViewed } from "./RecentlyViewed";
export { ShareButton } from "./ShareButton";
export { StickyBuyBar } from "./StickyBuyBar";
export { SpecsList } from "./SpecsList";
export { ScrollToTop } from "./ScrollToTop";
export { RouteProgress } from "./RouteProgress";
export { ViewTracker } from "./ViewTracker";
export { VisitTracker } from "./VisitTracker";