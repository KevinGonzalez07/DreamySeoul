"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils/slugify";
import { isOwnStorageUrl, storagePathFromUrl } from "@/lib/utils/storage";

export type CategoryFormState = { error?: string };

const BUCKET = "categories";

const schema = z.object({
  name: z.string().trim().min(2, "El nombre debe tener al menos 2 letras.").max(60, "El nombre es demasiado largo."),
  slug: z.string().trim().max(80),
  description: z.string().trim().max(200, "La descripción es demasiado larga (máximo 200 caracteres)."),
  sort_order: z.coerce.number().int("El orden debe ser un número entero.").min(0).max(999),
  image_url: z.string().trim(),
});

type CategoryData = {
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  image_url: string | null;
};

function parseCategory(
  formData: FormData,
): { ok: true; data: CategoryData } | { ok: false; error: string } {
  const get = (key: string) => (formData.get(key) ?? "").toString();

  const parsed = schema.safeParse({
    name: get("name"),
    slug: get("slug"),
    description: get("description"),
    sort_order: get("sort_order") || "0",
    image_url: get("image_url"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos no válidos." };
  }

  const { name, slug, description, sort_order, image_url } = parsed.data;
  const finalSlug = slugify(slug || name);
  if (!finalSlug) return { ok: false, error: "No se pudo generar el enlace (slug) de la categoría." };
  if (image_url && !isOwnStorageUrl(image_url, BUCKET)) {
    return { ok: false, error: "La imagen no es válida. Vuelve a subirla." };
  }

  return {
    ok: true,
    data: {
      name,
      slug: finalSlug,
      description: description || null,
      sort_order,
      image_url: image_url || null,
    },
  };
}

function friendlyError(error: { code?: string; message: string }): string {
  if (error.code === "23505") return "Ya existe una categoría con ese nombre o ese enlace (slug).";
  console.error("Error de categorías:", error);
  return "No se pudo guardar. Intenta de nuevo.";
}

async function removeStoredImage(url: string | null) {
  const path = storagePathFromUrl(url, BUCKET);
  if (!path) return;
  const supabase = await createClient();
  await supabase.storage.from(BUCKET).remove([path]);
}

export async function createCategoryAction(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();
  const result = parseCategory(formData);
  if (!result.ok) return { error: result.error };

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert(result.data);
  if (error) return { error: friendlyError(error) };

  revalidatePath("/admin/categorias");
  updateTag("categories");
  updateTag("products");
  redirect("/admin/categorias");
}

export async function updateCategoryAction(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Categoría no válida." };

  const result = parseCategory(formData);
  if (!result.ok) return { error: result.error };

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("categories")
    .select("image_url")
    .eq("id", id.data)
    .maybeSingle();

  const { error } = await supabase.from("categories").update(result.data).eq("id", id.data);
  if (error) return { error: friendlyError(error) };

  // Si se cambió o quitó la imagen, borra el archivo anterior
  if (current?.image_url && current.image_url !== result.data.image_url) {
    await removeStoredImage(current.image_url);
  }

  revalidatePath("/admin/categorias");
  updateTag("categories");
  updateTag("products");
  redirect("/admin/categorias");
}

export async function deleteCategoryAction(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Categoría no válida." };

  const supabase = await createClient();

  // No se puede borrar una categoría con productos
  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id.data);

  if (count && count > 0) {
    return {
      error: `Tiene ${count} ${count === 1 ? "producto" : "productos"}. Reasígnalos a otra categoría o elimínalos primero.`,
    };
  }

  const { data: current } = await supabase
    .from("categories")
    .select("image_url")
    .eq("id", id.data)
    .maybeSingle();

  const { error } = await supabase.from("categories").delete().eq("id", id.data);
  if (error) {
    // 23503: la base de datos también protege contra borrados con productos
    if (error.code === "23503") {
      return { error: "Todavía hay productos en esta categoría." };
    }
    console.error("Error al borrar categoría:", error);
    return { error: "No se pudo eliminar. Intenta de nuevo." };
  }

  await removeStoredImage(current?.image_url ?? null);
  revalidatePath("/admin/categorias");
  updateTag("categories");
  updateTag("products");
  return {};
}