/**
 * ⚠️ DATOS TEMPORALES SOLO PARA EL DISEÑO (Etapa 2).
 * Se eliminan en la Etapa 5, cuando el catálogo se conecte a Supabase.
 */
import type { Category, DreamyEvent, Product } from "@/types";

export const categories: Category[] = [
  { id: "c1", name: "Skincare", slug: "skincare", description: "Rutinas coreanas para tu piel", image_url: null, sort_order: 1 },
  { id: "c2", name: "Álbumes de K-pop", slug: "albumes-kpop", description: "Tus grupos favoritos", image_url: null, sort_order: 2 },
  { id: "c3", name: "Merch K-pop", slug: "merch-kpop", description: "Photocards, lightsticks y más", image_url: null, sort_order: 3 },
  { id: "c4", name: "Snacks coreanos", slug: "snacks-coreanos", description: "Dulces y botanas de Corea", image_url: null, sort_order: 4 },
  { id: "c5", name: "Joyería y accesorios", slug: "joyeria-accesorios", description: "Detalles lindos para cada día", image_url: null, sort_order: 5 },
  { id: "c6", name: "Cremas y cuidado personal", slug: "cremas-cuidado-personal", description: "Mimos para tu piel", image_url: null, sort_order: 6 },
  { id: "c7", name: "Libretas", slug: "libretas", description: "Para escribir y soñar", image_url: null, sort_order: 7 },
];

const cat = (slug: string) => categories.find((c) => c.slug === slug) ?? null;

type Seed = Omit<Product, "category" | "images" | "is_active" | "category_id"> & {
  categorySlug: string;
};

const seeds: Seed[] = [
  { id: "p1", name: "Mascarilla hidratante (ejemplo)", slug: "mascarilla-hidratante-ejemplo", description: "Mascarilla facial de tela con efecto hidratante.", price: 85, availability_type: "in_stock", stock_quantity: 12, discount_percentage: 0, is_featured: true, created_at: "2026-11-28T10:00:00Z", categorySlug: "skincare" },
  { id: "p2", name: "Álbum K-pop (ejemplo)", slug: "album-kpop-ejemplo", description: "Álbum con photocard y póster incluidos.", price: 450, availability_type: "made_to_order", stock_quantity: null, discount_percentage: 0, is_featured: true, created_at: "2026-11-27T10:00:00Z", categorySlug: "albumes-kpop" },
  { id: "p3", name: "Set de photocards (ejemplo)", slug: "set-photocards-ejemplo", description: "Set coleccionable de photocards.", price: 120, availability_type: "in_stock", stock_quantity: 0, discount_percentage: 0, is_featured: false, created_at: "2026-11-26T10:00:00Z", categorySlug: "merch-kpop" },
  { id: "p4", name: "Snack de papas (ejemplo)", slug: "snack-papas-ejemplo", description: "Botana coreana crujiente, ideal para compartir.", price: 65, availability_type: "in_stock", stock_quantity: 30, discount_percentage: 0, is_featured: true, created_at: "2026-11-25T10:00:00Z", categorySlug: "snacks-coreanos" },
  { id: "p5", name: "Collar de luna (ejemplo)", slug: "collar-luna-ejemplo", description: "Collar delicado con dije de luna creciente.", price: 500, availability_type: "in_stock", stock_quantity: 5, discount_percentage: 20, is_featured: true, created_at: "2026-11-24T10:00:00Z", categorySlug: "joyeria-accesorios" },
  { id: "p6", name: "Crema de manos (ejemplo)", slug: "crema-manos-ejemplo", description: "Crema suave de aroma floral.", price: 140, availability_type: "in_stock", stock_quantity: 8, discount_percentage: 0, is_featured: false, created_at: "2026-11-23T10:00:00Z", categorySlug: "cremas-cuidado-personal" },
  { id: "p7", name: "Libreta pastel (ejemplo)", slug: "libreta-pastel-ejemplo", description: "Libreta de tapa dura con diseño pastel.", price: 95, availability_type: "in_stock", stock_quantity: 15, discount_percentage: 0, is_featured: false, created_at: "2026-11-22T10:00:00Z", categorySlug: "libretas" },
  { id: "p8", name: "Lightstick (ejemplo)", slug: "lightstick-ejemplo", description: "Lightstick oficial de tu grupo favorito.", price: 900, availability_type: "made_to_order", stock_quantity: null, discount_percentage: 10, is_featured: false, created_at: "2026-11-21T10:00:00Z", categorySlug: "merch-kpop" },
];

export const products: Product[] = seeds.map(({ categorySlug, ...rest }) => {
  const category = cat(categorySlug);
  return {
    ...rest,
    is_active: true,
    category_id: category?.id ?? "",
    category,
    images: [],
  };
});

export const featuredProducts = products.filter((p) => p.is_featured).slice(0, 4);

export const recentProducts = [...products]
  .sort((a, b) => b.created_at.localeCompare(a.created_at))
  .slice(0, 4);

/** Eventos de ejemplo. Los reales se publican desde el panel admin. */
export const upcomingEvents: DreamyEvent[] = [
  { id: "e1", title: "Bazar de ejemplo", description: "Estaremos con nuestros productos favoritos de Corea.", event_date: "2026-12-05", event_time: "11:00:00", location: "Lugar de ejemplo", image_url: null, is_published: true },
  { id: "e2", title: "Pop-up de ejemplo", description: "Ven a conocernos y a llevarte algo especial.", event_date: "2026-12-15", event_time: null, location: "Otro lugar de ejemplo", image_url: null, is_published: true },
];

/** Todos los eventos publicados, próximos y pasados (ejemplo). */
export const allEvents: DreamyEvent[] = [
  ...upcomingEvents,
  { id: "e3", title: "Evento finalizado (ejemplo)", description: "Gracias a todos los que nos visitaron.", event_date: "2026-11-20", event_time: null, location: "Lugar de ejemplo", image_url: null, is_published: true },
];