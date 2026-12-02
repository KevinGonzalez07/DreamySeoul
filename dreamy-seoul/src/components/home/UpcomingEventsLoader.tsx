import { connection } from "next/server";
import UpcomingEvents from "@/components/home/UpcomingEvents";
import { getPublishedEvents } from "@/lib/queries/events";
import { getTodayISO } from "@/lib/utils/format";

export default async function UpcomingEventsLoader() {
  // "Próximo" depende de la fecha de hoy, así que esto se evalúa en cada visita
  await connection();
  const today = getTodayISO();
  const events = (await getPublishedEvents()).filter((e) => e.event_date >= today).slice(0, 4);

  return <UpcomingEvents events={events} />;
}