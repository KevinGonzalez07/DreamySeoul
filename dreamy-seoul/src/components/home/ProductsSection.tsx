import ProductCard from "@/components/products/ProductCard";
import SectionHeading from "@/components/home/SectionHeading";
import type { Product } from "@/types";

type Props = {
  title: string;
  subtitle?: string;
  products: Product[];
  href?: string;
};

export default function ProductsSection({ title, subtitle, products, href }: Props) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
      <SectionHeading title={title} subtitle={subtitle} href={href} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}