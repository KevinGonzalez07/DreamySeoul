import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Eye, EyeOff, Pencil, Plus, Search, Sparkles, Star } from "lucide-react";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import AvailabilityBadge from "@/components/products/AvailabilityBadge";
import PriceTag from "@/components/products/PriceTag";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAvailability } from "@/lib/utils/pricing";
import type { AvailabilityType } from "@/types";

export const metadata: Metadata = { title: "Productos" };

type Row = {
  id: string;
  name: string;
  slug: string;
  price: number;
  discount_percentage: number;
  availability_type: AvailabilityType;
  stock_quantity: number | null;
  is_featured: boolean;
  is_active: boolean;
  category: { name: string } | null;
  images: { url: string; sort_order: number }[];
};

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";

  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select(
      "id, name, slug, price, discount_percentage, availability_type, stock_quantity, is_featured, is_active, category:categories(name), images:product_images(url, sort_order)",
    )
    .order("created_at", { ascending: false });

  if (q) {
    // Escapa los comodines de ilike para que se busque el texto literal
    query = query.ilike("name", `%${q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`);
  }

  const { data, error } = await query;
  if (error) {
    return <p className="rounded-2xl bg-rosa-suave p-4 text-tinta">{error.message}</p>;
  }
  const products = (data ?? []) as unknown as Row[];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-ciruela">Productos</h1>
        <Link
          href="/admin/productos/nuevo"
          className="inline-flex items-center gap-2 rounded-full bg-rosa px-5 py-2.5 font-bold text-tinta transition hover:brightness-95"
        >
          <Plus className="h-4 w-4" /> Nuevo producto
        </Link>
      </div>

      <Form action="/admin/productos" className="mt-5 flex gap-2">
        <label htmlFor="q" className="sr-only">Buscar productos</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Buscar por nombre…"
          className="min-w-0 flex-1 rounded-full border border-lila bg-white/80 px-5 py-2.5 text-tinta outline-none focus:border-ciruela focus:ring-2 focus:ring-lila-suave"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-lila-suave px-5 py-2.5 font-bold text-ciruela transition hover:brightness-95"
        >
          <Search className="h-4 w-4" /> Buscar
        </button>
      </Form>

      {products.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-lila-claro p-6 text-center text-ciruela">
          {q ? `No hay productos que coincidan con “${q}”.` : "Todavía no has agregado productos."}
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {products.map((p) => {
            const cover = [...p.images].sort((a, b) => a.sort_order - b.sort_order)[0]?.url;
            const availability = getAvailability(p);
            return (
              <li
                key={p.id}
                className="flex flex-wrap items-center gap-4 rounded-3xl border border-lila-suave bg-white/70 p-4"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-lila-claro">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Sparkles className="h-6 w-6 text-lila" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-lg font-semibold text-tinta">{p.name}</p>
                    {p.is_featured && (
                      <Star className="h-4 w-4 fill-dorado text-dorado" aria-label="Destacado" />
                    )}
                    {!p.is_active && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-crema-oscuro px-2 py-0.5 text-xs font-bold text-ciruela">
                        <EyeOff className="h-3 w-3" /> Oculto
                      </span>
                    )}
                    {p.is_active && <Eye className="sr-only" aria-label="Publicado" />}
                  </div>
                  <p className="text-xs text-tinta/60">
                    {p.category?.name ?? "Sin categoría"}
                    {p.availability_type === "in_stock" && <> · {p.stock_quantity ?? 0} en stock</>}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <AvailabilityBadge availability={availability} />
                    <PriceTag price={p.price} discount={p.discount_percentage} />
                  </div>
                </div>

                <div className="flex items-start gap-1">
                  <Link
                    href={`/admin/productos/${p.id}`}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold text-ciruela transition hover:bg-lila-suave"
                  >
                    <Pencil className="h-4 w-4" /> Editar
                  </Link>
                  <DeleteProductButton id={p.id} name={p.name} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}