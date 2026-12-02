-- =====================================================================
-- DREAMY SEOUL · Esquema inicial
-- =====================================================================

-- ---------- Tipos ----------
create type public.availability_type as enum ('in_stock', 'made_to_order');

-- ---------- Tablas ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text not null default 'customer' check (role in ('admin', 'customer')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10, 2) not null check (price >= 0),
  category_id uuid not null references public.categories (id) on delete restrict,
  availability_type public.availability_type not null default 'in_stock',
  stock_quantity integer check (stock_quantity is null or stock_quantity >= 0),
  discount_percentage integer not null default 0
    check (discount_percentage between 0 and 99),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Un producto "en stock" siempre debe tener cantidad; "bajo pedido" no la necesita
  constraint stock_required_when_in_stock
    check (availability_type = 'made_to_order' or stock_quantity is not null)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  storage_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  event_date date not null,
  event_time time,
  location text not null,
  image_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Una sola fila de configuración (el check id = 1 lo garantiza)
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text not null,
  instagram_handle text not null,
  contact_email text,
  store_tagline text,
  updated_at timestamptz not null default now()
);

-- ---------- Índices ----------
create index products_category_idx on public.products (category_id);
create index products_active_created_idx on public.products (is_active, created_at desc);
create index product_images_product_idx on public.product_images (product_id, sort_order);
create index events_date_idx on public.events (event_date);

-- ---------- Funciones y triggers ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ¿El usuario autenticado es administrador?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Al crear un usuario en Auth se crea su perfil (siempre como 'customer')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.events enable row level security;
alter table public.site_settings enable row level security;

-- Categorías: todos leen; solo el admin escribe
create policy "categories_public_read" on public.categories
  for select using (true);
create policy "categories_admin_all" on public.categories
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Productos: el público solo ve los activos; el admin ve y hace todo
create policy "products_public_read" on public.products
  for select using (is_active = true);
create policy "products_admin_all" on public.products
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Imágenes: el público solo ve las de productos activos
create policy "product_images_public_read" on public.product_images
  for select using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active = true
    )
  );
create policy "product_images_admin_all" on public.product_images
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Eventos: el público solo ve los publicados
create policy "events_public_read" on public.events
  for select using (is_published = true);
create policy "events_admin_all" on public.events
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Configuración del sitio: todos leen; solo el admin modifica
create policy "site_settings_public_read" on public.site_settings
  for select using (true);
create policy "site_settings_admin_all" on public.site_settings
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Perfiles: cada usuario solo lee el suyo; nadie puede modificarlos desde la API
create policy "profiles_read_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

-- ---------- Permisos (RLS sigue mandando sobre ellos) ----------
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.product_images,
  public.events, public.site_settings to anon;
grant select, insert, update, delete on public.categories, public.products,
  public.product_images, public.events, public.site_settings to authenticated;
grant select on public.profiles to authenticated;

-- ---------- Datos iniciales ----------
insert into public.categories (name, slug, description, sort_order) values
  ('Skincare', 'skincare', 'Rutinas coreanas para tu piel', 1),
  ('Álbumes de K-pop', 'albumes-kpop', 'Tus grupos favoritos', 2),
  ('Merch K-pop', 'merch-kpop', 'Photocards, lightsticks y más', 3),
  ('Snacks coreanos', 'snacks-coreanos', 'Dulces y botanas de Corea', 4),
  ('Joyería y accesorios', 'joyeria-accesorios', 'Detalles lindos para cada día', 5),
  ('Cremas y cuidado personal', 'cremas-cuidado-personal', 'Mimos para tu piel', 6),
  ('Libretas', 'libretas', 'Para escribir y soñar', 7);

insert into public.site_settings (whatsapp_number, instagram_handle, store_tagline)
values ('528148090772', 'dreamyseoul.co', 'K-SKINCARE • FASHION • SNACKS • LIFE');

-- ---------- Storage (imágenes) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('events', 'events', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('categories', 'categories', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Los buckets son públicos para que las fotos se vean en la tienda.
-- Solo el admin puede subir, listar, modificar o borrar archivos.
create policy "storage_admin_all" on storage.objects
  for all to authenticated
  using (
    bucket_id in ('products', 'events', 'categories') and (select public.is_admin())
  )
  with check (
    bucket_id in ('products', 'events', 'categories') and (select public.is_admin())
  );