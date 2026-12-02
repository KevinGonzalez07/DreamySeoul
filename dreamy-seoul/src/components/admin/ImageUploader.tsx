"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/utils/image";

type Props = {
  bucket: "products" | "events" | "categories";
  name: string;
  value: string | null;
  onChange: (url: string | null) => void;
  label?: string;
};

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export default function ImageUploader({ bucket, name, value, onChange, label = "Imagen" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    if (!ALLOWED.includes(file.type)) {
      setError("Usa una imagen JPG, PNG o WebP.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("La imagen pesa demasiado (máximo 15 MB).");
      return;
    }

    setUploading(true);
    try {
      const blob = await compressImage(file);
      const path = `${crypto.randomUUID()}.webp`;
      const supabase = createClient();

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      onChange(data.publicUrl);
    } catch (e) {
      console.error(e);
      setError("No se pudo subir la imagen. Intenta de nuevo.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1 text-sm font-bold text-ciruela">{label}</p>
      <input type="hidden" name={name} value={value ?? ""} />

      <div className="flex items-center gap-4">
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-lila bg-lila-claro">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Vista previa" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-8 w-8 text-lila" />
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70">
              <Loader2 className="h-6 w-6 animate-spin text-ciruela" />
            </div>
          )}
        </div>

        <div className="flex flex-col items-start gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            id={`file-${name}`}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />
          <label
            htmlFor={`file-${name}`}
            className="cursor-pointer rounded-full bg-lila-suave px-4 py-2 text-sm font-bold text-ciruela transition hover:brightness-95"
          >
            {value ? "Cambiar imagen" : "Subir imagen"}
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex items-center gap-1 text-sm font-bold text-ciruela/70 hover:underline"
            >
              <X className="h-4 w-4" /> Quitar
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-ciruela">
          {error}
        </p>
      )}
    </div>
  );
}