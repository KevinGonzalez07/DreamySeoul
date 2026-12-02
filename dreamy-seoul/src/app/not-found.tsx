import Link from "next/link";
import { CrescentMoon, Sparkle } from "@/components/brand/Decorations";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="bg-dreamy relative overflow-hidden">
        <Sparkle className="absolute left-[15%] top-16 h-5 w-5 text-lila" />
        <Sparkle className="absolute right-[18%] top-28 h-4 w-4 text-dorado" />
        <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
          <CrescentMoon className="h-16 w-16 text-rosa" />
          <h1 className="mt-4 font-display text-4xl font-semibold text-ciruela">
            Esta página se perdió entre las estrellas
          </h1>
          <p className="mt-3 text-tinta/80">
            No encontramos lo que buscabas, pero tenemos muchas cosas lindas por descubrir.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/productos"
              className="rounded-full bg-rosa px-7 py-3 font-bold text-tinta transition hover:brightness-95"
            >
              Ver productos
            </Link>
            <Link
              href="/"
              className="rounded-full bg-lila-suave px-7 py-3 font-bold text-ciruela transition hover:brightness-95"
            >
              Ir al inicio
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}