"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isOwnStorageUrl, storagePathFromUrl } from "@/lib/utils/storage";

export type EventFormState = { error?: string };

const BUCKET = "events";

const schema = z.object({
  title: z.string().trim().min(2, "El título debe tener al menos 2 letras.").max(120, "El título es demasiado largo."),
  description: z.string().trim().max(1000, "La descripción es demasiado larga (máximo 1000 caracteres)."),
  location: z.string().trim().min(2, "Escribe el lugar del evento.").max(160, "El lugar es demasiado largo."),
  event_date: z.string().trim(),
  event_time: z.string().trim(),
  image_url: z.string().trim(),
});

type EventData = {
  title: string;
  description: string | null;
  location: string;
  event_date: string;
  event_time: string | null;
  image_url: string | null;
  is_published: boolean;
};

/** Valida que sea una fecha real (rechaza, por ejemplo, 2026-02-31). */
function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseEvent(
  formData: FormData,
): { ok: true; data: EventData } | { ok: false; error: string } {
  const get = (key: string) => (formData.get(key) ?? "").toString();

  const parsed = schema.safeParse({
    title: get("title"),
    description: get("description"),
    location: get("location"),
    event_date: get("event_date"),
    event_time: get("event_time"),
    image_url: get("image_url"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos no válidos." };
  }
  const v = parsed.data;

  if (!isValidDate(v.event_date)) return { ok: false, error: "Elige una fecha válida." };
  if (v.event_time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.event_time)) {
    return { ok: false, error: "La hora no es válida." };
  }
  if (v.image_url && !isOwnStorageUrl(v.image_url, BUCKET)) {
    return { ok: false, error: "La imagen no es válida. Vuelve a subirla." };
  }

  return {
    ok: true,
    data: {
      title: v.title,
      description: v.description || null,
      location: v.location,
      event_date: v.event_date,
      event_time: v.event_time || null,
      image_url: v.image_url || null,
      is_published: formData.get("is_published") === "on",
    },
  };
}

async function removeStoredImage(url: string | null) {
  const path = storagePathFromUrl(url, BUCKET);
  if (!path) return;
  const supabase = await createClient();
  await supabase.storage.from(BUCKET).remove([path]);
}

export async function createEventAction(
  _prev: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  await requireAdmin();
  const result = parseEvent(formData);
  if (!result.ok) return { error: result.error };

  const supabase = await createClient();
  const { error } = await supabase.from("events").insert(result.data);
  if (error) {
    console.error("Error al crear evento:", error);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }

  revalidatePath("/admin/eventos");
  updateTag("events");
  redirect("/admin/eventos");
}

export async function updateEventAction(
  _prev: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Evento no válido." };

  const result = parseEvent(formData);
  if (!result.ok) return { error: result.error };

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("events")
    .select("image_url")
    .eq("id", id.data)
    .maybeSingle();

  const { error } = await supabase.from("events").update(result.data).eq("id", id.data);
  if (error) {
    console.error("Error al actualizar evento:", error);
    return { error: "No se pudo guardar. Intenta de nuevo." };
  }

  if (current?.image_url && current.image_url !== result.data.image_url) {
    await removeStoredImage(current.image_url);
  }

  revalidatePath("/admin/eventos");
  updateTag("events");
  redirect("/admin/eventos");
}

export async function deleteEventAction(
  _prev: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Evento no válido." };

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("events")
    .select("image_url")
    .eq("id", id.data)
    .maybeSingle();

  const { error } = await supabase.from("events").delete().eq("id", id.data);
  if (error) {
    console.error("Error al borrar evento:", error);
    return { error: "No se pudo eliminar. Intenta de nuevo." };
  }

  await removeStoredImage(current?.image_url ?? null);
  revalidatePath("/admin/eventos");
  updateTag("events");
  return {};
}