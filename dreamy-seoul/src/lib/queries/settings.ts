import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { siteConfig } from "@/lib/site-config";
import type { SiteSettings } from "@/types";

async function fetchSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("whatsapp_number, instagram_handle, facebook_url, contact_email, store_tagline")
    .eq("id", 1)
    .single();

  if (error || !data) throw new Error(`No se pudo leer site_settings: ${error?.message}`);
  return data as SiteSettings;
}

/** Configuración del sitio; si la base de datos falla, usa el respaldo. */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    return await fetchSettings();
  } catch (error) {
    console.error(error);
    return {
      whatsapp_number: siteConfig.whatsappNumber,
      instagram_handle: siteConfig.instagramHandle,
      facebook_url: null,
      contact_email: null,
      store_tagline: null,
    };
  }
}