import { createServerFn } from "@tanstack/react-start";
import { config, requireAdmin, supabaseRequest } from "@/server/supabase";

const maxImageSize = 5 * 1024 * 1024;
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function matchesImageSignature(bytes: Uint8Array, mime: string) {
  if (mime === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === "image/png")
    return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte);
  if (mime === "image/webp")
    return (
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  return false;
}

export const uploadProductImageFn = createServerFn({ method: "POST" })
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Selecione uma foto para enviar.");
    return data;
  })
  .handler(async ({ data }) => {
    const { token, user } = await requireAdmin();
    const file = data.get("image");
    if (!(file instanceof Blob)) throw new Error("Selecione uma foto para enviar.");
    if (!extensions[file.type]) throw new Error("Use uma foto JPG, PNG ou WebP.");
    if (!file.size || file.size > maxImageSize) throw new Error("A foto deve ter até 5 MB.");

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!matchesImageSignature(bytes, file.type))
      throw new Error("O arquivo não é uma imagem válida.");

    const path = `${user.id}/${crypto.randomUUID()}.${extensions[file.type]}`;
    const response = await supabaseRequest(`/storage/v1/object/product-images/${path}`, token, {
      method: "POST",
      body: new Blob([bytes], { type: file.type }),
      headers: { "Content-Type": file.type, "x-upsert": "false" },
    });
    if (!response.ok) throw new Error("Não foi possível enviar a foto. Tente novamente.");

    const settings = config();
    if (!settings) throw new Error("Armazenamento indisponível.");
    return { url: `${settings.url}/storage/v1/object/public/product-images/${path}` };
  });
