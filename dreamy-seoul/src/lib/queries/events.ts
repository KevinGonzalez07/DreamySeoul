import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { DreamyEvent } from "@/types";

/** Eventos publicados, por fecha ascendente (en caché). El filtro de "próximos" se hace en la página. */
export async function getPublishedEvents(): Promise<DreamyEvent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("events");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("is_published", true)
    .order("event_date");

  if (error) throw new Error(`No se pudieron leer los eventos: ${error.message}`);
  return (data ?? []) as DreamyEvent[];
}