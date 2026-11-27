import { acquaDiGio, leMaleElixir } from "./perfume-catalog";

export const bottleVolume = "50ml";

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
    size: bottleVolume, tone: "citrus", liquid: "#eee6b8", ingredient: "/images/mandarin.webp",
  },
  {
    id: leMaleElixir.id, name: leMaleElixir.name, notes: ["Vanilla", "Amber"],
    size: bottleVolume, tone: "amber", liquid: "#d99a4e", ingredient: "/images/raw-amber.webp",
  },
];
