import { products } from "@/lib/mock-data";
import type { Product } from "@/types";

type Filters = { q?: string; categorySlug?: string };

/** Quita acentos y mayúsculas para que "cremá" encuentre "Crema". */
const normalize = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export async function getProducts({ q, categorySlug }: Filters = {}): Promise<Product[]> {
  const term = q ? normalize(q.trim()) : "";
  return products.filter(
    (p) =>
      p.is_active &&
      (!categorySlug || p.category?.slug === categorySlug) &&
      (!term || normalize(p.name).includes(term)),
  );
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return products.find((p) => p.slug === slug && p.is_active) ?? null;
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  return products
    .filter((p) => p.is_active && p.id !== product.id && p.category_id === product.category_id)
    .slice(0, limit);
}