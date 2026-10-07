import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "@/server/supabase";

const detailsSchema = z.object({
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1).max(100),
  category: z.string().trim().min(2).max(100),
  sizeLabel: z.string().trim().max(80),
  price: z.number().nonnegative().max(100000),
  stock: z.number().int().nonnegative().max(100000),
});

export type DescriptionDetails = z.infer<typeof detailsSchema>;

export const generateDescriptionFn = createServerFn({ method: "POST" })
  .validator((data: DescriptionDetails) => detailsSchema.parse(data))
  .handler(async ({ data }) => {
    await requireAdmin();
    const key = process.env["LOVABLE_API_KEY"];
    if (!key)
      throw new Error(
        "A IA ainda não está disponível neste projeto. Ative o conector de IA da Lovable.",
      );

    let response: Response;
    try {
      response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3.7-flash",
          max_tokens: 230,
          messages: [
            {
              role: "system",
              content:
                "Você escreve descrições curtas e elegantes, em português do Brasil, para a vitrine de uma consultora independente Mary Kay. Crie um único parágrafo de 45 a 75 palavras, atraente para o público feminino, natural e acolhedor. Use apenas os dados informados. Não invente fragrâncias, ingredientes, benefícios clínicos, promoções ou avaliações. Não use emojis, hashtags, aspas, títulos nem Markdown. Evite repetir o preço, pois ele já aparece ao lado do produto.",
            },
            {
              role: "user",
              content: `Nome: ${data.name}\nMarca: ${data.brand}\nCategoria: ${data.category}\nApresentação: ${data.sizeLabel || "não informada"}\nPreço: R$ ${data.price.toFixed(2)}\nEstoque: ${data.stock} unidade(s)`,
            },
          ],
        }),
        signal: AbortSignal.timeout(30000),
      });
    } catch {
      throw new Error("A IA não respondeu agora. Tente novamente em instantes.");
    }

    if (response.status === 402)
      throw new Error(
        "Os créditos de IA da Lovable acabaram. Você ainda pode escrever a descrição manualmente.",
      );
    if (response.status === 429)
      throw new Error("A IA está ocupada. Tente novamente em instantes.");
    if (!response.ok) throw new Error("Não foi possível gerar a descrição agora.");
    const result = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    const description = result.choices?.[0]?.message?.content?.trim().replace(/^["']|["']$/g, "");
    if (!description) throw new Error("A IA não retornou uma descrição. Tente novamente.");
    return { description: description.slice(0, 1000) };
  });
