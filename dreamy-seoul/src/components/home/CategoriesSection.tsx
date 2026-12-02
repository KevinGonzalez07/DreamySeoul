import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Cookie,
  Droplets,
  Gem,
  Gift,
  Music,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import SectionHeading from "@/components/home/SectionHeading";
import type { Category } from "@/types";

const icons: Record<string, LucideIcon> = {
  skincare: Sparkles,
  "albumes-kpop": Music,
  "merch-kpop": Gift,
  "snacks-coreanos": Cookie,
  "joyeria-accesorios": Gem,
  "cremas-cuidado-personal": Droplets,
  libretas: BookOpen,
};

const tints = ["bg-lila-suave", "bg-rosa-suave", "bg-cielo-suave"];

export default function CategoriesSection({ categories }: { categories: Category[] }) {
  return (
    <section id="categorias" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-16 sm:px-6">
      <SectionHeading title="Categorías" subtitle="Encuentra lo que buscas" />

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c, i) => {
          const Icon = icons[c.slug] ?? Sparkles;
          return (
            <li key={c.id}>
              <Link
                href={`/categorias/${c.slug}`}
                className={`flex h-full flex-col items-center gap-3 rounded-3xl p-5 text-center transition hover:-translate-y-1 hover:shadow-md ${
                  tints[i % tints.length]
                }`}
              >
                <span className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-white/80 text-ciruela">
                  {c.image_url ? (
                    <Image src={c.image_url} alt="" fill sizes="56px" className="object-cover" />
                  ) : (
                    <Icon className="h-7 w-7" />
                  )}
                </span>
                <span className="font-display text-base font-semibold leading-tight text-tinta">
                  {c.name}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}