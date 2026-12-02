"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { deleteEventAction, type EventFormState } from "@/lib/actions/events";

export default function DeleteEventButton({ id, title }: { id: string; title: string }) {
  const [state, action, pending] = useActionState<EventFormState, FormData>(deleteEventAction, {});

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(`¿Eliminar el evento “${title}”? Esta acción no se puede deshacer.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold text-ciruela transition hover:bg-rosa-suave disabled:opacity-60"
      >
        <Trash2 className="h-4 w-4" /> {pending ? "Eliminando…" : "Eliminar"}
      </button>
      {state.error && (
        <p role="alert" className="mt-1 max-w-xs text-xs font-semibold text-tinta">
          {state.error}
        </p>
      )}
    </form>
  );
}