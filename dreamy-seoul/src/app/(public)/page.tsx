import { Suspense } from "react";
import CategoriesSection from "@/components/home/CategoriesSection";
import ContactCta from "@/components/home/ContactCta";
import Hero from "@/components/home/Hero";
import ProductsSection from "@/components/home/ProductsSection";
import UpcomingEventsLoader from "@/components/home/UpcomingEventsLoader";
import { getCategories } from "@/lib/queries/categories";
import { getFeaturedProducts, getRecentProducts } from "@/lib/queries/products";

export default async function HomePage() {
  const [categories, featured, recent] = await Promise.all([
    getCategories(),
    getFeaturedProducts(4),
    getRecentProducts(4),
  ]);

  return (
    <>
      <Hero />
      <CategoriesSection categories={categories} />
      <ProductsSection
        title="Productos destacados"
        subtitle="Nuestros favoritos del momento"
        products={featured}
        href="/productos"
      />
      <ProductsSection
        title="Recién llegados"
        subtitle="Lo más nuevo en Dreamy Seoul"
        products={recent}
        href="/productos"
      />
      <Suspense
        fallback={<div className="mx-auto mt-16 h-40 max-w-6xl animate-pulse rounded-3xl bg-lila-claro" />}
      >
        <UpcomingEventsLoader />
      </Suspense>
      <ContactCta />
    </>
  );
}