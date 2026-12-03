import { Sparkle } from "@/components/brand/Decorations";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/brand/SocialIcons";
import { getSiteSettings } from "@/lib/queries/settings";
import { instagramProfileUrl } from "@/lib/utils/links";
import { buildWhatsAppUrl, GENERIC_MESSAGE } from "@/lib/utils/whatsapp";

export default async function ContactCta() {
  const settings = await getSiteSettings();
  const whatsapp = buildWhatsAppUrl(settings.whatsapp_number, GENERIC_MESSAGE);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-lila-suave via-rosa-suave to-cielo-suave px-6 py-12 text-center">
        <Sparkle className="absolute left-6 top-6 h-5 w-5 text-white/80" />
        <Sparkle className="absolute bottom-8 right-10 h-6 w-6 text-white/80" />

        <h2 className="font-display text-3xl font-semibold text-ciruela">
          ¿Buscas algo especial?
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-tinta">
          También conseguimos productos bajo pedido. Escríbenos y te ayudamos a encontrarlo.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-ciruela shadow-sm transition hover:brightness-95"
          >
            <WhatsAppIcon /> WhatsApp
          </a>
          <a
            href={instagramProfileUrl(settings.instagram_handle)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-ciruela shadow-sm transition hover:brightness-95"
          >
            <InstagramIcon /> Instagram
          </a>
            {settings.facebook_url && (
            <a
              href={settings.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-ciruela shadow-sm transition hover:brightness-95"
            >
              <FacebookIcon /> Facebook
            </a>
          )}
        </div>
      </div>
    </section>
  );
}