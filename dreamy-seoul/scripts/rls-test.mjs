import { createClient } from "@supabase/supabase-js";

// Cliente ANÓNIMO: igual que cualquier visitante de la web
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  { auth: { persistSession: false } },
);

const results = [];
function check(name, ok, detail = "") {
  results.push(ok);
  console.log(`${ok ? "✅" : "❌"} ${name}${detail ? " — " + detail : ""}`);
}

// --- Lo que SÍ debe poder hacer ---
const cats = await supabase.from("categories").select("id");
check("Lee categorías", !cats.error && cats.data.length === 7, `${cats.data?.length ?? 0} filas`);

const settings = await supabase.from("site_settings").select("id");
check("Lee configuración del sitio", !settings.error && settings.data.length === 1);

const products = await supabase.from("products").select("slug");
check(
  "Solo ve productos activos",
  !products.error && products.data.length === 1 && products.data[0].slug === "test-activo",
  JSON.stringify(products.data?.map((p) => p.slug)),
);

const events = await supabase.from("events").select("id");
check("No ve eventos sin publicar", !events.error && events.data.length === 0);

// --- Lo que NO debe poder hacer ---
const profiles = await supabase.from("profiles").select("id");
check("No lee perfiles", !!profiles.error || profiles.data.length === 0);

const insertCat = await supabase.from("categories").insert({ name: "Hack", slug: "hack" });
check("No puede crear categorías", !!insertCat.error);

const insertProd = await supabase.from("products").insert({
  name: "Hack", slug: "hack", price: 1, category_id: cats.data?.[0]?.id,
  availability_type: "made_to_order",
});
check("No puede crear productos", !!insertProd.error);

const updSettings = await supabase.from("site_settings").update({ whatsapp_number: "0" }).eq("id", 1).select();
check("No puede modificar la configuración", !!updSettings.error || updSettings.data.length === 0);

const delProd = await supabase.from("products").delete().eq("slug", "test-activo").select();
check("No puede borrar productos", !!delProd.error || delProd.data.length === 0);

const upload = await supabase.storage.from("products").upload("hack.png", new Blob(["x"], { type: "image/png" }));
check("No puede subir archivos a Storage", !!upload.error);

console.log(results.every(Boolean) ? "\nTodo correcto 🎉" : "\nHay pruebas fallidas ⚠️");
process.exit(results.every(Boolean) ? 0 : 1);