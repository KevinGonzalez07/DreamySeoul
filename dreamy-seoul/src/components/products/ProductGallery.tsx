"use client";

import Image from "next/image";
import { useState } from "react";
import { Sparkle } from "@/components/brand/Decorations";
import type { ProductImage } from "@/types";

export default function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-lila-claro">
        {current ? (
          <Image
            src={current.url}
            alt={name}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-linear-to-br from-lila-suave via-rosa-suave to-cielo-suave">
            <Sparkle className="h-20 w-20 text-white/80" />
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Ver foto ${i + 1}`}
                aria-current={i === active}
                className={`relative h-16 w-16 overflow-hidden rounded-2xl border-2 ${
                  i === active ? "border-ciruela" : "border-transparent"
                }`}
              >
                <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}