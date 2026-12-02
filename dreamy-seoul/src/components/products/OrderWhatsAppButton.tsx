"use client";

import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";
import { buildProductMessage, buildWhatsAppUrl } from "@/lib/utils/whatsapp";
import type { Product } from "@/types";

type Props = { product: Product; size?: "sm" | "lg" };

export default function OrderWhatsAppButton({ product, size = "sm" }: Props) {
  const { whatsapp_number } = useSiteSettings();
  const href = buildWhatsAppUrl(whatsapp_number, buildProductMessage(product));

  const sizing = size === "lg" ? "flex-1 px-6 py-3" : "w-full px-4 py-2.5 text-sm";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-rosa font-bold text-tinta transition hover:brightness-95 ${sizing}`}
    >
      <WhatsAppIcon className={size === "lg" ? "h-5 w-5" : "h-4 w-4"} /> Pedir por WhatsApp
    </a>
  );
}