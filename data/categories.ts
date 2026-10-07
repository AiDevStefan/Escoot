import type { Category } from "@/types/product";

/**
 * Категории запчастей для электросамокатов.
 */
export const categories: Category[] = [
  {
    slug: "motors",
    name: "Моторы",
    description: "Мотор-колёса и приводы для электросамокатов",
    icon: "Zap",
  },
  {
    slug: "batteries",
    name: "Аккумуляторы",
    description: "Батареи и BMS-платы",
    icon: "BatteryCharging",
  },
  {
    slug: "wheels",
    name: "Колёса и шины",
    description: "Покрышки, камеры, обода",
    icon: "Circle",
  },
  {
    slug: "brakes",
    name: "Тормоза",
    description: "Дисковые, барабанные, колодки",
    icon: "Disc",
  },
  {
    slug: "suspension",
    name: "Подвеска",
    description: "Амортизаторы, пружины, втулки",
    icon: "Waves",
  },
  {
    slug: "electronics",
    name: "Электроника",
    description: "Контроллеры, дисплеи, датчики",
    icon: "Cpu",
  },
  {
    slug: "accessories",
    name: "Аксессуары",
    description: "Фары, звонки, крылья, замки",
    icon: "Wrench",
  },
];