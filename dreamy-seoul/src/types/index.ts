export type AvailabilityType = "in_stock" | "made_to_order";

/** Estado calculado que ve el cliente (agotado no se guarda en la BD) */
export type Availability = "available" | "made_to_order" | "sold_out";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
}

export interface ProductImage {
  id: string;
  url: string;
  sort_order: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number; // MXN
  category_id: string;
  availability_type: AvailabilityType;
  stock_quantity: number | null;
  discount_percentage: number; // 0 = sin descuento
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  category?: Category | null;
  images?: ProductImage[];
}

export interface DreamyEvent {
  id: string;
  title: string;
  description: string | null;
  event_date: string; // YYYY-MM-DD
  event_time: string | null;
  location: string;
  image_url: string | null;
  is_published: boolean;
}

  export interface SiteSettings {
  whatsapp_number: string;
  instagram_handle: string;
  facebook_url: string | null;
  contact_email: string | null;
  store_tagline: string | null;
}