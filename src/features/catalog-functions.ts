import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { perfumes, type Perfume } from "@/lib/perfumes";
import { config, requireAdmin, supabaseRequest } from "@/server/supabase";

type ProductRow = {
  id: string; name: string; brand: string; olfactory_family: Perfume["family"];
  concentration: Perfume["concentration"]; volume_ml: number; price: number;
  stock_quantity: number; description: string; notes_top: string; notes_heart: string;
  notes_base: string; image_url: string; published: boolean;
};

export type AdminProduct = Perfume & { published: boolean };

function toProduct(row: ProductRow): AdminProduct {
  return {
    id: row.id, name: row.name, brand: row.brand, family: row.olfactory_family,
    concentration: row.concentration, volumeMl: row.volume_ml, price: Number(row.price),
    stock: row.stock_quantity, description: row.description, image: row.image_url,
    imageWidth: 752, imageHeight: 880, published: row.published,
    notes: { top: row.notes_top, heart: row.notes_heart, base: row.notes_base },
  };
}

const productSchema = z.object({
  id: z.string().uuid().optional(), name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1).max(100),
  family: z.string().trim().min(2).max(100),
  concentration: z.string().trim().min(2).max(40), volumeMl: z.number().int().positive().max(1000),
  price: z.number().nonnegative().max(100000), stock: z.number().int().nonnegative().max(100000),
  description: z.string().trim().max(1000), image: z.string().url().max(2000),
  notes: z.object({ top: z.string().max(300), heart: z.string().max(300), base: z.string().max(300) }),
  published: z.boolean(),
});

export type ProductInput = z.infer<typeof productSchema>;

export const getPublicCatalogFn = createServerFn({ method: "GET" }).handler(async () => {
  const whatsapp = (process.env["WHATSAPP_NUMBER"] ?? "").replace(/\D/g, "");
  if (!config()) return { products: perfumes, demo: true, whatsapp: "" };
  const response = await supabaseRequest("/rest/v1/perfumes?select=*&published=eq.true&order=created_at.desc");
  if (!response.ok) throw new Error("Não foi possível carregar o catálogo.");
  const products = (await response.json() as ProductRow[]).map(toProduct);
  return { products, demo: false, whatsapp: /^\d{10,15}$/.test(whatsapp) ? whatsapp : "" };
});

export const getAdminProductsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { token } = await requireAdmin();
  const response = await supabaseRequest("/rest/v1/perfumes?select=*&order=created_at.desc", token);
  if (!response.ok) throw new Error("Não foi possível carregar os produtos.");
  return (await response.json() as ProductRow[]).map(toProduct);
});

export const saveProductFn = createServerFn({ method: "POST" })
  .validator((data: ProductInput) => productSchema.parse(data))
  .handler(async ({ data }) => {
    const { token } = await requireAdmin();
    const row = {
      name: data.name, brand: data.brand, olfactory_family: data.family,
      concentration: data.concentration, volume_ml: data.volumeMl, price: data.price,
      stock_quantity: data.stock, description: data.description, image_url: data.image,
      notes_top: data.notes.top, notes_heart: data.notes.heart, notes_base: data.notes.base,
      published: data.published,
    };
    const response = await supabaseRequest(data.id ? `/rest/v1/perfumes?id=eq.${encodeURIComponent(data.id)}` : "/rest/v1/perfumes", token, {
      method: data.id ? "PATCH" : "POST", body: JSON.stringify(row), headers: { Prefer: "return=representation" },
    });
    if (!response.ok) throw new Error("Não foi possível salvar o produto.");
    const saved = await response.json() as ProductRow[];
    const first = saved[0];
    if (!first) throw new Error("Produto não encontrado.");
    return toProduct(first);
  });
