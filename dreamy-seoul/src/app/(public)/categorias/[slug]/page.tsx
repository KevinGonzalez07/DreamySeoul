import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageHeader from "@/components/layout/PageHeader";
import ProductGrid from "@/components/products/ProductGrid";
import ProductGridSkeleton from "@/components/products/ProductGridSkeleton";
import { getCategories, getCategoryBySlug } from "@/lib/queries/categories";
import { getProducts } from "@/lib/queries/products";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Categoría no encontrada" };
  return {
    title: category.name,
    description: category.description ?? `Productos de ${category.name} en Dreamy Seoul.`,
  };
}

async function CategoryContent({ params }: { params: Params }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const products = await getProducts({ categorySlug: slug });

  return (
    <>
      <PageHeader title={category.name} subtitle={category.description ?? undefined} />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <ProductGrid products={products} />
      </section>
    </>
  );
}

export default function CategoryPage({ params }: { params: Params }) {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <ProductGridSkeleton />
        </section>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}