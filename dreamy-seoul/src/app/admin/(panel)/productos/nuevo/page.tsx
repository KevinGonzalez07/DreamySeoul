import type { Metadata } from "next";
import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types";

export const metadata: Metadata = { title: "Nuevo producto" };

export default async function NewProductPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").order("sort_order").order("name");
  const categories = (data ?? []) as Category[];

  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold text-ciruela">Nuevo producto</h1>
      {categories.length === 0 ? (
        <p className="rounded-3xl bg-lila-claro p-6 text-ciruela">
          Primero necesitas crear una categoría.{" "}
          <Link href="/admin/categorias/nueva" className="font-bold underline">
            Crear categoría
          </Link>
        </p>
      ) : (
        <ProductForm categories={categories} />
      )}
    </>
  );
}