import type { Metadata } from "next";
import Link from "next/link";
import { CrescentMoon } from "@/components/brand/Decorations";
import { EyeOff, MapPin, Pencil, Plus } from "lucide-react";
import DeleteEventButton from "@/components/admin/DeleteEventButton";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  formatEventTime,
  getEventDateParts,
  getTodayISO,
} from "@/lib/utils/format";
import type { DreamyEvent } from "@/types";

export const metadata: Metadata = { title: "Eventos" };

function EventRow({ event, past }: { event: DreamyEvent; past?: boolean }) {
  const { day, month } = getEventDateParts(event.event_date);

  return (
    <li
      className={`flex flex-wrap items-center gap-4 rounded-3xl border border-lila-suave bg-white/70 p-4 ${
        past ? "opacity-75" : ""
      }`}
    >
      <div
        className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl text-ciruela ${
          past ? "bg-crema-oscuro" : "bg-lila-suave"
        }`}
      >
        <span className="font-display text-2xl font-semibold leading-none">{day}</span>
        <span className="text-xs font-bold uppercase">{month}</span>
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-lg font-semibold text-tinta">{event.title}</p>
          {!event.is_published && (
            <span className="inline-flex items-center gap-1 rounded-full bg-crema-oscuro px-2 py-0.5 text-xs font-bold text-ciruela">
              <EyeOff className="h-3 w-3" /> Oculto
            </span>
          )}
        </div>
        <p className="inline-flex flex-wrap items-center gap-x-3 text-xs text-tinta/60">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {event.location}
          </span>
          {event.event_time && <span>{formatEventTime(event.event_time)}</span>}
        </p>
      </div>

      <div className="flex items-start gap-1">
        <Link
          href={`/admin/eventos/${event.id}`}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold text-ciruela transition hover:bg-lila-suave"
        >
          <Pencil className="h-4 w-4" /> Editar
        </Link>
        <DeleteEventButton id={event.id} title={event.title} />
      </div>
    </li>
  );
}

export default async function AdminEventsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("events").select("*").order("event_date");

  if (error) {
    return <p className="rounded-2xl bg-rosa-suave p-4 text-tinta">{error.message}</p>;
  }

  const today = getTodayISO();
  const events = (data ?? []) as DreamyEvent[];
  const upcoming = events.filter((e) => e.event_date >= today);
  const past = events.filter((e) => e.event_date < today).reverse();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-ciruela">Eventos</h1>
        <Link
          href="/admin/eventos/nuevo"
          className="inline-flex items-center gap-2 rounded-full bg-rosa px-5 py-2.5 font-bold text-tinta transition hover:brightness-95"
        >
          <Plus className="h-4 w-4" /> Nuevo evento
        </Link>
      </div>

      <h2 className="mb-3 mt-6 font-display text-xl font-semibold text-ciruela">Próximos</h2>
      {upcoming.length === 0 ? (
        <p className="flex items-center gap-3 rounded-3xl bg-lila-claro p-6 text-ciruela">
          <CrescentMoon className="h-6 w-6 shrink-0 text-rosa" />
          No hay eventos próximos. ¡Publica el siguiente!
        </p>
      ) : (
        <ul className="space-y-3">
          {upcoming.map((e) => (
            <EventRow key={e.id} event={e} />
          ))}
        </ul>
      )}

      {past.length > 0 && (
        <>
          <h2 className="mb-3 mt-8 font-display text-xl font-semibold text-ciruela">Anteriores</h2>
          <ul className="space-y-3">
            {past.map((e) => (
              <EventRow key={e.id} event={e} past />
            ))}
          </ul>
        </>
      )}
    </>
  );
}