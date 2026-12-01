import Image from "next/image";
import Link from "next/link";
import { Sparkle } from "@/components/brand/Decorations";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import AvailabilityBadge from "@/components/products/AvailabilityBadge";
import PriceTag from "@/components/products/PriceTag";
import { siteConfig } from "@/lib/site-config";
import { getAvailability } from "@/lib/utils/pricing";
import { buildProductMessage, buildWhatsAppUrl } from "@/lib/utils/whatsapp";
import type { Product } from "@/types";

export default function ProductCard({ product }: { product: Product }) {
  const availability = getAvailability(product);
  const soldOut = availability === "sold_out";
  const cover = product.images?.[0]?.url;
  const whatsapp = buildWhatsAppUrl(siteConfig.whatsappNumber, buildProductMessage(product));

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border border-lila-suave bg-white/70 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
        soldOut ? "opacity-80" : ""
      }`}
    >
      <Link href={`/productos/${product.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden bg-lila-claro">
          {cover ? (
            <Image
              src={cover}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-linear-to-br from-lila-suave via-rosa-suave to-cielo-suave">
              <Sparkle className="h-12 w-12 text-white/80" />
            </div>
          )}
          <div className="absolute left-3 top-3">
            <AvailabilityBadge availability={availability} />
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-1 p-4">
          {product.category && (
            <span className="text-xs font-bold uppercase tracking-wide text-ciruela/70">
              {product.category.name}
            </span>
          )}
          <h3 className="font-display text-lg font-semibold leading-snug text-tinta">
            {product.name}
          </h3>
          {product.description && (
            <p className="line-clamp-2 text-sm text-tinta/75">{product.description}</p>
          )}
          <div className="mt-auto pt-2">
            <PriceTag price={product.price} discount={product.discount_percentage} />
          </div>
        </div>
      </Link>

      <div className="px-4 pb-4">
        {soldOut ? (
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-full bg-crema-oscuro px-4 py-2.5 text-sm font-bold text-ciruela/60"
          >
            Agotado
          </button>
        ) : (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-rosa px-4 py-2.5 text-sm font-bold text-tinta transition hover:brightness-95"
          >
            <WhatsAppIcon className="h-4 w-4" /> Pedir por WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}