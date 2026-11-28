import { acquaDiGio, delinaExclusif, leMaleElixir, perfumeNoteStages, type CatalogPerfume } from "./perfume-catalog";

export const bottleVolume = "50ml";

export type Perfume = {
  id: string;
  name: string;
  notes: string[];
  size: string;
  tone: "clear" | "amber";
  liquid: string;
};

export const notePositions = ["distant", "left", "right", "lower"] as const;

const artwork = {
  Bergamot: "bergamot",
  Orange: "orange",
  Rosemary: "rosemary",
  Cedar: "cedar",
  Lavender: "lavender",
  Mint: "mint",
  Vanilla: "vanilla",
  "Tonka bean": "tonka-bean",
  Lychee: "lychee",
  Pear: "pear",
  Rose: "rose",
} as const;

type IllustratedNote = keyof typeof artwork;

function featured(
  reference: CatalogPerfume,
  tone: Perfume["tone"],
  liquid: string,
  notes: Readonly<Record<(typeof notePositions)[number], IllustratedNote>>,
) {
  const referenceNotes = new Set(Object.values(reference.notes).flatMap((row) => row.toLowerCase().split(", ")));
  const ingredients = notePositions.map((position) => {
    const note = notes[position];
    if (!referenceNotes.has(note.toLowerCase())) {
      throw new Error(`${note} is missing from the scent notes for ${reference.name}.`);
    }
    return { note, src: `/images/showcase/${artwork[note]}.webp` };
  });

  return {
    id: reference.id,
    name: reference.name,
    notes: [notes.left, notes.right],
    size: bottleVolume,
    tone,
    liquid,
    ingredients,
  };
}

export const featuredPerfumes = [
  featured(acquaDiGio, "clear", "#eee6b8", {
    distant: "Rosemary", left: "Orange", right: "Bergamot", lower: "Cedar",
  }),
  featured(leMaleElixir, "amber", "#d99a4e", {
    distant: "Mint", left: "Lavender", right: "Vanilla", lower: "Tonka bean",
  }),
  featured(delinaExclusif, "clear", "#eee6b8", {
    distant: "Pear", left: "Lychee", right: "Rose", lower: "Vanilla",
  }),
];

export function bottleLabel({ id, name, notes }: CatalogPerfume) {
  return featuredPerfumes.find((perfume) => perfume.id === id) ?? {
    name,
    notes: perfumeNoteStages.map((stage) => notes[stage.id].split(", ", 1)[0]),
    size: bottleVolume,
  };
}
