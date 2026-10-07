/**
 * Роли пользователей.
 *
 * - admin   — полный доступ ко всей админке
 * - manager — только операционная работа: заказы, заявки, возвраты, отзывы
 * - null    — доступа в админку нет
 */

export const ADMIN_EMAILS: string[] = [
  "1stefan@ro.ru",
];

export const MANAGER_EMAILS: string[] = [
  // "manager@ro.ru",
];

export type UserRole = "admin" | "manager";

export function getUserRole(
  email: string | undefined | null
): UserRole | null {
  if (!email) return null;
  const normalized = email.toLowerCase().trim();

  if (ADMIN_EMAILS.includes(normalized)) return "admin";
  if (MANAGER_EMAILS.includes(normalized)) return "manager";
  return null;
}

export function isAdminEmail(email: string | undefined | null): boolean {
  return getUserRole(email) !== null;
}

export function isFullAdmin(email: string | undefined | null): boolean {
  return getUserRole(email) === "admin";
}

export type AdminBadgeKey =
  | "orders"
  | "applications"
  | "returns"
  | "reviews"
  | "products"
  | "promocodes";

export interface AdminMenuItem {
  href: string;
  label: string;
  requiredRole: UserRole;
  badge?: AdminBadgeKey;
}

export const ADMIN_MENU: AdminMenuItem[] = [
  { href: "/admin", label: "Дашборд", requiredRole: "manager" },
  {
    href: "/admin/orders",
    label: "Заказы",
    requiredRole: "manager",
    badge: "orders",
  },
  {
    href: "/admin/products",
    label: "Товары",
    requiredRole: "admin",
    badge: "products",
  },
  {
    href: "/admin/categories",
    label: "Категории",
    requiredRole: "admin",
  },
  {
    href: "/admin/applications",
    label: "Заявки",
    requiredRole: "manager",
    badge: "applications",
  },
  {
    href: "/admin/returns",
    label: "Возвраты",
    requiredRole: "manager",
    badge: "returns",
  },
  {
    href: "/admin/reviews",
    label: "Отзывы",
    requiredRole: "manager",
    badge: "reviews",
  },
  {
    href: "/admin/promocodes",
    label: "Промокоды",
    requiredRole: "admin",
    badge: "promocodes",
  },
  {
    href: "/admin/history",
    label: "История",
    requiredRole: "admin",
  },
  {
    href: "/admin/settings",
    label: "Настройки",
    requiredRole: "admin",
  },
];

export function canAccess(
  role: UserRole | null,
  requiredRole: UserRole
): boolean {
  if (!role) return false;
  if (role === "admin") return true;
  return requiredRole === "manager";
}