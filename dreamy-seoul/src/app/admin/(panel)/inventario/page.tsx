import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import StockEditor from "@/components/admin/StockEditor";
import AvailabilityBadge from "@/components/products/AvailabilityBadge";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAvailability } from "@/lib/utils/pricing";
import type { Availability, AvailabilityType } from "@/types";

export const metadata: Metadata = { title: "Inventario" };

const LOW_STOCK = 3;

type Row = {
  id: string;
  name: string;
  availability_type: AvailabilityType;
  stock_quantity: number | null;
  category: { name: string } | null;
  images: { url: string; sort_order: number }[];
};

const filters = [
  { key: "todos", label: "Todos", match: null },
  { key: "disponibles", label: "En existencia", match: "available" },
  { key: "agotados", label: "Agotados", match: "sold_out" },
  { key: "pedido", label: "Bajo pedido", match: "made_to_order" },
] as const satisfies readonly { key: string; label: string; match: Availability | null }[];

function rank(status: Availability, stock: number | null) {
  if (status === "sold_out") return 0;
  if (status === "available" && (stock ?? 0) <= LOW_STOCK) return 1;
  if (status === "available") return 2;
  return 3;
}

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string | string[] }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const estadoRaw = Array.isArray(sp.estado) ? sp.estado[0] : sp.estado;
  const active = filters.find((f) => f.key === estadoRaw) ?? filters[0];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, availability_type, stock_quantity, category:categories(name), images:product_images(url, sort_order)",
    );

  if (error) {
    return <p className="rounded-2xl bg-rosa-suave p-4 text-tinta">{error.message}</p>;
  }

  const rows = ((data ?? []) as unknown as Row[]).map((r) => ({ ...r, status: getAvailability(r) }));

  const counts: Record<string, number> = { todos: rows.length };
  for (const f of filters) {
    if (f.match) counts[f.key] = rows.filter((r) => r.status === f.match).length;
  }

  const visible = rows
    .filter((r) => !active.match || r.status === active.match)
    .sort(
      (a, b) =>
        rank(a.status, a.stock_quantity) - rank(b.status, b.stock_quantity) ||
        a.name.localeCompare(b.name, "es"),
    );

  return (
    <>
      <h1 className="font-display text-3xl font-semibold text-ciruela">Inventario</h1>
      <p className="mt-1 text-tinta/80">
        Primero aparecen los agotados y los que tienen {LOW_STOCK} unidades o menos.
      </p>

      <nav aria-label="Filtrar por estado" className="mt-5 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.key}
            href={f.key === "todos" ? "/admin/inventario" : `/admin/inventario?estado=${f.key}`}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              active.key === f.key
                ? "bg-ciruela text-white"
                : "bg-lila-suave text-ciruela hover:brightness-95"
            }`}
          >
            {f.label} ({counts[f.key] ?? 0})
          </Link>
        ))}
      </nav>

      {visible.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-lila-claro p-6 text-center text-ciruela">
          No hay productos en esta vista.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {visible.map((p) => {
            const cover = [...p.images].sort((a, b) => a.sort_order - b.sort_order)[0]?.url;
            const low = p.status === "available" && (p.stock_quantity ?? 0) <= LOW_STOCK;
            return (
              <li
                key={p.id}
                className="flex flex-wrap items-center gap-4 rounded-3xl border border-lila-suave bg-white/70 p-4"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-lila-claro">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Sparkles className="h-5 w-5 text-lila" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    href={`/admin/productos/${p.id}`}
                    className="font-display text-lg font-semibold text-tinta hover:underline"
                  >
                    {p.name}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2">
                    <AvailabilityBadge availability={p.status} />
                    {low && (
                      <span className="rounded-full bg-rosa-suave px-2 py-0.5 text-xs font-bold text-tinta">
                        Pocas unidades
                      </span>
                    )}
                    <span className="text-xs text-tinta/60">{p.category?.name ?? "Sin categoría"}</span>
                  </div>
                </div>

                {p.availability_type === "in_stock" ? (
                  <StockEditor id={p.id} stock={p.stock_quantity ?? 0} />
                ) : (
                  <p className="text-sm text-tinta/60">Bajo pedido: no maneja existencias.</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}