"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils/slugify";
import { isOwnStorageUrl, storagePathFromUrl } from "@/lib/utils/storage";

export type ProductFormState = { error?: string };

const BUCKET = "products";
const MAX_IMAGES = 6;

type Supabase = Awaited<ReturnType<typeof createClient>>;

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 letras.")
    .max(120, "El nombre es demasiado largo."),
  slug: z.string().trim().max(140, "El enlace es demasiado largo."),
  description: z
    .string()
    .trim()
    .max(2000, "La descripción es demasiado larga (máximo 2000 caracteres)."),
  category_id: z.uuid("Elige una categoría."),
  availability_type: z.enum(["in_stock", "made_to_order"], { error: "Elige el tipo de venta." }),
  discount_percentage: z.coerce
    .number()
    .int("El descuento debe ser un número entero.")
    .min(0, "El descuento no puede ser negativo.")
    .max(99, "El descuento máximo es 99%."),
});

type ProductData = {
  name: string;
  slug: string;
  description: string | null;
  price: number;
  category_id: string;
  availability_type: "in_stock" | "made_to_order";
  stock_quantity: number | null;
  discount_percentage: number;
  is_featured: boolean;
  is_active: boolean;
};

type ParseResult =
  | { ok: true; data: ProductData; images: string[] }
  | { ok: false; error: string };

function parseImages(raw: string): string[] | null {
  if (!raw) return [];
  try {
    const list = z.array(z.object({ url: z.string() })).parse(JSON.parse(raw));
    const urls = [...new Set(list.map((i) => i.url))];
    if (urls.length > MAX_IMAGES) return null;
    if (urls.some((u) => !isOwnStorageUrl(u, BUCKET))) return null;
    return urls;
  } catch {
    return null;
  }
}

function parseProduct(formData: FormData): ParseResult {
  const get = (key: string) => (formData.get(key) ?? "").toString();

  const parsed = schema.safeParse({
    name: get("name"),
    slug: get("slug"),
    description: get("description"),
    category_id: get("category_id"),
    availability_type: get("availability_type"),
    discount_percentage: get("discount_percentage") || "0",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos no válidos." };
  }
  const v = parsed.data;

  const priceRaw = get("price").replace(",", ".").trim();
  const price = Number(priceRaw);
  if (priceRaw === "" || !Number.isFinite(price) || price < 0 || price > 999999) {
    return { ok: false, error: "Escribe un precio válido (0 o más)." };
  }

  // En stock exige cantidad; bajo pedido no guarda existencias
  let stock: number | null = null;
  if (v.availability_type === "in_stock") {
    const stockRaw = get("stock_quantity").trim();
    const n = Number(stockRaw);
    if (stockRaw === "" || !Number.isInteger(n) || n < 0 || n > 100000) {
      return { ok: false, error: "Indica cuántas unidades hay en stock (un número entero, 0 o más)." };
    }
    stock = n;
  }

  const slug = slugify(v.slug || v.name);
  if (!slug) return { ok: false, error: "No se pudo generar el enlace (slug) del producto." };

  const images = parseImages(get("images"));
  if (images === null) {
    return { ok: false, error: `Las fotos no son válidas (máximo ${MAX_IMAGES}). Vuelve a subirlas.` };
  }

  return {
    ok: true,
    images,
    data: {
      name: v.name,
      slug,
      description: v.description || null,
      price: Math.round(price * 100) / 100,
      category_id: v.category_id,
      availability_type: v.availability_type,
      stock_quantity: stock,
      discount_percentage: v.discount_percentage,
      is_featured: formData.get("is_featured") === "on",
      is_active: formData.get("is_active") === "on",
    },
  };
}

function friendlyError(error: { code?: string; message: string }): string {
  if (error.code === "23505") {
    return "Ya existe un producto con ese nombre o enlace (slug). Cambia el nombre o el enlace.";
  }
  if (error.code === "23503") return "La categoría elegida ya no existe.";
  if (error.code === "23514") return "Revisa los datos: precio, descuento o existencias no son válidos.";
  console.error("Error de productos:", error);
  return "No se pudo guardar. Intenta de nuevo.";
}

/**
 * Deja las fotos del producto exactamente como en `urls` (en ese orden):
 * borra las quitadas, agrega las nuevas y actualiza el orden.
 */
async function syncImages(supabase: Supabase, productId: string, urls: string[]): Promise<boolean> {
  const { data: existing, error: readError } = await supabase
    .from("product_images")
    .select("id, url, sort_order")
    .eq("product_id", productId);
  if (readError) {
    console.error("Error al leer fotos:", readError);
    return false;
  }

  const keep = new Set(urls);
  const byUrl = new Map((existing ?? []).map((i) => [i.url as string, i]));
  const toDelete = (existing ?? []).filter((i) => !keep.has(i.url));

  if (toDelete.length > 0) {
    const { error } = await supabase
      .from("product_images")
      .delete()
      .in("id", toDelete.map((i) => i.id));
    if (error) {
      console.error("Error al borrar fotos:", error);
      return false;
    }
  }

  const toInsert = urls
    .map((url, index) => ({ url, index }))
    .filter(({ url }) => !byUrl.has(url))
    .map(({ url, index }) => ({
      product_id: productId,
      url,
      storage_path: storagePathFromUrl(url, BUCKET),
      sort_order: index,
    }));

  if (toInsert.length > 0) {
    const { error } = await supabase.from("product_images").insert(toInsert);
    if (error) {
      console.error("Error al guardar fotos:", error);
      return false;
    }
  }

  // Reordena las que se conservaron (solo si cambió su posición)
  const reorders = urls
    .map((url, index) => ({ row: byUrl.get(url), index }))
    .filter(({ row, index }) => row && row.sort_order !== index);

  const results = await Promise.all(
    reorders.map(({ row, index }) =>
      supabase.from("product_images").update({ sort_order: index }).eq("id", row!.id),
    ),
  );
  if (results.some((r) => r.error)) return false;

  // Por último, borra de Storage los archivos de las fotos quitadas
  const paths = toDelete
    .map((i) => storagePathFromUrl(i.url, BUCKET))
    .filter((p): p is string => Boolean(p));
  if (paths.length > 0) await supabase.storage.from(BUCKET).remove(paths);

  return true;
}

export async function createProductAction(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const result = parseProduct(formData);
  if (!result.ok) return { error: result.error };

  const supabase = await createClient();
  const { data: inserted, error } = await supabase
    .from("products")
    .insert(result.data)
    .select("id")
    .single();
  if (error || !inserted) return { error: friendlyError(error ?? { message: "sin datos" }) };

  const imagesOk = await syncImages(supabase, inserted.id, result.images);
  if (!imagesOk) {
    return {
      error:
        "El producto se guardó, pero hubo un problema con las fotos. Ábrelo desde la lista de productos para revisarlas.",
    };
  }

  revalidatePath("/admin/productos");
  updateTag("products");
  redirect("/admin/productos");
}

export async function updateProductAction(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Producto no válido." };

  const result = parseProduct(formData);
  if (!result.ok) return { error: result.error };

  const supabase = await createClient();
  const { error } = await supabase.from("products").update(result.data).eq("id", id.data);
  if (error) return { error: friendlyError(error) };

  const imagesOk = await syncImages(supabase, id.data, result.images);
  if (!imagesOk) {
    return { error: "Los datos se guardaron, pero hubo un problema con las fotos. Revisa e intenta de nuevo." };
  }

  revalidatePath("/admin/productos");
  updateTag("products");
  redirect("/admin/productos");
}

export async function deleteProductAction(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Producto no válido." };

  const supabase = await createClient();

  const { data: images } = await supabase
    .from("product_images")
    .select("url")
    .eq("product_id", id.data);

  // Las filas de product_images se borran solas (ON DELETE CASCADE)
  const { error } = await supabase.from("products").delete().eq("id", id.data);
  if (error) {
    console.error("Error al borrar producto:", error);
    return { error: "No se pudo eliminar. Intenta de nuevo." };
  }

  const paths = (images ?? [])
    .map((i) => storagePathFromUrl(i.url, BUCKET))
    .filter((p): p is string => Boolean(p));
  if (paths.length > 0) await supabase.storage.from(BUCKET).remove(paths);

  revalidatePath("/admin/productos");
  updateTag("products");
  return {};
}