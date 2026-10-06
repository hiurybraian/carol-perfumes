import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { WHATSAPP_NUMBER } from "@/lib/contact";
import type { Product } from "@/lib/products";
import { config, requireAdmin, supabaseRequest } from "@/server/supabase";

type ProductRow = {
  id: string;
  name: string;
  brand: string;
  category: string;
  size_label: string;
  price: number;
  stock_quantity: number;
  description: string;
  image_url: string;
  published: boolean;
};

export type AdminProduct = Product & { published: boolean };

function toProduct(row: ProductRow): AdminProduct {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    sizeLabel: row.size_label,
    price: Number(row.price),
    stock: row.stock_quantity,
    description: row.description,
    image: row.image_url,
    imageWidth: 800,
    imageHeight: 900,
    published: row.published,
  };
}

const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1).max(100),
  category: z.string().trim().min(2).max(100),
  sizeLabel: z.string().trim().max(80),
  price: z.number().nonnegative().max(100000),
  stock: z.number().int().nonnegative().max(100000),
  description: z.string().trim().max(1000),
  image: z.string().url().max(2000).refine((value) => /^https?:\/\//i.test(value), "Use um endereço de imagem http ou https."),
  published: z.boolean(),
});

export type ProductInput = z.infer<typeof productSchema>;

export const getPublicCatalogFn = createServerFn({ method: "GET" }).handler(async () => {
  const configuredNumber = (process.env["WHATSAPP_NUMBER"] ?? WHATSAPP_NUMBER).replace(/\D/g, "");
  const whatsapp = /^\d{10,15}$/.test(configuredNumber) ? configuredNumber : WHATSAPP_NUMBER;
  if (!config()) return { products: [] as Product[], demo: true, unavailable: false, whatsapp };
  try {
    const response = await supabaseRequest("/rest/v1/products?select=*&published=eq.true&order=created_at.desc");
    if (!response.ok) throw new Error(`Supabase respondeu ${response.status}`);
    return { products: (await response.json() as ProductRow[]).map(toProduct), demo: false, unavailable: false, whatsapp };
  } catch (error) {
    console.error("Falha ao carregar o catálogo público", error);
    return { products: [] as Product[], demo: false, unavailable: true, whatsapp };
  }
});

export const getAdminProductsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { token } = await requireAdmin();
  const response = await supabaseRequest("/rest/v1/products?select=*&order=created_at.desc", token);
  if (!response.ok) throw new Error("Não foi possível carregar os produtos.");
  return (await response.json() as ProductRow[]).map(toProduct);
});

export const saveProductFn = createServerFn({ method: "POST" })
  .validator((data: ProductInput) => productSchema.parse(data))
  .handler(async ({ data }) => {
    const { token } = await requireAdmin();
    const row = {
      name: data.name,
      brand: data.brand,
      category: data.category,
      size_label: data.sizeLabel,
      price: data.price,
      stock_quantity: data.stock,
      description: data.description,
      image_url: data.image,
      published: data.published,
    };
    const response = await supabaseRequest(data.id ? `/rest/v1/products?id=eq.${encodeURIComponent(data.id)}` : "/rest/v1/products", token, {
      method: data.id ? "PATCH" : "POST",
      body: JSON.stringify(row),
      headers: { Prefer: "return=representation" },
    });
    if (!response.ok) throw new Error("Não foi possível salvar o produto.");
    const saved = await response.json() as ProductRow[];
    if (!saved[0]) throw new Error("Produto não encontrado.");
    return toProduct(saved[0]);
  });

export const deleteProductFn = createServerFn({ method: "POST" })
  .validator((id: string) => z.string().uuid().parse(id))
  .handler(async ({ data: id }) => {
    const { token } = await requireAdmin();
    const response = await supabaseRequest(`/rest/v1/products?id=eq.${encodeURIComponent(id)}`, token, { method: "DELETE" });
    if (!response.ok) throw new Error("Não foi possível excluir o produto.");
    return { ok: true };
  });
