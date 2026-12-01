import type { Product } from "@/types";
import { availabilityLabel, getAvailability, getFinalPrice } from "@/lib/utils/pricing";
import { formatMXN } from "@/lib/utils/format";

/** Arma un enlace de WhatsApp con un mensaje ya escrito. */
export function buildWhatsAppUrl(number: string, message: string): string {
  const clean = number.replace(/\D/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export const GENERIC_MESSAGE =
  "Hola, Dreamy Seoul. Me gustaría recibir más información sobre sus productos.";

/** Mensaje con los datos reales del producto (precio final incluido). */
export function buildProductMessage(product: Product): string {
  const finalPrice = getFinalPrice(product.price, product.discount_percentage);
  const availability = availabilityLabel[getAvailability(product)];

  return [
    "Hola, Dreamy Seoul. Me interesa el siguiente producto:",
    "",
    `Producto: ${product.name}`,
    `Precio: ${formatMXN(finalPrice)} MXN`,
    `Disponibilidad: ${availability}`,
    "",
    "¿Me podrían proporcionar más información?",
  ].join("\n");
}