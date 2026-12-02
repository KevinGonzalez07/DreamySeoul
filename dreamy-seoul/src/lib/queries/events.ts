import { allEvents } from "@/lib/mock-data";
import type { DreamyEvent } from "@/types";

/** Eventos publicados, ordenados por fecha ascendente. */
export async function getPublishedEvents(): Promise<DreamyEvent[]> {
  return allEvents
    .filter((e) => e.is_published)
    .sort((a, b) => a.event_date.localeCompare(b.event_date));
}