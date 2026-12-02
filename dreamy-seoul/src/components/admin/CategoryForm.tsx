"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import ImageUploader from "@/components/admin/ImageUploader";
import {
  createCategoryAction,
  updateCategoryAction,
  type CategoryFormState,
} from "@/lib/actions/categories";
import type { Category } from "@/types";

const inputClass =
  "w-full rounded-2xl border border-lila bg-white px-4 py-3 text-tinta outline-none focus:border-ciruela focus:ring-2 focus:ring-lila-suave";
const labelClass = "mb-1 block text-sm font-bold text-ciruela";

export default function CategoryForm({ category }: { category?: Category }) {
  const isEdit = Boolean(category);
  const [state, action, pending] = useActionState<CategoryFormState, FormData>(
    isEdit ? updateCategoryAction : createCategoryAction,
    {},
  );
  const [imageUrl, setImageUrl] = useState<string | null>(category?.image_url ?? null);

  return (
    <form action={action} className="max-w-xl space-y-5 rounded-3xl border border-lila-suave bg-white/70 p-6">
      {category && <input type="hidden" name="id" value={category.id} />}

      <div>
        <label htmlFor="name" className={labelClass}>Nombre</label>
        <input id="name" name="name" required defaultValue={category?.name} className={inputClass} />
      </div>

      <div>
        <label htmlFor="slug" className={labelClass}>Enlace (slug)</label>
        <input
          id="slug"
          name="slug"
          defaultValue={category?.slug}
          placeholder="Se genera solo a partir del nombre"
          className={inputClass}
        />
        <p className="mt-1 text-xs text-tinta/60">
          Es la parte de la dirección web, por ejemplo /categorias/skincare. Si lo dejas vacío se crea automáticamente.
        </p>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Descripción (opcional)</label>
        <textarea
          id="description"
          name="description"
          rows={2}
          defaultValue={category?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="sort_order" className={labelClass}>Orden</label>
        <input
          id="sort_order"
          name="sort_order"
          type="number"
          min={0}
          defaultValue={category?.sort_order ?? 0}
          className={`${inputClass} max-w-28`}
        />
        <p className="mt-1 text-xs text-tinta/60">Las categorías con número menor aparecen primero.</p>
      </div>

      <ImageUploader
        bucket="categories"
        name="image_url"
        value={imageUrl}
        onChange={setImageUrl}
        label="Imagen o icono (opcional)"
      />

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
          {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear categoría"}
        </button>
        <Link
          href="/admin/categorias"
          className="rounded-full bg-lila-suave px-6 py-3 font-bold text-ciruela transition hover:brightness-95"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}