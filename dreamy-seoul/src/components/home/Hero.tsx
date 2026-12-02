import Image from "next/image";
import Link from "next/link";
import { Flower2, Heart, Moon, Sparkles } from "lucide-react";
import { CrescentMoon, Sparkle } from "@/components/brand/Decorations";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { getSiteSettings } from "@/lib/queries/settings";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl, GENERIC_MESSAGE } from "@/lib/utils/whatsapp";

const stickers = [
  { label: "K-Skincare", icon: Sparkles, pos: "left-0 top-6 -rotate-6", bg: "bg-lila-suave", delay: "0s" },
  { label: "K-Pop", icon: Heart, pos: "right-0 top-16 rotate-6", bg: "bg-rosa-suave", delay: "1s" },
  { label: "Snacks", icon: Flower2, pos: "left-2 bottom-10 rotate-3", bg: "bg-cielo-suave", delay: "2s" },
  { label: "Accesorios", icon: Moon, pos: "right-2 bottom-4 -rotate-3", bg: "bg-crema-oscuro", delay: "3s" },
];

export default async function Hero() {
  const settings = await getSiteSettings();
  const whatsapp = buildWhatsAppUrl(settings.whatsapp_number, GENERIC_MESSAGE);

  return (
    <section className="bg-dreamy relative overflow-hidden">
      <Sparkle className="absolute left-[8%] top-12 h-5 w-5 text-lila" />
      <Sparkle className="absolute right-[12%] top-24 h-4 w-4 text-dorado" />
      <CrescentMoon className="absolute right-[6%] top-8 h-8 w-8 text-rosa" />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20">
        <div className="text-center md:text-left">
          <p className="mb-3 inline-block rounded-full bg-cielo-suave px-4 py-1 text-xs font-bold tracking-wide text-ciruela">
            {settings.store_tagline ?? siteConfig.tagline}
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight text-ciruela sm:text-5xl lg:text-6xl">
            Un pedacito de Seúl para tus días soñados
          </h1>
          <p className="font-hangul mt-3 text-xl text-dorado">{siteConfig.nameKo}</p>
          <p className="mx-auto mt-4 max-w-md text-tinta md:mx-0">
            Skincare, álbumes y merch de K-pop, snacks y accesorios coreanos
            elegidos con cariño. Pídelos por WhatsApp o Instagram.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link
              href="/productos"
              className="rounded-full bg-rosa px-7 py-3 font-bold text-tinta shadow-sm transition hover:brightness-95"
            >
              Explorar productos
            </Link>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-lila-suave px-6 py-3 font-bold text-ciruela transition hover:brightness-95"
            >
              <WhatsAppIcon className="h-5 w-5" /> Escríbenos
            </a>
          </div>
        </div>

        {/* Composición visual: logo rodeado de "stickers" */}
        <div className="relative mx-auto h-72 w-72 sm:h-96 sm:w-96">
          <Image
            src="/brand/logo.png"
            alt="Logo de Dreamy Seoul"
            fill
            sizes="(min-width: 640px) 384px, 288px"
            className="object-contain p-8"
            priority
          />
          {stickers.map(({ label, icon: Icon, pos, bg, delay }) => (
            <span
              key={label}
              className={`animate-float absolute ${pos} ${bg} inline-flex items-center gap-1.5 rounded-2xl border border-white/70 px-3 py-2 text-xs font-bold text-ciruela shadow-md sm:text-sm`}
              style={{ animationDelay: delay }}
            >
              <Icon className="h-4 w-4" /> {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}