export const WHATSAPP_NUMBER = "5538999152538";
export const INSTAGRAM_HANDLE = "_carol_viana__";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

export function whatsappUrl(message: string, number = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
