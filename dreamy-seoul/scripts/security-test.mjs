import { createClient } from "@supabase/supabase-js";

// Cliente ANÓNIMO: igual que cualquier visitante de la web
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  { auth: { persistSession: false } },
);

const ZERO = "00000000-0000-0000-0000-000000000000";
const results = [];

function check(name, ok, detail = "") {
  results.push(ok);
  console.log(`${ok ? "✅" : "❌"} ${name}${detail ? " — " + detail : ""}`);
}

// Una escritura "denegada" es un error o una operación que no afectó ninguna fila
const denied = (r) => !!r.error || (Array.isArray(r.data) && r.data.length === 0);

// ---------- Lo que SÍ debe poder leer ----------
const cats = await supabase.from("categories").select("id");
check("Lee categorías", !cats.error && cats.data.length > 0, `${cats.data?.length ?? 0} filas`);

const settings = await supabase.from("site_settings").select("id");
check("Lee la configuración del sitio", !settings.error && settings.data.length === 1);

const products = await supabase.from("products").select("slug");
const slugs = products.data?.map((p) => p.slug) ?? [];
check("Ve el producto activo de prueba", slugs.includes("test-activo"));
check("NO ve el producto oculto de prueba", !slugs.includes("test-oculto"));

const images = await supabase.from("product_images").select("url");
const urls = images.data?.map((i) => i.url) ?? [];
check("Ve la foto del producto activo", urls.some((u) => u.includes("test-activo")));
check("NO ve la foto del producto oculto", !urls.some((u) => u.includes("test-oculto")));

const events = await supabase.from("events").select("title");
check("NO ve eventos sin publicar", !events.data?.some((e) => e.title === "TEST oculto"));

// ---------- Lo que NO debe poder leer ----------
const profiles = await supabase.from("profiles").select("id");
check("No lee perfiles", denied(profiles));

const listing = await supabase.storage.from("products").list();
check("No puede listar archivos de Storage", !!listing.error || (listing.data?.length ?? 0) === 0);

const rpc = await supabase.rpc("is_admin");
check("No puede ejecutar is_admin()", !!rpc.error);

// ---------- Lo que NO debe poder escribir ----------
check("No crea categorías", denied(await supabase.from("categories").insert({ name: "Hack", slug: "hack" })));

check(
  "No crea productos",
  denied(
    await supabase.from("products").insert({
      name: "Hack", slug: "hack", price: 1, category_id: cats.data?.[0]?.id,
      availability_type: "made_to_order",
    }),
  ),
);

check(
  "No crea eventos",
  denied(await supabase.from("events").insert({ title: "Hack", event_date: "2030-01-01", location: "x" })),
);

check("No modifica la configuración", denied(await supabase.from("site_settings").update({ whatsapp_number: "0" }).eq("id", 1).select()));
check("No modifica productos", denied(await supabase.from("products").update({ price: 0 }).eq("slug", "test-activo").select()));
check("No borra productos", denied(await supabase.from("products").delete().eq("slug", "test-activo").select()));
check("No borra categorías", denied(await supabase.from("categories").delete().neq("id", ZERO).select()));
check("No crea perfiles de admin", denied(await supabase.from("profiles").insert({ id: ZERO, email: "x@x.com", role: "admin" })));
check("No se vuelve admin", denied(await supabase.from("profiles").update({ role: "admin" }).neq("id", ZERO).select()));

for (const bucket of ["products", "events", "categories"]) {
  const up = await supabase.storage.from(bucket).upload("hack.png", new Blob(["x"], { type: "image/png" }));
  check(`No sube archivos a "${bucket}"`, !!up.error);
}

const ok = results.every(Boolean);
console.log(ok ? "\nTodo correcto 🎉" : "\nHay pruebas fallidas ⚠️");
process.exit(ok ? 0 : 1);