import type { MetadataRoute } from "next";
import { getCategories } from "@/lib/queries/categories";
import { getAllProducts } from "@/lib/queries/products";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getCategories(), getAllProducts()]);

  const pages = ["", "/productos", "/eventos", "/contacto"].map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  return [
    ...pages,
    ...categories.map((c) => ({
      url: `${siteUrl}/categorias/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...products.map((p) => ({
      url: `${siteUrl}/productos/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}