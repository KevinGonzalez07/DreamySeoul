import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import LoginForm from "@/components/admin/LoginForm";
import { getAdminUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Acceso administrador" };

/** Si ya hay una sesión de administrador, no mostramos el login. */
async function RedirectIfAdmin() {
  await connection();
  const user = await getAdminUser();
  if (user) redirect("/admin");
  return null;
}

export default function LoginPage() {
  return (
    <main className="bg-dreamy flex min-h-screen items-center justify-center px-4 py-12">
      <Suspense fallback={null}>
        <RedirectIfAdmin />
      </Suspense>

      <div className="w-full max-w-sm rounded-3xl border border-lila-suave bg-crema/90 p-8 shadow-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image src="/brand/icon-192.png" alt="Logo de Dreamy Seoul" width={72} height={72} priority />
          <h1 className="mt-3 font-display text-2xl font-semibold text-ciruela">Panel de administración</h1>
          <p className="text-sm text-tinta/70">Solo para el equipo de Dreamy Seoul</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}