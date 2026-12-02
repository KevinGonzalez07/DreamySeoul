import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category, Product, ProductImage } from "@/types";

const SELECT = "*, category:categories(*), images:product_images(id, url, sort_order)";

type Row = Omit<Product, "category" | "images"> & {
  category: Category | Category[] | null;
  images: ProductImage[] | null;
};

function normalize(row: Row): Product {
  return {
    ...row,
    price: Number(row.price),
    category: Array.isArray(row.category) ? (row.category[0] ?? null) : row.category,
    images: [...(row.images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  };
}

/** Todos los productos publicados, del más nuevo al más antiguo (en caché). */
export async function getAllProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`No se pudieron leer los productos: ${error.message}`);
  return ((data ?? []) as unknown as Row[]).map(normalize);
}

/** Quita acentos y mayúsculas para que "cremá" encuentre "Crema". */
const normalizeText = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type Filters = { q?: string; categorySlug?: string };

export async function getProducts({ q, categorySlug }: Filters = {}): Promise<Product[]> {
  const term = q ? normalizeText(q.trim()) : "";
  const all = await getAllProducts();
  return all.filter(
    (p) =>
      (!categorySlug || p.category?.slug === categorySlug) &&
      (!term || normalizeText(p.name).includes(term)),
  );
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const all = await getAllProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const all = await getAllProducts();
  return all
    .filter((p) => p.id !== product.id && p.category_id === product.category_id)
    .slice(0, limit);
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.is_featured).slice(0, limit);
}

export async function getRecentProducts(limit = 4): Promise<Product[]> {
  const all = await getAllProducts();
  return all.slice(0, limit);
}