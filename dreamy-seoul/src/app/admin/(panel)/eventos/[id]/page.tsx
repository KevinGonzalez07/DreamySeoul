import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import EventForm from "@/components/admin/EventForm";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { DreamyEvent } from "@/types";

export const metadata: Metadata = { title: "Editar evento" };

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const { data: event } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!event) notFound();

  return (
    <>
      <h1 className="mb-6 font-display text-3xl font-semibold text-ciruela">Editar evento</h1>
      <EventForm event={event as DreamyEvent} />
    </>
  );
}