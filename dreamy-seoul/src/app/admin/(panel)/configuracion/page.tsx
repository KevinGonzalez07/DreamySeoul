import type { Metadata } from "next";
import SettingsForm from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Configuración" };

export default async function SettingsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: settings, error } = await supabase
    .from("site_settings")
    .select("whatsapp_number, instagram_handle, facebook_url, contact_email, store_tagline")
    .eq("id", 1)
    .maybeSingle();

  return (
    <>
      <h1 className="font-display text-3xl font-semibold text-ciruela">Configuración</h1>
      <p className="mb-6 mt-1 text-tinta/80">Datos de contacto de Dreamy Seoul.</p>

      {error || !settings ? (
        <p className="rounded-2xl bg-rosa-suave p-4 text-tinta">
          No se pudo cargar la configuración{error ? `: ${error.message}` : "."}
        </p>
      ) : (
        <SettingsForm settings={settings} />
      )}
    </>
  );
}