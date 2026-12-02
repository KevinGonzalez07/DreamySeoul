import StatCard from "@/components/admin/StatCard";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getTodayISO } from "@/lib/utils/format";
import { getAvailability } from "@/lib/utils/pricing";

export default async function AdminHomePage() {
  await requireAdmin();
  const supabase = await createClient();

  const [productsRes, eventsRes] = await Promise.all([
    supabase.from("products").select("availability_type, stock_quantity, discount_percentage"),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true)
      .gte("event_date", getTodayISO()),
  ]);

  if (productsRes.error || eventsRes.error) {
    return (
      <p className="rounded-2xl bg-rosa-suave p-4 text-tinta">
        No se pudieron cargar los datos: {productsRes.error?.message ?? eventsRes.error?.message}
      </p>
    );
  }

  const products = productsRes.data ?? [];
  let available = 0;
  let madeToOrder = 0;
  let soldOut = 0;
  let discounted = 0;

  for (const p of products) {
    const status = getAvailability(p);
    if (status === "available") available++;
    else if (status === "made_to_order") madeToOrder++;
    else soldOut++;
    if (p.discount_percentage > 0) discounted++;
  }

  return (
    <>
      <h1 className="font-display text-3xl font-semibold text-ciruela">Resumen</h1>
      <p className="mt-1 text-tinta/80">Así está tu tienda ahora mismo.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        <StatCard label="Total de productos" value={products.length} tone="lila" />
        <StatCard label="Disponibles" value={available} tone="cielo" />
        <StatCard label="Bajo pedido" value={madeToOrder} tone="lila" />
        <StatCard label="Agotados" value={soldOut} tone="crema" />
        <StatCard label="Con descuento" value={discounted} tone="rosa" />
        <StatCard label="Próximos eventos" value={eventsRes.count ?? 0} tone="cielo" />
      </div>
    </>
  );
}