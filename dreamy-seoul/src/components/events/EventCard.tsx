import Image from "next/image";
import { Clock, MapPin } from "lucide-react";
import { CrescentMoon } from "@/components/brand/Decorations";
import { formatEventDate, formatEventTime, getEventDateParts } from "@/lib/utils/format";
import type { DreamyEvent } from "@/types";

type Props = { event: DreamyEvent; finished?: boolean };

export default function EventCard({ event, finished = false }: Props) {
  const { day, month } = getEventDateParts(event.event_date);

  return (
    <article
      className={`flex overflow-hidden rounded-3xl border border-lila-suave bg-white/70 shadow-sm ${
        finished ? "opacity-75" : ""
      }`}
    >
      <div
        className={`flex w-24 shrink-0 flex-col items-center justify-center px-2 py-4 text-ciruela ${
          finished ? "bg-crema-oscuro" : "bg-lila-suave"
        }`}
      >
        <span className="font-display text-4xl font-semibold leading-none">{day}</span>
        <span className="mt-1 text-sm font-bold uppercase">{month}</span>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-lg font-semibold text-tinta">{event.title}</h3>
          {finished && (
            <span className="rounded-full bg-crema-oscuro px-2 py-0.5 text-xs font-bold text-ciruela">
              Finalizado
            </span>
          )}
        </div>
        <p className="text-xs font-semibold capitalize text-ciruela/70">
          {formatEventDate(event.event_date)}
        </p>
        {event.description && (
          <p className="line-clamp-2 text-sm text-tinta/75">{event.description}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ciruela">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" /> {event.location}
          </span>
          {event.event_time && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4" /> {formatEventTime(event.event_time)}
            </span>
          )}
        </div>
      </div>

      <div className="relative hidden w-32 shrink-0 sm:block">
        {event.image_url ? (
          <Image src={event.image_url} alt="" fill sizes="128px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center bg-linear-to-br from-rosa-suave to-cielo-suave">
            <CrescentMoon className="h-8 w-8 text-white/90" />
          </div>
        )}
      </div>
    </article>
  );
}