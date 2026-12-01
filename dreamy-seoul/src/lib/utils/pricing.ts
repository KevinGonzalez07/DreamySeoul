import type { Availability, Product } from "@/types";

/** Precio final con el descuento aplicado (MXN). */
export function getFinalPrice(price: number, discount: number): number {
  if (discount <= 0) return price;
  return Math.round(price * (100 - discount)) / 100;
}

/** Estado que ve el cliente. "Agotado" se deriva, no se guarda. */
export function getAvailability(
  product: Pick<Product, "availability_type" | "stock_quantity">,
): Availability {
  if (product.availability_type === "made_to_order") return "made_to_order";
  return (product.stock_quantity ?? 0) > 0 ? "available" : "sold_out";
}

export const availabilityLabel: Record<Availability, string> = {
  available: "Disponible",
  made_to_order: "Bajo pedido",
  sold_out: "Agotado",
};