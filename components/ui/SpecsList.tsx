 import type { Product } from "@/types/product";

interface SpecsListProps {
  product: Product;
}

export function SpecsList({ product }: SpecsListProps) {
  // Объединяем specs + расширенные поля
  const allSpecs = [
    ...product.specs,
    ...(product.dimensions
      ? [{ label: "Габариты", value: product.dimensions }]
      : []),
    ...(product.weight ? [{ label: "Вес", value: product.weight }] : []),
    ...(product.warranty
      ? [{ label: "Гарантия", value: product.warranty }]
      : []),
    ...(product.country
      ? [{ label: "Страна производства", value: product.country }]
      : []),
    ...(product.sku ? [{ label: "Артикул", value: product.sku }] : []),
  ];

  return (
    <ul className="space-y-1.5 text-sm">
      {allSpecs.map((spec) => (
        <li
          key={spec.label}
          className="flex items-baseline justify-between gap-3 border-b border-border/50 py-1.5 last:border-0"
        >
          <span className="text-text-muted">{spec.label}</span>
          <span className="text-right font-medium text-text">
            {spec.value}
          </span>
        </li>
      ))}
    </ul>
  );
}
