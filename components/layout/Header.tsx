"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Shield,
  ChevronDown,
} from "lucide-react";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { PriceAlertsMenu } from "./PriceAlertsMenu";
import { useCart, selectCartCount } from "@/store/cart";
import { useFavorites, selectFavoritesCount } from "@/store/favorites";
import { useAuth } from "@/store/auth";
import { useCategories } from "@/store/categories";
import { isAdminEmail } from "@/lib/admin";
import { cn } from "@/lib/utils";
import { RepairModal } from "@/components/forms/RepairModal";
import { AuthModal } from "@/components/forms/AuthModal";

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Каталог", hasDropdown: true },
  { href: "/services", label: "Ремонт" },
  { href: "/about", label: "О нас" },
  { href: "/contacts", label: "Контакты" },
];

export function Header() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const user = useAuth((s) => s.user);
  const categories = useCategories((s) => s.categories);
  const [repairOpen, setRepairOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);

  const catalogRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showAdmin = isAdminEmail(user?.email);

  useEffect(() => {
    if (searchParams.get("openAuth") === "1" && !user) {
      setAuthOpen(true);
    }
  }, [searchParams, user]);

  useEffect(() => {
    if (!catalogOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (catalogRef.current && !catalogRef.current.contains(e.target as Node)) {
        setCatalogOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [catalogOpen]);

  const handleMouseEnter = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setCatalogOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimerRef.current = setTimeout(() => setCatalogOpen(false), 150);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <MobileMenu
              onRepairClick={() => setRepairOpen(true)}
              onAuthClick={() => setAuthOpen(true)}
            />
            <Link href="/" className="flex items-center">
              <Logo />
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {NAV.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(item.href + "/");

              if (item.href === "/services") {
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => setRepairOpen(true)}
                    className={cn(
                      "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "text-accent-hover"
                        : "text-text-muted hover:text-text"
                    )}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute -bottom-px left-3 right-3 h-0.5 rounded-full bg-accent-hover" />
                    )}
                  </button>
                );
              }

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.href}
                    ref={catalogRef}
                    className="relative"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "relative flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        isActive
                          ? "text-accent-hover"
                          : "text-text-muted hover:text-text"
                      )}
                    >
                      {item.label}
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform",
                          catalogOpen && "rotate-180"
                        )}
                      />
                      {isActive && (
                        <span className="absolute -bottom-px left-3 right-3 h-0.5 rounded-full bg-accent-hover" />
                      )}
                    </Link>

                    <div
                      className={cn(
                        "absolute left-0 top-full pt-2 transition-all duration-150",
                        catalogOpen
                          ? "pointer-events-auto opacity-100 translate-y-0"
                          : "pointer-events-none opacity-0 -translate-y-1"
                      )}
                    >
                      <div className="min-w-[220px] overflow-hidden rounded-xl border border-border bg-surface shadow-2xl">
                        <Link
                          href="/catalog"
                          onClick={() => setCatalogOpen(false)}
                          className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-bold text-accent-hover transition-colors hover:bg-surface-2"
                        >
                          Все товары
                        </Link>
                        <ul className="py-1">
                          {categories.slice(0, 8).map((cat) => (
                            <li key={cat.slug}>
                              <Link
                                href={`/catalog?category=${cat.slug}`}
                                onClick={() => setCatalogOpen(false)}
                                className="flex items-center justify-between gap-2 px-4 py-2 text-sm text-text-muted transition-colors hover:bg-surface-2 hover:text-accent-hover"
                              >
                                <span>{cat.name}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "text-accent-hover"
                      : "text-text-muted hover:text-text"
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute -bottom-px left-3 right-3 h-0.5 rounded-full bg-accent-hover" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            {/* Поиск — ведёт в каталог с автофокусом */}
            <Link
              href="/catalog?focus=search"
              aria-label="Поиск"
              title="Поиск"
              className="relative rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
            >
              <Search className="h-5 w-5" />
            </Link>

            <PriceAlertsMenu />
            <FavoritesButton />
            {showAdmin && <AdminButton />}
            <ProfileButton
              isAuthenticated={!!user}
              onClick={() => {
                if (user) {
                  window.location.href = "/account";
                } else {
                  setAuthOpen(true);
                }
              }}
            />
            <CartButton />
          </div>
        </div>
      </header>

      <RepairModal isOpen={repairOpen} onClose={() => setRepairOpen(false)} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}

function FavoritesButton() {
  const count = useFavorites(selectFavoritesCount);
  const pathname = usePathname();
  const isActive = pathname === "/favorites";

  return (
    <Link
      href="/favorites"
      aria-label="Избранное"
      className={cn(
        "relative rounded-lg p-2 transition-colors",
        isActive
          ? "bg-accent/15 text-accent-hover"
          : "text-text-muted hover:bg-surface-2 hover:text-text"
      )}
    >
      <Heart className={cn("h-5 w-5", isActive && "fill-current")} />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

function AdminButton() {
  const pathname = usePathname();
  const isActive = pathname.startsWith("/admin");

  return (
    <Link
      href="/admin"
      aria-label="Админ-панель"
      title="Админ-панель"
      className={cn(
        "relative rounded-lg p-2 transition-colors",
        isActive
          ? "bg-accent/15 text-accent-hover"
          : "text-accent-hover hover:bg-surface-2"
      )}
    >
      <Shield className="h-5 w-5" />
    </Link>
  );
}

function ProfileButton({
  isAuthenticated,
  onClick,
}: {
  isAuthenticated: boolean;
  onClick: () => void;
}) {
  const pathname = usePathname();
  const isActive = pathname === "/account";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isAuthenticated ? "Личный кабинет" : "Войти"}
      className={cn(
        "relative rounded-lg p-2 transition-colors",
        isActive
          ? "bg-accent/15 text-accent-hover"
          : isAuthenticated
          ? "text-accent-hover hover:bg-surface-2"
          : "text-text-muted hover:bg-surface-2 hover:text-text"
      )}
    >
      <User className={cn("h-5 w-5", isAuthenticated && "fill-current")} />
    </button>
  );
}

function CartButton() {
  const count = useCart(selectCartCount);
  const toggle = useCart((s) => s.toggle);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Корзина"
      className="relative rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
    >
      <ShoppingCart className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </button>
  );
}