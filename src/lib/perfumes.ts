import fumacaNegra from "@/assets/fumaca-negra.jpg";
import nevoaJasmim from "@/assets/nevoa-jasmim.jpg";
import solSicilia from "@/assets/sol-sicilia.jpg";

export type OlfactoryFamily = "Todos" | "Amadeirado" | "Cítrico" | "Floral";

export interface Perfume {
  id: string;
  name: string;
  brand: string;
  family: Exclude<OlfactoryFamily, "Todos">;
  concentration: "EDP" | "Parfum";
  volumeMl: number;
  price: number;
  stock: number;
  description: string;
  notes: { top: string; heart: string; base: string };
  image: string;
  imageWidth: number;
  imageHeight: number;
}

export const perfumes: Perfume[] = [
  {
    id: "fumaca-negra",
    name: "Fumaça Negra",
    brand: "AURUM",
    family: "Amadeirado",
    concentration: "EDP",
    volumeMl: 50,
    price: 489,
    stock: 8,
    description: "Incenso, vetiver e couro defumado.",
    notes: {
      top: "Incenso, pimenta preta, cardamomo",
      heart: "Vetiver, couro defumado, rosa negra",
      base: "Âmbar, baunilha, sândalo",
    },
    image: fumacaNegra,
    imageWidth: 752,
    imageHeight: 880,
  },
  {
    id: "sol-sicilia",
    name: "Sol de Sicília",
    brand: "AURUM",
    family: "Cítrico",
    concentration: "EDP",
    volumeMl: 75,
    price: 359,
    stock: 14,
    description: "Bergamota, neroli e flor de laranjeira.",
    notes: {
      top: "Bergamota, limão-siciliano, mandarina",
      heart: "Neroli, flor de laranjeira, petitgrain",
      base: "Cedro claro, musk, ambreta",
    },
    image: solSicilia,
    imageWidth: 752,
    imageHeight: 880,
  },
  {
    id: "nevoa-jasmim",
    name: "Névoa de Jasmim",
    brand: "AURUM",
    family: "Floral",
    concentration: "Parfum",
    volumeMl: 50,
    price: 429,
    stock: 2,
    description: "Jasmim Sambac, gardênia e almíscar branco.",
    notes: {
      top: "Pera branca, folhas de violeta",
      heart: "Jasmim Sambac, gardênia, magnólia",
      base: "Almíscar branco, sândalo, âmbar",
    },
    image: nevoaJasmim,
    imageWidth: 752,
    imageHeight: 880,
  },
];

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}