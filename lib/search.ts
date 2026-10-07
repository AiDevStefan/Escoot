import Fuse from "fuse.js";
import type { Product } from "@/types/product";

/**
 * Карта синонимов для поиска.
 *
 * Ключ — каноническое слово (как в товарах).
 * Значение — массив синонимов, которые юзер может ввести.
 *
 * При поиске мы заменяем синонимы на каноническое слово.
 */
const SYNONYMS: Record<string, string[]> = {
  // Аккумуляторы
  аккумулятор: ["аккум", "акб", "батарея", "батарейка", "battery"],
  // Моторы
  мотор: ["двигатель", "моторколесо", "motor", "движок"],
  // Колёса
  колесо: ["колеса", "покрышка", "шина", "камера", "обод"],
  // Тормоза
  тормоз: ["тормоза", "колодки", "brake"],
  // Подвеска
  амортизатор: ["подвеска", "стойка", "shock"],
  // Электроника
  контроллер: ["controller", "плата"],
  // Аксессуары
  фара: ["свет", "led", "headlight"],
  // Общие
  самокат: ["скутер", "электросамокат", "escooter", "scooter"],
  // Бренды (часто пишут латиницей)
  xiaomi: ["сяоми", "ксиоми"],
  shimano: ["шимано"],
};

/** Обратная карта: синоним → каноническое слово */
const SYNONYM_MAP: Record<string, string> = {};

for (const [canonical, synonyms] of Object.entries(SYNONYMS)) {
  for (const syn of synonyms) {
    SYNONYM_MAP[syn.toLowerCase()] = canonical.toLowerCase();
  }
}

/**
 * Нормализация строки:
 * - нижний регистр
 * - убрать дефисы, точки, скобки
 * - схлопнуть пробелы
 * - заменить синонимы на канонические слова
 *
 * Пример:
 *   "Мотор колесо 48V" → "мотор колесо 48v"
 *   "аккум 48в"        → "аккумулятор 48в"
 *   "мотор-колесо"     → "мотор колесо"
 */
export function normalizeQuery(query: string): string {
  let result = query
    .toLowerCase()
    .replace(/[-_.,()[\]{}'"«»]/g, " ") // знаки → пробел
    .replace(/\s+/g, " ") // схлопнуть пробелы
    .trim();

  // Заменяем синонимы на канонические слова
  const words = result.split(" ");
  const normalizedWords = words.map((word) => {
    return SYNONYM_MAP[word] ?? word;
  });

  return normalizedWords.join(" ");
}

/**
 * Нормализация для сравнения (без пробелов).
 * "мотор колесо" → "моторколесо"
 */
export function compactQuery(query: string): string {
  return normalizeQuery(query).replace(/\s+/g, "");
}

/**
 * Создаёт Fuse-индекс для товаров.
 *
 * Поля и веса:
 * - name: 3 (главное)
 * - brand: 2
 * - shortDescription: 1
 * - category: 1
 * - sku: 2 (артикул — часто ищут)
 */
export function createProductSearchIndex(products: Product[]): Fuse<Product> {
  return new Fuse(products, {
    keys: [
      { name: "name", weight: 3 },
      { name: "brand", weight: 2 },
      { name: "sku", weight: 2 },
      { name: "shortDescription", weight: 1 },
      { name: "category", weight: 1 },
    ],
    threshold: 0.4, // 0 = точно, 1 = всё. 0.4 — золотая середина
    distance: 100,
    minMatchCharLength: 2,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: false,
    shouldSort: true,
  });
}

/**
 * Поиск товаров по запросу.
 *
 * 1. Нормализуем запрос (синонимы + пробелы)
 * 2. Пробуем Fuse (fuzzy — опечатки)
 * 3. Если пусто — пробуем compact (без пробелов)
 */
export function searchProducts(
  products: Product[],
  query: string
): Product[] {
  if (!query.trim()) return products;

  const fuse = createProductSearchIndex(products);
  const normalized = normalizeQuery(query);

  // Основной поиск
  const results = fuse.search(normalized);
  if (results.length > 0) {
    return results.map((r) => r.item);
  }

  // Fallback: поиск без пробелов (для "моторколесо" → "мотор колесо")
  const compact = compactQuery(query);
  return products.filter((p) => {
    const haystack = [
      p.name,
      p.brand,
      p.shortDescription,
      p.category,
      p.sku ?? "",
    ]
      .join(" ")
      .toLowerCase()
      .replace(/[-_.,()[\]{}'"«»\s]/g, "");
    return haystack.includes(compact);
  });
}