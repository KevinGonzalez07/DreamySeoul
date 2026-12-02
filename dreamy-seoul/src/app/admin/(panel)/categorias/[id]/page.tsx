import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import CategoryForm from "@/components/admin/CategoryForm";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Editar categoría" };

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const { data: category } = await supabase.from("categories").select("*").eq("id", id).maybeSingle();
  if (!category) notFound();

  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold text-ciruela">Editar categoría</h1>
      <CategoryForm category={category} />
    </>
  );
}