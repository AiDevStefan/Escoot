"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Star,
  Truck,
  Shield,
  RotateCcw,
  Heart,
  Share2,
  HelpCircle,
  Bell,
  BellRing,
} from "lucide-react";
import { categories } from "@/data/categories";
import { formatPrice, discountPercent } from "@/lib/format";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductGallery } from "@/components/ui/ProductGallery";
import { ProductActions } from "@/components/ui/ProductActions";
import { ProductFAQModal } from "@/components/ui/ProductFAQ";
import { SpecsList } from "@/components/ui/SpecsList";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ReviewForm } from "@/components/ui/ReviewForm";
import { ReviewsList } from "@/components/ui/ReviewsList";
import { RecentlyViewed } from "@/components/ui/RecentlyViewed";
import { ViewTracker } from "@/components/ui/ViewTracker";
import { PriceDropHint } from "@/components/ui/PriceDropHint";
import { StickyBuyBar } from "@/components/ui/StickyBuyBar";
import { Badge } from "@/components/ui";
import { useProducts } from "@/store/products";
import { useFavorites } from "@/store/favorites";
import { usePriceAlerts } from "@/store/priceAlerts";
import { toast } from "@/store/toasts";
import { cn } from "@/lib/utils";

interface ProductDetailProps {
  slug: string;
}

type Tab = "description" | "specs" | "reviews" | "delivery";

export function ProductDetail({ slug }: ProductDetailProps) {
  const product = useProducts((s) =>
    s.products.find((p) => p.slug === slug)
  );
  const allProducts = useProducts((s) => s.products);
  const [tab, setTab] = useState<Tab>("description");
  const [faqOpen, setFaqOpen] = useState(false);

  const toggleFavorite = useFavorites((s) => s.toggle);
  const isFavorite = useFavorites((s) =>
    product ? s.items.some((p) => p.id === product.id) : false
  );

  const alerts = usePriceAlerts((s) => s.alerts);
  const addAlert = usePriceAlerts((s) => s.addAlert);
  const removeAlert = usePriceAlerts((s) => s.removeAlert);
  const isTracked = product
    ? alerts.some((a) => a.productId === product.id)
    : false;

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="mb-3 text-2xl font-bold">Товар не найден</h1>
        <p className="text-text-muted">Возможно, товар был удалён</p>
      </div>
    );
  }

  const hasDiscount = !!product.oldPrice && product.oldPrice > product.price;
  const discount = hasDiscount
    ? discountPercent(product.oldPrice!, product.price)
    : 0;

  const categoryInfo = categories.find((c) => c.slug === product.category);

  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleShare = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/product/${product.slug}`
        : "";
    const text = `${product.name} — ${formatPrice(product.price)}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text, url });
      } catch {
        // отменено
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        toast.success("Ссылка скопирована");
      } catch {
        toast.error("Не удалось скопировать");
      }
    }
  };

  const handlePriceAlert = () => {
    if (isTracked) {
      removeAlert(product.id);
      toast.success("Больше не следим за ценой");
    } else {
      addAlert({
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        productImage: product.images[0] ?? "/placeholder-product.svg",
        priceAtSubscribe: product.price,
      });
      toast.success("Следим за ценой!", "Уведомим, когда цена упадёт");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <ViewTracker product={product} />

      <Breadcrumbs
        items={[
          { label: "Каталог", href: "/catalog" },
          ...(categoryInfo
            ? [
                {
                  label: categoryInfo.name,
                  href: `/catalog?category=${categoryInfo.slug}`,
                },
              ]
            : []),
          { label: product.name },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        <div className="min-w-0 lg:sticky lg:top-20 lg:h-fit">
          <ProductGallery
            images={product.images}
            alt={product.name}
            badges={
              <>
                {product.isNew && (
                  <Badge variant="accent-2" size="xs" shape="pill">
                    NEW
                  </Badge>
                )}
                {product.isHit && (
                  <Badge variant="accent" size="xs" shape="pill">
                    ХИТ
                  </Badge>
                )}
                {hasDiscount && (
                  <Badge variant="red" size="xs" shape="pill">
                    -{discount}%
                  </Badge>
                )}
              </>
            }
          />
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="text-xs text-text-muted">{product.brand}</p>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <div className="hidden items-center gap-3 sm:flex">
                <FeatureIcon
                  icon={<Truck className="h-4 w-4" />}
                  text="Доставка"
                />
                <FeatureIcon
                  icon={<Shield className="h-4 w-4" />}
                  text="Гарантия"
                />
                <FeatureIcon
                  icon={<RotateCcw className="h-4 w-4" />}
                  text="Возврат"
                />
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggleFavorite(product)}
                  aria-label={
                    isFavorite ? "Убрать из избранного" : "В избранное"
                  }
                  title={isFavorite ? "Убрать из избранного" : "В избранное"}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
                    isFavorite
                      ? "border-accent bg-accent/10 text-accent-hover"
                      : "border-border text-text-muted hover:border-accent hover:text-accent-hover"
                  )}
                >
                  <Heart
                    className={cn("h-4 w-4", isFavorite && "fill-current")}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Поделиться"
                  title="Поделиться"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFaqOpen(true)}
                  aria-label="Частые вопросы"
                  title="Частые вопросы"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-muted transition-colors hover:border-accent hover:text-accent-hover"
                >
                  <HelpCircle className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <h1 className="text-xl font-bold leading-tight sm:text-2xl">
            {product.name}
          </h1>

          <div className="flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={
                    i <= Math.round(product.rating)
                      ? "h-4 w-4 fill-current text-yellow-500"
                      : "h-4 w-4 text-text-muted"
                  }
                />
              ))}
            </div>
            <span className="text-sm text-text-muted">
              {product.rating} · {product.reviewsCount} отзывов
            </span>
          </div>

          <div className="flex items-center gap-4 sm:hidden">
            <FeatureIcon
              icon={<Truck className="h-4 w-4" />}
              text="Доставка"
            />
            <FeatureIcon
              icon={<Shield className="h-4 w-4" />}
              text="Гарантия"
            />
            <FeatureIcon
              icon={<RotateCcw className="h-4 w-4" />}
              text="Возврат"
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-y border-border py-3">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-2xl font-bold text-text sm:text-3xl">
                {formatPrice(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-base text-text-muted line-through">
                  {formatPrice(product.oldPrice!)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handlePriceAlert}
              aria-label={
                isTracked ? "Больше не следить" : "Следить за ценой"
              }
              title={isTracked ? "Больше не следить" : "Следить за ценой"}
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
                isTracked
                  ? "border-accent bg-accent/10 text-accent-hover"
                  : "border-border text-text-muted hover:border-accent hover:text-accent-hover"
              )}
            >
              {isTracked ? (
                <BellRing className="h-4 w-4 fill-current" />
              ) : (
                <Bell className="h-4 w-4" />
              )}
            </button>
          </div>

          <PriceDropHint
            productId={product.id}
            currentPrice={product.price}
          />

          <ProductActions product={product} />

          <section className="mt-2 w-full min-w-0 overflow-hidden">
            <div className="mb-4 flex w-full min-w-0 flex-wrap gap-1 border-b border-border">
              <TabButton
                active={tab === "description"}
                onClick={() => setTab("description")}
              >
                Описание
              </TabButton>
              <TabButton
                active={tab === "specs"}
                onClick={() => setTab("specs")}
              >
                Характеристики
              </TabButton>
              <TabButton
                active={tab === "reviews"}
                onClick={() => setTab("reviews")}
              >
                Отзывы ({product.reviewsCount})
              </TabButton>
              <TabButton
                active={tab === "delivery"}
                onClick={() => setTab("delivery")}
              >
                Доставка
              </TabButton>
            </div>

            <div className="w-full min-w-0 rounded-lg border border-border bg-surface p-5">
              {tab === "description" && (
                <p className="text-sm leading-relaxed text-text-muted">
                  {product.description}
                </p>
              )}

              {tab === "specs" && <SpecsList product={product} />}

              {tab === "reviews" && (
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
                  <div className="min-w-0">
                    <ReviewsList productId={product.id} />
                  </div>
                  <div className="min-w-0 lg:sticky lg:top-20 lg:h-fit">
                    <ReviewForm productId={product.id} />
                  </div>
                </div>
              )}

              {tab === "delivery" && (
                <div className="space-y-4 text-sm text-text-muted">
                  <div>
                    <h3 className="mb-1 text-sm font-bold text-text">
                      Способы доставки
                    </h3>
                    <ul className="ml-5 list-disc space-y-1">
                      <li>СДЭК — 2-5 рабочих дней</li>
                      <li>Почта России — 3-7 рабочих дней</li>
                      <li>Boxberry — 2-5 рабочих дней</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="mb-1 text-sm font-bold text-text">
                      Оплата
                    </h3>
                    <ul className="ml-5 list-disc space-y-1">
                      <li>Банковская карта (Visa, Mastercard, МИР)</li>
                      <li>СБП — Система быстрых платежей</li>
                      <li>ЮMoney</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="mb-1 text-sm font-bold text-text">
                      Возврат
                    </h3>
                    <p>
                      Возврат в течение 14 дней с момента получения.
                      Подробнее —{" "}
                      <Link
                        href="/offer"
                        className="text-accent-hover hover:underline"
                      >
                        публичная оферта
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Похожие товары</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      )}

      <RecentlyViewed excludeProductId={product.id} />

      <StickyBuyBar product={product} />

      <ProductFAQModal
        product={product}
        isOpen={faqOpen}
        onClose={() => setFaqOpen(false)}
      />
    </div>
  );
}

function FeatureIcon({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <div
      className="flex items-center gap-1.5 text-text-muted"
      title={text}
    >
      <span className="text-accent-hover">{icon}</span>
      <span className="hidden text-[11px] lg:inline">{text}</span>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
        active ? "text-accent-hover" : "text-text-muted hover:text-text"
      )}
    >
      {children}
      {active && (
        <span className="absolute -bottom-px left-0 right-0 h-0.5 rounded-full bg-accent-hover" />
      )}
    </button>
  );
}