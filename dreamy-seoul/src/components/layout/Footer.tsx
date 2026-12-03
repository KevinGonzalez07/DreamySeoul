import Image from "next/image";
import Link from "next/link";
import { Sparkle } from "@/components/brand/Decorations";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/brand/SocialIcons";
import CurrentYear from "@/components/layout/CurrentYear";
import { siteConfig } from "@/lib/site-config";
import { instagramProfileUrl } from "@/lib/utils/links";
import { buildWhatsAppUrl, GENERIC_MESSAGE } from "@/lib/utils/whatsapp";
import type { SiteSettings } from "@/types";

export default function Footer({ settings }: { settings: SiteSettings }) {
  const whatsapp = buildWhatsAppUrl(settings.whatsapp_number, GENERIC_MESSAGE);

  return (
    <footer className="relative mt-20 overflow-hidden bg-lila-suave">
      <Sparkle className="absolute left-8 top-6 h-5 w-5 text-cielo" />
      <Sparkle className="absolute right-12 top-10 h-4 w-4 text-rosa" />

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="flex flex-col items-start gap-3">
          <Image src="/brand/icon-192.png" alt="" width={64} height={64} />
          <p className="font-display text-2xl font-semibold text-ciruela">
            {siteConfig.name}
          </p>
          <p className="font-hangul text-dorado">{siteConfig.nameKo}</p>
          <p className="text-sm text-tinta">{settings.store_tagline ?? siteConfig.tagline}</p>
        </div>

        <nav aria-label="Pie de página">
          <p className="mb-3 font-bold text-ciruela">Explora</p>
          <ul className="space-y-2 text-sm text-tinta">
            <li><Link href="/productos" className="hover:underline">Productos</Link></li>
            <li><Link href="/#categorias" className="hover:underline">Categorías</Link></li>
            <li><Link href="/eventos" className="hover:underline">Próximos eventos</Link></li>
            <li><Link href="/contacto" className="hover:underline">Contacto</Link></li>
          </ul>
        </nav>

        <div>
          <p className="mb-3 font-bold text-ciruela">Haz tu pedido</p>
          <div className="flex flex-col gap-2 text-sm">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-tinta hover:underline"
            >
              <WhatsAppIcon className="h-5 w-5 text-ciruela" /> WhatsApp
            </a>
            <a
              href={instagramProfileUrl(settings.instagram_handle)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-tinta hover:underline"
            >
              <InstagramIcon className="h-5 w-5 text-ciruela" /> @{settings.instagram_handle}
            </a>
                {settings.facebook_url && (
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-tinta hover:underline"
              >
                <FacebookIcon className="h-5 w-5 text-ciruela" /> Facebook
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-lila/40 py-4 text-center text-xs text-ciruela">
        © <CurrentYear /> {siteConfig.name}. Todos los precios en pesos mexicanos (MXN).
        <span className="mx-2" aria-hidden="true">·</span>
        <Link href="/admin" prefetch={false} className="hover:underline">
          Administración
        </Link>
      </div>
    </footer>
  );
}