 import Link from "next/link";
import { ArrowLeft, Home, Package, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-4">
      {/* Фоновые круги */}
      <div className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-1/4 h-96 w-96 rounded-full bg-accent-2/10 blur-3xl" />

      <div className="relative mx-auto max-w-2xl text-center">
        {/* Большая 404 */}
        <p className="mb-4 font-mono text-[8rem] font-bold leading-none tracking-tighter sm:text-[12rem]">
          <span className="bg-gradient-to-br from-accent via-accent-hover to-accent-2 bg-clip-text text-transparent">
            404
          </span>
        </p>

        {/* Заголовок */}
        <h1 className="mb-3 text-2xl font-bold sm:text-3xl">
          Страница не найдена
        </h1>

        <p className="mx-auto mb-8 max-w-md text-text-muted">
          Возможно, страница удалена, переехала или вы ошиблись в адресе.
          Проверьте ссылку или вернитесь на главную.
        </p>

        {/* Кнопки */}
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
          >
            <Home className="h-4 w-4" />
            На главную
          </Link>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3 text-sm font-bold text-text transition-colors hover:border-accent hover:text-accent-hover"
          >
            <Package className="h-4 w-4" />
            В каталог
          </Link>
        </div>

        {/* Подсказка */}
        <div className="mt-12 flex flex-col items-center gap-2 text-xs text-text-muted">
          <Search className="h-4 w-4 text-accent-hover" />
          <p>
            Ищете конкретную запчасть?{" "}
            <Link
              href="/catalog"
              className="text-accent-hover underline transition-colors hover:text-accent"
            >
              Попробуйте поиск в каталоге
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
