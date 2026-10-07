import type { Product } from "@/types/product";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** Базовые ID для связей сущностей */
const ORG_ID = `${BASE_URL}/#organization`;
const WEBSITE_ID = `${BASE_URL}/#website`;

/**
 * Organization — базовая сущность.
 * Определяется один раз, ссылается через @id везде.
 */
export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "EScoot Shop",
    url: BASE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${BASE_URL}/logo.png`,
      width: 512,
      height: 512,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+7 (000) 000-00-00",
      contactType: "customer service",
      areaServed: "RU",
      availableLanguage: ["Russian"],
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "RU",
      addressLocality: "Москва",
      streetAddress: "ул. Примерная, д. 1",
    },
  };
}

/**
 * WebSite — сам сайт.
 */
export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: BASE_URL,
    name: "EScoot Shop",
    publisher: { "@id": ORG_ID },
    inLanguage: "ru-RU",
  };
}

/**
 * Brand — бренд товара.
 * Создаётся динамически для каждого бренда.
 */
export function brandJsonLd(brandName: string) {
  const id = `${BASE_URL}/#brand-${brandName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}`;

  return {
    "@type": "Brand",
    "@id": id,
    name: brandName,
    // Связь: бренд принадлежит организации (если это собственный бренд)
    // или является независимым производителем
    ...(brandName.toLowerCase() === "escoot"
      ? { parentOrganization: { "@id": ORG_ID } }
      : {}),
  };
}

/**
 * BreadcrumbList — хлебные крошки.
 */
export function breadcrumbJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${BASE_URL}/#breadcrumb`,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url.startsWith("http")
        ? item.url
        : `${BASE_URL}${item.url}`,
    })),
  };
}

/**
 * Product — главная сущность.
 * Связывается с Organization, Brand, WebSite, BreadcrumbList.
 */
export function productGraphJsonLd(
  product: Product,
  breadcrumbs?: { name: string; url: string }[]
) {
  const productId = `${BASE_URL}/product/${product.slug}#product`;
  const brand = brandJsonLd(product.brand);

  // Основной граф
  const graph: Record<string, unknown>[] = [
    organizationJsonLd(),
    websiteJsonLd(),
    brand,
  ];

  // Breadcrumb (если передан)
  if (breadcrumbs && breadcrumbs.length > 0) {
    graph.push(breadcrumbJsonLd(breadcrumbs));
  }

  // Product
  const productNode: Record<string, unknown> = {
    "@type": "Product",
    "@id": productId,
    name: product.name,
    description: product.shortDescription,
    sku: product.sku || product.id,
    image: product.images.map((img) =>
      img.startsWith("http") ? img : `${BASE_URL}${img}`
    ),
    brand: { "@id": brand["@id"] },
    manufacturer: { "@id": brand["@id"] },
    isPartOf: { "@id": WEBSITE_ID },
    offers: {
      "@type": "Offer",
      "@id": `${productId}#offer`,
      url: `${BASE_URL}/product/${product.slug}`,
      priceCurrency: "RUB",
      price: (product.price / 100).toFixed(2),
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": ORG_ID },
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
    },
  };

  // Рейтинг — ТОЛЬКО если есть отзывы (иначе Google может наложить санкции)
  if (product.reviewsCount > 0 && product.rating > 0) {
    productNode.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.rating.toFixed(1),
      reviewCount: product.reviewsCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  graph.push(productNode);

  // Возвращаем @graph
  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

/**
 * Обратная совместимость — старая функция.
 * @deprecated Используй productGraphJsonLd
 */
export function productJsonLd(product: Product) {
  const graph = productGraphJsonLd(product);
  // Ищем Product в графе и возвращаем его для совместимости
  const productNode = graph["@graph"].find(
    (node) => node["@type"] === "Product"
  );
  return {
    "@context": "https://schema.org",
    ...productNode,
  };
}

/**
 * Хлебные крошки для страницы товара.
 */
export function productBreadcrumbs(product: Product, categoryName?: string) {
  const crumbs: { name: string; url: string }[] = [
    { name: "Главная", url: "/" },
    { name: "Каталог", url: "/catalog" },
  ];

  if (categoryName) {
    crumbs.push({
      name: categoryName,
      url: `/catalog?category=${product.category}`,
    });
  }

  crumbs.push({
    name: product.name,
    url: `/product/${product.slug}`,
  });

  return crumbs;
}