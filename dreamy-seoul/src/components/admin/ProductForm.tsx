"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import MultiImageUploader from "@/components/admin/MultiImageUploader";
import {
  createProductAction,
  updateProductAction,
  type ProductFormState,
} from "@/lib/actions/products";
import { formatMXN } from "@/lib/utils/format";
import { getFinalPrice } from "@/lib/utils/pricing";
import type { AvailabilityType, Category, Product } from "@/types";

const inputClass =
  "w-full rounded-2xl border border-lila bg-white px-4 py-3 text-tinta outline-none focus:border-ciruela focus:ring-2 focus:ring-lila-suave";
const labelClass = "mb-1 block text-sm font-bold text-ciruela";
const sectionClass = "space-y-4 rounded-3xl border border-lila-suave bg-white/70 p-6";

const availabilityOptions: { value: AvailabilityType; label: string; hint: string }[] = [
  { value: "in_stock", label: "En stock", hint: "Tienes unidades disponibles." },
  { value: "made_to_order", label: "Bajo pedido", hint: "Se pide especialmente para el cliente." },
];

type Props = { categories: Category[]; product?: Product };

export default function ProductForm({ categories, product }: Props) {
  const isEdit = Boolean(product);
  const [state, action, pending] = useActionState<ProductFormState, FormData>(
    isEdit ? updateProductAction : createProductAction,
    {},
  );

  // Campos controlados: no se borran si el servidor devuelve un error
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [discount, setDiscount] = useState(
    product && product.discount_percentage > 0 ? String(product.discount_percentage) : "",
  );
  const [availability, setAvailability] = useState<AvailabilityType>(
    product?.availability_type ?? "in_stock",
  );
  const [stock, setStock] = useState(
    product?.stock_quantity != null ? String(product.stock_quantity) : "",
  );
  const [featured, setFeatured] = useState(product?.is_featured ?? false);
  const [active, setActive] = useState(product?.is_active ?? true);
  const [images, setImages] = useState<string[]>(
    [...(product?.images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((i) => i.url),
  );

  const priceNumber = Number(price.replace(",", "."));
  const discountNumber = Number(discount) || 0;
  const showPreview = priceNumber > 0 && discountNumber > 0 && discountNumber <= 99;

  return (
    <form action={action} className="max-w-2xl space-y-6">
      {product && <input type="hidden" name="id" value={product.id} />}

      <section className={sectionClass}>
        <h2 className="font-display text-xl font-semibold text-ciruela">Información</h2>

        <div>
          <label htmlFor="name" className={labelClass}>Nombre del producto</label>
          <input
            id="name"
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="category_id" className={labelClass}>Categoría</label>
          <select
            id="category_id"
            name="category_id"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={inputClass}
          >
            <option value="" disabled>Elige una categoría…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>Descripción</label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="slug" className={labelClass}>Enlace (slug)</label>
          <input
            id="slug"
            name="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="Se genera solo a partir del nombre"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-tinta/60">
            Es la parte de la dirección web del producto. Si lo dejas vacío se crea automáticamente.
          </p>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="font-display text-xl font-semibold text-ciruela">Precio y descuento</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className={labelClass}>Precio (MXN)</label>
            <input
              id="price"
              name="price"
              inputMode="decimal"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="500"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="discount_percentage" className={labelClass}>Descuento (%) opcional</label>
            <input
              id="discount_percentage"
              name="discount_percentage"
              type="number"
              min={0}
              max={99}
              step={1}
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="0"
              className={inputClass}
            />
          </div>
        </div>

        {showPreview ? (
          <p className="rounded-2xl bg-rosa-suave px-4 py-3 text-sm text-tinta">
            Precio final para el cliente:{" "}
            <strong>{formatMXN(getFinalPrice(priceNumber, discountNumber))} MXN</strong>{" "}
            <span className="text-tinta/60 line-through">{formatMXN(priceNumber)}</span>{" "}
            <span className="font-bold">-{discountNumber}%</span>
          </p>
        ) : (
          <p className="text-xs text-tinta/60">
            Déjalo vacío o en 0 si el producto no tiene descuento. Para quitar un descuento, bórralo y guarda.
          </p>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className="font-display text-xl font-semibold text-ciruela">Disponibilidad</h2>

        <div className="grid gap-3 sm:grid-cols-2">
          {availabilityOptions.map((o) => (
            <label
              key={o.value}
              className={`cursor-pointer rounded-2xl border-2 p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ciruela ${
                availability === o.value ? "border-ciruela bg-lila-claro" : "border-lila-suave bg-white"
              }`}
            >
              <input
                type="radio"
                name="availability_type"
                value={o.value}
                checked={availability === o.value}
                onChange={() => setAvailability(o.value)}
                className="sr-only"
              />
              <span className="block font-bold text-ciruela">{o.label}</span>
              <span className="text-sm text-tinta/70">{o.hint}</span>
            </label>
          ))}
        </div>

        {availability === "in_stock" && (
          <div>
            <label htmlFor="stock_quantity" className={labelClass}>Unidades disponibles</label>
            <input
              id="stock_quantity"
              name="stock_quantity"
              type="number"
              min={0}
              step={1}
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className={`${inputClass} max-w-40`}
            />
            <p className="mt-1 text-xs text-tinta/60">
              Si llega a 0, el producto se muestra como Agotado automáticamente.
            </p>
          </div>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className="font-display text-xl font-semibold text-ciruela">Fotografías</h2>
        <MultiImageUploader name="images" value={images} onChange={setImages} />
      </section>

      <section className={sectionClass}>
        <h2 className="font-display text-xl font-semibold text-ciruela">Publicación</h2>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="is_active"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="mt-1 h-5 w-5 accent-ciruela"
          />
          <span>
            <span className="block font-bold text-ciruela">Publicado</span>
            <span className="text-sm text-tinta/70">Si lo desmarcas, el producto se oculta de la tienda.</span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="is_featured"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="mt-1 h-5 w-5 accent-ciruela"
          />
          <span>
            <span className="block font-bold text-ciruela">Producto destacado</span>
            <span className="text-sm text-tinta/70">Aparece en “Productos destacados” de la página principal.</span>
          </span>
        </label>
      </section>

      {state.error && (
        <p role="alert" className="rounded-2xl bg-rosa-suave px-4 py-3 text-sm font-semibold text-tinta">
          {state.error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-rosa px-7 py-3 font-bold text-tinta transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear producto"}
        </button>
        <Link
          href="/admin/productos"
          className="rounded-full bg-lila-suave px-7 py-3 font-bold text-ciruela transition hover:brightness-95"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}