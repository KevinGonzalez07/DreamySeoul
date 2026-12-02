import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus, Sparkles } from "lucide-react";
import DeleteCategoryButton from "@/components/admin/DeleteCategoryButton";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Categorías" };

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [categoriesRes, productsRes] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order").order("name"),
    supabase.from("products").select("category_id"),
  ]);

  if (categoriesRes.error) {
    return <p className="rounded-2xl bg-rosa-suave p-4 text-tinta">{categoriesRes.error.message}</p>;
  }

  const counts = new Map<string, number>();
  for (const p of productsRes.data ?? []) {
    counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
  }

  const categories = categoriesRes.data ?? [];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-ciruela">Categorías</h1>
        <Link
          href="/admin/categorias/nueva"
          className="inline-flex items-center gap-2 rounded-full bg-rosa px-5 py-2.5 font-bold text-tinta transition hover:brightness-95"
        >
          <Plus className="h-4 w-4" /> Nueva categoría
        </Link>
      </div>

      {categories.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-lila-claro p-6 text-center text-ciruela">
          Todavía no hay categorías.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {categories.map((c) => {
            const n = counts.get(c.id) ?? 0;
            return (
              <li
                key={c.id}
                className="flex flex-wrap items-center gap-4 rounded-3xl border border-lila-suave bg-white/70 p-4"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-lila-claro">
                  {c.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.image_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Sparkles className="h-6 w-6 text-lila" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold text-tinta">{c.name}</p>
                  <p className="text-xs text-tinta/60">
                    /categorias/{c.slug} · {n} {n === 1 ? "producto" : "productos"} · orden {c.sort_order}
                  </p>
                </div>

                <div className="flex items-start gap-1">
                  <Link
                    href={`/admin/categorias/${c.id}`}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold text-ciruela transition hover:bg-lila-suave"
                  >
                    <Pencil className="h-4 w-4" /> Editar
                  </Link>
                  <DeleteCategoryButton id={c.id} name={c.name} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}