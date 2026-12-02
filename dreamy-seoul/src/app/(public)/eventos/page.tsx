import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import EventCard from "@/components/events/EventCard";
import PageHeader from "@/components/layout/PageHeader";
import { getPublishedEvents } from "@/lib/queries/events";
import { getTodayISO } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Próximos eventos",
  description: "Bazares, exposiciones y lugares donde encontrar a Dreamy Seoul en persona.",
};

async function EventsList() {
  // Se evalúa en cada visita, porque "próximo" o "finalizado" depende de la fecha de hoy
  await connection();
  const today = getTodayISO();
  const events = await getPublishedEvents();

  const upcoming = events.filter((e) => e.event_date >= today);
  const finished = events.filter((e) => e.event_date < today).reverse();

  return (
    <>
      <h2 className="mb-6 font-display text-2xl font-semibold text-ciruela">Próximos</h2>
      {upcoming.length === 0 ? (
        <p className="rounded-3xl bg-lila-claro p-6 text-center text-ciruela">
          Pronto anunciaremos nuevos eventos. ¡Síguenos en Instagram para enterarte primero!
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {upcoming.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      )}

      {finished.length > 0 && (
        <>
          <h2 className="mb-6 mt-12 font-display text-2xl font-semibold text-ciruela">
            Eventos anteriores
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {finished.map((e) => (
              <EventCard key={e.id} event={e} finished />
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function EventsPage() {
  return (
    <>
      <PageHeader
        title="Próximos eventos"
        subtitle="Encuentra a Dreamy Seoul en bazares y exposiciones."
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Suspense
          fallback={<div className="h-40 animate-pulse rounded-3xl bg-lila-claro" aria-hidden="true" />}
        >
          <EventsList />
        </Suspense>
      </section>
    </>
  );
}