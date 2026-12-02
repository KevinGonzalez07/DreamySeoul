"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Star, X } from "lucide-react";
import { uploadImage, validateImageFile } from "@/lib/utils/upload";

type Props = {
  name: string;
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
};

export default function MultiImageUploader({ name, value, onChange, max = 6 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList) {
    setError(null);
    const room = max - value.length;
    if (room <= 0) {
      setError(`Máximo ${max} fotos por producto.`);
      return;
    }

    const selected = Array.from(files).slice(0, room);
    if (files.length > room) setError(`Solo se agregaron ${room} fotos (máximo ${max}).`);

    setUploading(selected.length);
    const uploaded: string[] = [];

    for (const file of selected) {
      const problem = validateImageFile(file);
      if (problem) {
        setError(problem);
      } else {
        try {
          uploaded.push(await uploadImage("products", file));
        } catch (e) {
          console.error(e);
          setError("No se pudo subir una de las imágenes.");
        }
      }
      setUploading((n) => n - 1);
    }

    if (uploaded.length > 0) onChange([...value, ...uploaded]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function makeCover(index: number) {
    const next = [...value];
    const [picked] = next.splice(index, 1);
    next.unshift(picked);
    onChange(next);
  }

  const iconBtn =
    "flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-ciruela shadow-sm transition hover:bg-white disabled:opacity-40";

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(value.map((url) => ({ url })))} />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((url, i) => (
          <li
            key={url}
            className="relative aspect-square overflow-hidden rounded-2xl border border-lila-suave bg-lila-claro"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />

            {i === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-rosa px-2 py-0.5 text-xs font-bold text-tinta">
                Portada
              </span>
            )}

            <button
              type="button"
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              aria-label="Quitar foto"
              className={`${iconBtn} absolute right-2 top-2`}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="absolute inset-x-2 bottom-2 flex justify-between">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label="Mover a la izquierda"
                className={iconBtn}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              {i !== 0 && (
                <button
                  type="button"
                  onClick={() => makeCover(i)}
                  aria-label="Usar como portada"
                  className={iconBtn}
                >
                  <Star className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === value.length - 1}
                aria-label="Mover a la derecha"
                className={iconBtn}
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}

        {uploading > 0 &&
          Array.from({ length: uploading }).map((_, i) => (
            <li
              key={`loading-${i}`}
              className="flex aspect-square items-center justify-center rounded-2xl border border-dashed border-lila bg-lila-claro"
            >
              <Loader2 className="h-6 w-6 animate-spin text-ciruela" />
            </li>
          ))}

        {value.length + uploading < max && (
          <li>
            <label
              htmlFor={`file-${name}`}
              className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-lila bg-lila-claro text-sm font-bold text-ciruela transition hover:bg-lila-suave"
            >
              <ImagePlus className="h-7 w-7" />
              Agregar fotos
            </label>
          </li>
        )}
      </ul>

      <input
        ref={inputRef}
        id={`file-${name}`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) void handleFiles(e.target.files);
        }}
      />

      <p className="mt-2 text-xs text-tinta/60">
        Hasta {max} fotos. La primera es la portada que se ve en las tarjetas.
      </p>
      {error && (
        <p role="alert" className="mt-1 text-sm font-semibold text-ciruela">
          {error}
        </p>
      )}
    </div>
  );
}