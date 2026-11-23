export type Perfume = {
  id: string;
  name: string;
  family: string;
  notes: string[];
  description: string;
  size: string;
  tone: "citrus" | "amber";
  liquid: string;
  ingredient: string;
};

// The current scents are previews. Replace these entries when the catalog arrives.
export const perfumes: Perfume[] = [
  {
    id: "lavender-citrus", name: "Lavender Citrus", family: "Bright · Aromatic",
    notes: ["Lavender", "Citrus"], description: "A bright citrus lift softened by lavender.",
    size: "50 ml", tone: "citrus", liquid: "#eee6b8", ingredient: "/images/mandarin.webp",
  },
  {
    id: "amber-vanilla", name: "Amber Vanilla", family: "Warm · Soft",
    notes: ["Amber", "Vanilla"], description: "Warm amber with a soft vanilla finish.",
    size: "50 ml", tone: "amber", liquid: "#d99a4e", ingredient: "/images/raw-amber.webp",
  },
];
