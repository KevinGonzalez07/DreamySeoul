import type { Metadata } from "next";
import ProductJsonLd from "@/components/products/ProductJsonLd";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { InstagramIcon } from "@/components/brand/SocialIcons";
import AvailabilityBadge from "@/components/products/AvailabilityBadge";
import OrderWhatsAppButton from "@/components/products/OrderWhatsAppButton";
import PriceTag from "@/components/products/PriceTag";
import ProductGallery from "@/components/products/ProductGallery";
import ProductGrid from "@/components/products/ProductGrid";
import { getProductBySlug, getProducts, getRelatedProducts } from "@/lib/queries/products";
import { getSiteSettings } from "@/lib/queries/settings";
import { instagramProfileUrl } from "@/lib/utils/links";
import { getAvailability } from "@/lib/utils/pricing";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const products = await getProducts();
  // Next exige al menos un valor; si aún no hay productos se usa uno de relleno
  return products.length > 0 ? products.map((p) => ({ slug: p.slug })) : [{ slug: "producto" }];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Producto no encontrado" };

  const description = product.description ?? `${product.name} en Dreamy Seoul.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/productos/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      images: [product.images?.[0]?.url ?? "/brand/logo-512.png"],
    },
  };
}

async function ProductDetail({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, settings] = await Promise.all([getRelatedProducts(product), getSiteSettings()]);
  const availability = getAvailability(product);
  const soldOut = availability === "sold_out";
  const stock = product.stock_quantity ?? 0;
  const lowStock = availability === "available" && stock > 0 && stock <= 5;

  return (
    <>
      <ProductJsonLd product={product} />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link
          href="/productos"
          className="mb-6 inline-flex items-center gap-1 text-sm font-bold text-ciruela hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Volver a productos
        </Link>

        <div className="grid gap-8 md:grid-cols-2">
          <ProductGallery images={product.images ?? []} name={product.name} />

          <div className="flex flex-col gap-4">
            {product.category && (
              <Link
                href={`/categorias/${product.category.slug}`}
                className="text-xs font-bold uppercase tracking-wide text-ciruela/70 hover:underline"
              >
                {product.category.name}
              </Link>
            )}
            <h1 className="font-display text-3xl font-semibold text-tinta sm:text-4xl">
              {product.name}
            </h1>

            <div className="flex items-center gap-3">
              <AvailabilityBadge availability={availability} />
              {lowStock && (
                <span className="text-sm font-bold text-ciruela">¡Últimas {stock} piezas!</span>
              )}
            </div>

            <div className="text-lg">
              <PriceTag price={product.price} discount={product.discount_percentage} />
            </div>

            {product.description && <p className="text-tinta/85">{product.description}</p>}

            {availability === "made_to_order" && (
              <p className="rounded-2xl bg-lila-claro p-4 text-sm text-ciruela">
                Este producto se trae bajo pedido. Escríbenos para confirmar tiempos de entrega.
              </p>
            )}

            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              {soldOut ? (
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-full bg-crema-oscuro px-6 py-3 font-bold text-ciruela/60"
                >
                  Agotado
                </button>
              ) : (
                <OrderWhatsAppButton product={product} size="lg" />
              )}
              <a
                href={instagramProfileUrl(settings.instagram_handle)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-lila-suave px-6 py-3 font-bold text-ciruela transition hover:brightness-95"
              >
                <InstagramIcon /> Contactar por Instagram
              </a>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-4 pt-8 sm:px-6">
          <h2 className="mb-6 font-display text-2xl font-semibold text-ciruela">
            También te puede gustar
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}

export default function ProductPage({ params }: { params: Params }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl animate-pulse px-4 py-10 sm:px-6" aria-hidden="true">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="aspect-square rounded-3xl bg-lila-claro" />
            <div className="space-y-4">
              <div className="h-4 w-1/4 rounded-full bg-lila-suave" />
              <div className="h-8 w-3/4 rounded-full bg-lila-suave" />
              <div className="h-6 w-1/3 rounded-full bg-lila-suave" />
            </div>
          </div>
        </div>
      }
    >
      <ProductDetail params={params} />
    </Suspense>
  );
}