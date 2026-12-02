import type { Metadata } from "next";
import CategoryForm from "@/components/admin/CategoryForm";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Nueva categoría" };

export default async function NewCategoryPage() {
  await requireAdmin();

  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold text-ciruela">Nueva categoría</h1>
      <CategoryForm />
    </>
  );
}