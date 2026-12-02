import type { Metadata } from "next";
import { Suspense } from "react";
import PageHeader from "@/components/layout/PageHeader";
import ProductGridSkeleton from "@/components/products/ProductGridSkeleton";
import ProductsBrowser from "@/components/products/ProductsBrowser";

export const metadata: Metadata = {
  title: "Productos",
  description: "Explora skincare, K-pop, snacks coreanos, joyería, libretas y más de Dreamy Seoul.",
};

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; categoria?: string | string[] }>;
}) {
  return (
    <>
      <PageHeader title="Productos" subtitle="Busca por nombre o explora por categoría." />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Suspense fallback={<ProductGridSkeleton />}>
          <ProductsBrowser searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}