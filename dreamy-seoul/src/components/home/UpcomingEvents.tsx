import EventCard from "@/components/events/EventCard";
import SectionHeading from "@/components/home/SectionHeading";
import type { DreamyEvent } from "@/types";

export default function UpcomingEvents({ events }: { events: DreamyEvent[] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
      <SectionHeading
        title="Próximos eventos"
        subtitle="Encuéntranos en persona"
        href="/eventos"
        linkLabel="Ver todos"
      />
      {events.length === 0 ? (
        <p className="rounded-3xl bg-lila-claro p-6 text-center text-ciruela">
          Pronto anunciaremos nuevos eventos. ¡Síguenos en Instagram para enterarte primero!
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      )}
    </section>
  );
}