function supabaseBase(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
}

/** ¿La URL apunta a un archivo público de NUESTRO bucket? */
export function isOwnStorageUrl(url: string, bucket: string): boolean {
  const base = supabaseBase();
  return !!base && url.startsWith(`${base}/storage/v1/object/public/${bucket}/`);
}

/** Obtiene la ruta del archivo dentro del bucket a partir de su URL pública. */
export function storagePathFromUrl(url: string | null, bucket: string): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marker.length));
}