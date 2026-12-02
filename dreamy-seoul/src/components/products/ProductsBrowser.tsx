import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import ProductGrid from "@/components/products/ProductGrid";
import { getCategories } from "@/lib/queries/categories";
import { getProducts } from "@/lib/queries/products";

type SearchParams = Promise<{ q?: string | string[]; categoria?: string | string[] }>;

const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

function hrefFor(q: string, categoria?: string) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (categoria) params.set("categoria", categoria);
  const qs = params.toString();
  return qs ? `/productos?${qs}` : "/productos";
}

export default async function ProductsBrowser({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = first(sp.q)?.trim() ?? "";
  const categoria = first(sp.categoria) ?? "";

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ q, categorySlug: categoria || undefined }),
  ]);

  const chip = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-bold transition ${
      active ? "bg-ciruela text-white" : "bg-lila-suave text-ciruela hover:brightness-95"
    }`;

  return (
    <>
      <Form action="/productos" className="flex gap-2">
        {categoria && <input type="hidden" name="categoria" value={categoria} />}
        <label htmlFor="q" className="sr-only">Buscar productos</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Buscar por nombre…"
          className="min-w-0 flex-1 rounded-full border border-lila bg-white/80 px-5 py-3 text-tinta outline-none placeholder:text-tinta/50 focus:border-ciruela focus:ring-2 focus:ring-lila-suave"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-rosa px-5 py-3 font-bold text-tinta transition hover:brightness-95"
        >
          <Search className="h-4 w-4" /> Buscar
        </button>
      </Form>

      <nav aria-label="Filtrar por categoría" className="mt-4 flex flex-wrap gap-2">
        <Link href={hrefFor(q)} className={chip(!categoria)}>Todas</Link>
        {categories.map((c) => (
          <Link key={c.id} href={hrefFor(q, c.slug)} className={chip(categoria === c.slug)}>
            {c.name}
          </Link>
        ))}
      </nav>

      <div className="mt-6 mb-4 flex items-center justify-between text-sm text-ciruela">
        <span>
          {products.length} {products.length === 1 ? "producto" : "productos"}
          {q && <> para “{q}”</>}
        </span>
        {(q || categoria) && (
          <Link href="/productos" className="font-bold hover:underline">
            Limpiar filtros
          </Link>
        )}
      </div>

      <ProductGrid products={products} />
    </>
  );
}