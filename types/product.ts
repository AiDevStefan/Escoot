export type CategorySlug =
  | "motors"
  | "batteries"
  | "wheels"
  | "brakes"
  | "suspension"
  | "electronics"
  | "accessories";

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
  icon: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  oldPrice?: number;
  category: CategorySlug;
  brand: string;
  images: string[];
  specs: ProductSpec[];
  dimensions?: string;
  weight?: string;
  warranty?: string;
  country?: string;
  sku?: string;
  inStock: boolean;
  isNew?: boolean;
  isHit?: boolean;
  /** Скрыт с сайта (не показывается в каталоге) */
  hidden?: boolean;
  rating: number;
  reviewsCount: number;
}