import type { Metadata } from "next";
import EventForm from "@/components/admin/EventForm";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Nuevo evento" };

export default async function NewEventPage() {
  await requireAdmin();

  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold text-ciruela">Nuevo evento</h1>
      <EventForm />
    </>
  );
}