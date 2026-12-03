"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/brand/SocialIcons";
import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";
import { siteConfig } from "@/lib/site-config";
import { instagramProfileUrl } from "@/lib/utils/links";
import { buildWhatsAppUrl, GENERIC_MESSAGE } from "@/lib/utils/whatsapp";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/productos", label: "Productos" },
  { href: "/#categorias", label: "Categorías" },
  { href: "/eventos", label: "Próximos eventos" },
  { href: "/contacto", label: "Contacto" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const settings = useSiteSettings();

  const isActive = (href: string) => {
    if (href.includes("#")) return false;
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const whatsapp = buildWhatsAppUrl(settings.whatsapp_number, GENERIC_MESSAGE);
  const instagram = instagramProfileUrl(settings.instagram_handle);

  const iconLink = "rounded-full p-2 text-ciruela transition hover:bg-rosa-suave";

  return (
    <header className="sticky top-0 z-50 border-b border-lila-suave bg-crema/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <Image
            src="/brand/icon-192.png"
            alt="Logo de Dreamy Seoul"
            width={44}
            height={44}
            priority
          />
          <span className="font-display text-xl font-semibold text-ciruela">
            {siteConfig.name}
          </span>
        </Link>

        {/* Navegación de escritorio */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                isActive(l.href)
                  ? "bg-lila-suave text-ciruela"
                  : "text-tinta hover:bg-lila-claro"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Redes y menú: todos los iconos van juntos en este grupo */}
        <div className="flex items-center gap-1">
          {settings.facebook_url && (
            <a
              href={settings.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de Dreamy Seoul"
              className={iconLink}
            >
              <FacebookIcon />
            </a>
          )}
          <a
            href={instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram de Dreamy Seoul"
            className={iconLink}
          >
            <InstagramIcon />
          </a>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp de Dreamy Seoul"
            className={iconLink}
          >
            <WhatsAppIcon />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            className="rounded-full p-2 text-ciruela transition hover:bg-lila-claro lg:hidden"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {open && (
        <nav
          className="border-t border-lila-suave bg-crema px-4 pb-4 pt-2 lg:hidden"
          aria-label="Menú móvil"
        >
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-2xl px-4 py-3 font-semibold ${
                    isActive(l.href)
                      ? "bg-lila-suave text-ciruela"
                      : "text-tinta hover:bg-lila-claro"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}