"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import ImageUploader from "@/components/admin/ImageUploader";
import {
  createEventAction,
  updateEventAction,
  type EventFormState,
} from "@/lib/actions/events";
import type { DreamyEvent } from "@/types";

const inputClass =
  "w-full rounded-2xl border border-lila bg-white px-4 py-3 text-tinta outline-none focus:border-ciruela focus:ring-2 focus:ring-lila-suave";
const labelClass = "mb-1 block text-sm font-bold text-ciruela";

export default function EventForm({ event }: { event?: DreamyEvent }) {
  const isEdit = Boolean(event);
  const [state, action, pending] = useActionState<EventFormState, FormData>(
    isEdit ? updateEventAction : createEventAction,
    {},
  );

  // Campos controlados: no se borran si el servidor devuelve un error
  const [title, setTitle] = useState(event?.title ?? "");
  const [description, setDescription] = useState(event?.description ?? "");
  const [date, setDate] = useState(event?.event_date ?? "");
  const [time, setTime] = useState(event?.event_time?.slice(0, 5) ?? "");
  const [location, setLocation] = useState(event?.location ?? "");
  const [imageUrl, setImageUrl] = useState<string | null>(event?.image_url ?? null);
  const [published, setPublished] = useState(event?.is_published ?? true);

  return (
    <form action={action} className="max-w-xl space-y-5 rounded-3xl border border-lila-suave bg-white/70 p-6">
      {event && <input type="hidden" name="id" value={event.id} />}

      <div>
        <label htmlFor="title" className={labelClass}>Título</label>
        <input
          id="title"
          name="title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Bazar en el Parque Olímpico"
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="event_date" className={labelClass}>Fecha</label>
          <input
            id="event_date"
            name="event_date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="event_time" className={labelClass}>Hora (opcional)</label>
          <input
            id="event_time"
            name="event_time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="location" className={labelClass}>Ubicación</label>
        <input
          id="location"
          name="location"
          required
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Descripción (opcional)</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="¡Nos vemos este martes! Estaremos con nuestros productos favoritos de Corea."
          className={inputClass}
        />
      </div>

      <ImageUploader
        bucket="events"
        name="image_url"
        value={imageUrl}
        onChange={setImageUrl}
        label="Imagen promocional (opcional)"
      />

      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="is_published"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="mt-1 h-5 w-5 accent-ciruela"
        />
        <span>
          <span className="block font-bold text-ciruela">Publicado</span>
          <span className="text-sm text-tinta/70">Si lo desmarcas, el evento se oculta de la tienda.</span>
        </span>
      </label>

      {state.error && (
        <p role="alert" className="rounded-2xl bg-rosa-suave px-4 py-3 text-sm font-semibold text-tinta">
          {state.error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-rosa px-6 py-3 font-bold text-tinta transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear evento"}
        </button>
        <Link
          href="/admin/eventos"
          className="rounded-full bg-lila-suave px-6 py-3 font-bold text-ciruela transition hover:brightness-95"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}