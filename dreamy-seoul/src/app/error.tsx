"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CrescentMoon } from "@/components/brand/Decorations";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="bg-dreamy flex min-h-screen items-center justify-center px-4">
      <div className="flex max-w-md flex-col items-center text-center">
        <CrescentMoon className="h-14 w-14 text-rosa" />
        <h1 className="mt-4 font-display text-3xl font-semibold text-ciruela">
          Algo salió mal
        </h1>
        <p className="mt-2 text-tinta/80">
          Tuvimos un problema al cargar esta página. Intenta de nuevo en un momento.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-rosa px-6 py-3 font-bold text-tinta transition hover:brightness-95"
          >
            Intentar de nuevo
          </button>
          <Link
            href="/"
            className="rounded-full bg-lila-suave px-6 py-3 font-bold text-ciruela transition hover:brightness-95"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}