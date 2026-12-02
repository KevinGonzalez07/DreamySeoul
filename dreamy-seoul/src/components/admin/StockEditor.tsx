"use client";

import { useActionState, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { updateStockAction, type StockState } from "@/lib/actions/inventory";

export default function StockEditor({ id, stock }: { id: string; stock: number }) {
  const [state, action, pending] = useActionState<StockState, FormData>(updateStockAction, {});
  const [value, setValue] = useState(String(stock));
  const changed = value !== String(stock);

  const step = (delta: number) =>
    setValue(String(Math.max(0, (Number(value) || 0) + delta)));

  const btn =
    "flex h-9 w-9 items-center justify-center rounded-full bg-lila-suave text-ciruela transition hover:brightness-95";

  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <button type="button" onClick={() => step(-1)} aria-label="Restar una unidad" className={btn}>
        <Minus className="h-4 w-4" />
      </button>
      <input
        name="stock"
        type="number"
        min={0}
        step={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="Unidades en stock"
        className="w-20 rounded-2xl border border-lila bg-white px-3 py-2 text-center text-tinta outline-none focus:border-ciruela focus:ring-2 focus:ring-lila-suave"
      />
      <button type="button" onClick={() => step(1)} aria-label="Sumar una unidad" className={btn}>
        <Plus className="h-4 w-4" />
      </button>

      <button
        type="submit"
        disabled={!changed || pending}
        className="rounded-full bg-rosa px-4 py-2 text-sm font-bold text-tinta transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {pending ? "Guardando…" : "Guardar"}
      </button>

      {!changed && state.saved && <span className="text-sm font-bold text-ciruela">Guardado ✓</span>}
      {state.error && (
        <span role="alert" className="w-full text-xs font-semibold text-tinta">
          {state.error}
        </span>
      )}
    </form>
  );
}