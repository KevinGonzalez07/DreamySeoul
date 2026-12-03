import type { Metadata } from "next";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/brand/SocialIcons";
import PageHeader from "@/components/layout/PageHeader";
import { getSiteSettings } from "@/lib/queries/settings";
import { instagramProfileUrl } from "@/lib/utils/links";
import { buildWhatsAppUrl, GENERIC_MESSAGE } from "@/lib/utils/whatsapp";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Haz tu pedido o resuelve tus dudas por WhatsApp o Instagram.",
};

const steps = [
  "Elige el producto que te gusta en el catálogo.",
  "Pulsa “Pedir por WhatsApp”: el mensaje ya sale escrito con los datos del producto.",
  "Te confirmamos disponibilidad y los detalles de tu pedido por mensaje.",
];

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsapp = buildWhatsAppUrl(settings.whatsapp_number, GENERIC_MESSAGE);

  return (
    <>
      <PageHeader
        title="Contacto"
        subtitle="Escríbenos por el medio que prefieras. Por ahora los pedidos se hacen por mensaje."
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className={`grid gap-4 ${settings.facebook_url ? "md:grid-cols-3" : "md:grid-cols-2"}`}
        >
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 rounded-3xl bg-rosa-suave p-6 transition hover:-translate-y-1 hover:shadow-md"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-ciruela">
              <WhatsAppIcon className="h-7 w-7" />
            </span>
            <span>
              <span className="block font-display text-xl font-semibold text-tinta">WhatsApp</span>
              <span className="text-sm text-tinta/80">Pedidos y preguntas directas</span>
            </span>
          </a>
          
          <a
            href={instagramProfileUrl(settings.instagram_handle)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 rounded-3xl bg-lila-suave p-6 transition hover:-translate-y-1 hover:shadow-md"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-ciruela">
              <InstagramIcon className="h-7 w-7" />
            </span>
            <span>
              <span className="block font-display text-xl font-semibold text-tinta">Instagram</span>
              <span className="text-sm text-tinta/80">@{settings.instagram_handle}</span>
            </span>
          </a>

          {settings.facebook_url && (
            <a
              href={settings.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-3xl bg-cielo-suave p-6 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-ciruela">
                <FacebookIcon className="h-7 w-7" />
              </span>
              <span>
                <span className="block font-display text-xl font-semibold text-tinta">Facebook</span>
                <span className="text-sm text-tinta/80">Síguenos y mira nuestras novedades</span>
              </span>
            </a>
          )}

        </div>

        {settings.contact_email && (
          <p className="mt-6 text-center text-sm text-tinta/80">
            También puedes escribirnos a{" "}
            <a href={`mailto:${settings.contact_email}`} className="font-bold text-ciruela underline">
              {settings.contact_email}
            </a>
          </p>
        )}

        <div className="mt-10 rounded-3xl border border-lila-suave bg-white/70 p-6">
          <h2 className="font-display text-2xl font-semibold text-ciruela">¿Cómo pedir?</h2>
          <ol className="mt-4 space-y-3">
            {steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3 text-tinta">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cielo-suave text-sm font-bold text-ciruela">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}