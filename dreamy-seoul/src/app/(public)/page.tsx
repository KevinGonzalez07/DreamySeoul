import CategoriesSection from "@/components/home/CategoriesSection";
import ContactCta from "@/components/home/ContactCta";
import Hero from "@/components/home/Hero";
import ProductsSection from "@/components/home/ProductsSection";
import UpcomingEvents from "@/components/home/UpcomingEvents";
// TEMPORAL: en la Etapa 5 estos datos vendrán de Supabase
import { categories, featuredProducts, recentProducts, upcomingEvents } from "@/lib/mock-data";

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoriesSection categories={categories} />
      <ProductsSection
        title="Productos destacados"
        subtitle="Nuestros favoritos del momento"
        products={featuredProducts}
        href="/productos"
      />
      <ProductsSection
        title="Recién llegados"
        subtitle="Lo más nuevo en Dreamy Seoul"
        products={recentProducts}
        href="/productos"
      />
      <UpcomingEvents events={upcomingEvents} />
      <ContactCta />
    </>
  );
}