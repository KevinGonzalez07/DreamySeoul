import ProductCard from "@/components/products/ProductCard";
import type { Product } from "@/types";

export default function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <p className="rounded-3xl bg-lila-claro p-8 text-center text-ciruela">
        No encontramos productos con esos criterios. Prueba con otra búsqueda o categoría.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}