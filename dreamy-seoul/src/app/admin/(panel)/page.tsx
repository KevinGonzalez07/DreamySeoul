import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function AdminHomePage() {
  await requireAdmin();
  const supabase = await createClient();

  const [categories, settings] = await Promise.all([
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase.from("site_settings").select("whatsapp_number, instagram_handle").eq("id", 1).maybeSingle(),
  ]);

  const connected = !categories.error && !settings.error;

  return (
    <>
      <h1 className="font-display text-3xl font-semibold text-ciruela">¡Hola! 🌙</h1>
      <p className="mt-2 text-tinta/80">
        Tu panel está en construcción. Esta tarjeta confirma que la conexión funciona.
      </p>

      <div className="mt-6 rounded-3xl border border-lila-suave bg-white/70 p-6">
        <p className="font-bold text-ciruela">
          Conexión con Supabase: {connected ? "correcta ✓" : "con errores ✗"}
        </p>
        {connected ? (
          <ul className="mt-3 space-y-1 text-sm text-tinta">
            <li>Categorías en la base de datos: {categories.count}</li>
            <li>WhatsApp configurado: {settings.data?.whatsapp_number}</li>
            <li>Instagram configurado: @{settings.data?.instagram_handle}</li>
          </ul>
        ) : (
          <p className="mt-3 text-sm text-tinta">
            {categories.error?.message ?? settings.error?.message}
          </p>
        )}
      </div>
    </>
  );
}