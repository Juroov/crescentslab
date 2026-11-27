import { acquaDiGio, leMaleElixir } from "./perfume-catalog";

export type Perfume = {
  id: string;
  name: string;
  notes: string[];
  size: string;
  tone: "citrus" | "amber";
  liquid: string;
  ingredient: string;
};

export const featuredPerfumes: Perfume[] = [
  {
    id: acquaDiGio.id, name: acquaDiGio.name, notes: ["Bergamot", "Sea notes"],
    size: "50 ml", tone: "citrus", liquid: "#eee6b8", ingredient: "/images/mandarin.webp",
  },
  {
    id: leMaleElixir.id, name: leMaleElixir.name, notes: ["Vanilla", "Amber"],
    size: "50 ml", tone: "amber", liquid: "#d99a4e", ingredient: "/images/raw-amber.webp",
  },
];
