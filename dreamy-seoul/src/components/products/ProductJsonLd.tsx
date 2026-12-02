import { siteUrl } from "@/lib/site-url";
import { getAvailability, getFinalPrice } from "@/lib/utils/pricing";
import type { Product } from "@/types";

const schemaAvailability = {
  available: "https://schema.org/InStock",
  made_to_order: "https://schema.org/PreOrder",
  sold_out: "https://schema.org/OutOfStock",
} as const;

export default function ProductJsonLd({ product }: { product: Product }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    image: product.images?.map((i) => i.url),
    category: product.category?.name,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/productos/${product.slug}`,
      priceCurrency: "MXN",
      price: getFinalPrice(product.price, product.discount_percentage),
      availability: schemaAvailability[getAvailability(product)],
    },
  };

  return (
    <script
      type="application/ld+json"
      // El reemplazo evita que un "<" en un texto cierre la etiqueta
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}