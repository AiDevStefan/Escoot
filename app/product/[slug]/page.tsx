import { notFound } from "next/navigation";
import { products } from "@/data/products";
import { categories } from "@/data/categories";
import {
  productGraphJsonLd,
  productBreadcrumbs,
} from "@/lib/json-ld";
import { ProductDetail } from "./ProductDetail";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);

  if (!product) return { title: "Товар не найден" };

  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      images: product.images,
    },
    alternates: {
      canonical: `/product/${product.slug}`,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const categoryInfo = categories.find((c) => c.slug === product.category);

  // Строим граф с breadcrumbs
  const jsonLd = productGraphJsonLd(
    product,
    productBreadcrumbs(product, categoryInfo?.name)
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // XSS-защита: < заменяем на \u003c
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetail slug={slug} />
    </>
  );
}