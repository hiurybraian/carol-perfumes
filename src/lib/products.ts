export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  sizeLabel: string;
  price: number;
  stock: number;
  description: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}
