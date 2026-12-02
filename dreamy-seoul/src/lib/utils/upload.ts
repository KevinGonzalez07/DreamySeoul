import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/utils/image";

export type Bucket = "products" | "events" | "categories";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_RAW_SIZE = 15 * 1024 * 1024;

/** Devuelve un mensaje de error, o null si el archivo es válido. */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) return "Usa imágenes JPG, PNG o WebP.";
  if (file.size > MAX_RAW_SIZE) return "Una imagen pesa demasiado (máximo 15 MB).";
  return null;
}

/** Comprime la imagen, la sube a Supabase Storage y devuelve su URL pública. */
export async function uploadImage(bucket: Bucket, file: File): Promise<string> {
  const blob = await compressImage(file);
  const path = `${crypto.randomUUID()}.webp`;
  const supabase = createClient();

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
  if (error) throw error;

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}