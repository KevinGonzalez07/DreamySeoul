"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type StockState = { error?: string; saved?: boolean };

export async function updateStockAction(_prev: StockState, formData: FormData): Promise<StockState> {
  await requireAdmin();

  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Producto no válido." };

  const raw = (formData.get("stock") ?? "").toString().trim();
  const stock = Number(raw);
  if (raw === "" || !Number.isInteger(stock) || stock < 0 || stock > 100000) {
    return { error: "Escribe un número entero de 0 a 100000." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .update({ stock_quantity: stock })
    .eq("id", id.data)
    .eq("availability_type", "in_stock") // solo los productos en stock manejan existencias
    .select("id");

  if (error) {
    console.error("Error al actualizar existencias:", error);
    return { error: "No se pudo actualizar. Intenta de nuevo." };
  }
  if (!data || data.length === 0) {
    return { error: "Este producto es bajo pedido y no maneja existencias." };
  }

  revalidatePath("/admin/inventario");
  updateTag("products");
  return { saved: true };
}