 import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  /** Класс для отступа снизу — по умолчанию mb-4 */
  className?: string;
}

export function Breadcrumbs({ items, className = "mb-4" }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Хлебные крошки"
      className={`flex items-center gap-2 text-xs text-text-muted ${className}`}
    >
      <Link href="/" className="transition-colors hover:text-accent-hover">
        Главная
      </Link>

      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-2">
          <span className="text-text-muted/50">/</span>
          {item.href ? (
            <Link
              href={item.href}
              className="transition-colors hover:text-accent-hover"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-text line-clamp-1">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
