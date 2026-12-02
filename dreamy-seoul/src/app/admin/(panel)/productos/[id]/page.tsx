import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Category, Product } from "@/types";

export const metadata: Metadata = { title: "Editar producto" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const [productRes, categoriesRes] = await Promise.all([
    supabase.from("products").select("*, images:product_images(id, url, sort_order)").eq("id", id).maybeSingle(),
    supabase.from("categories").select("*").order("sort_order").order("name"),
  ]);

  if (!productRes.data) notFound();

  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold text-ciruela">Editar producto</h1>
      <ProductForm
        product={productRes.data as unknown as Product}
        categories={(categoriesRes.data ?? []) as Category[]}
      />
    </>
  );
}