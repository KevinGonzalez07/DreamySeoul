"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type SettingsState = { error?: string; saved?: boolean };

/** "81 4809 0772" o "+52 81 4809 0772" -> "528148090772" (código de México si faltaba). */
function normalizeWhatsApp(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 10) digits = `52${digits}`;
  if (digits.length < 11 || digits.length > 15) return null;
  return digits;
}

/** "@usuario", "usuario" o "https://instagram.com/usuario/" -> "usuario". */
function normalizeInstagram(raw: string): string | null {
  const handle = raw
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];
  return /^[A-Za-z0-9._]{1,30}$/.test(handle) ? handle : null;
}

const emailSchema = z.email();

export async function updateSettingsAction(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  await requireAdmin();
  const get = (key: string) => (formData.get(key) ?? "").toString().trim();

  const whatsapp = normalizeWhatsApp(get("whatsapp_number"));
  if (!whatsapp) {
    return { error: "El WhatsApp no es válido. Escribe tu número a 10 dígitos o con código de país." };
  }

  const instagram = normalizeInstagram(get("instagram_handle"));
  if (!instagram) {
    return { error: "El usuario de Instagram no es válido. Usa letras, números, puntos o guiones bajos." };
  }

  const email = get("contact_email");
  if (email && !emailSchema.safeParse(email).success) {
    return { error: "El correo de contacto no es válido." };
  }

  const tagline = get("store_tagline");
  if (tagline.length > 80) return { error: "La frase de la tienda es demasiado larga (máximo 80 caracteres)." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .update({
      whatsapp_number: whatsapp,
      instagram_handle: instagram,
      contact_email: email || null,
      store_tagline: tagline || null,
    })
    .eq("id", 1)
    .select("id");

  if (error) {
    console.error("Error al guardar configuración:", error);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }
  if (!data || data.length === 0) {
    return { error: "No se encontró la configuración del sitio en la base de datos." };
  }

  revalidatePath("/admin/configuracion");
  revalidatePath("/", "layout");
  updateTag("settings");
  return { saved: true };
}