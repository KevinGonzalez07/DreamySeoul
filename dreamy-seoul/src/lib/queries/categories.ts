import { categories } from "@/lib/mock-data";
import type { Category } from "@/types";

export async function getCategories(): Promise<Category[]> {
  return [...categories].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return categories.find((c) => c.slug === slug) ?? null;
}