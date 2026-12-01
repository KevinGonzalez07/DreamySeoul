/** Arma un enlace de WhatsApp con un mensaje ya escrito. */
export function buildWhatsAppUrl(number: string, message: string): string {
  const clean = number.replace(/\D/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export const GENERIC_MESSAGE =
  "Hola, Dreamy Seoul. Me gustaría recibir más información sobre sus productos.";