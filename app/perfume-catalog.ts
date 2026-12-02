type NotePyramid = Readonly<Record<"top" | "heart" | "base", string>>;

export const perfumeNoteStages = [
  { id: "top", label: "Top notes" },
  { id: "heart", label: "Middle notes" },
  { id: "base", label: "Base notes" },
] as const;

export type CatalogPerfume = {
  id: string;
  name: string;
  house: string;
  notes: NotePyramid;
  accords: readonly string[];
  noteArtwork?: string;
};

type CatalogChapter = {
  id: string;
  title: string;
  perfumes: readonly CatalogPerfume[];
};

function perfume(id: string, name: string, house: string, top: string, heart: string, base: string, accords: readonly string[]): CatalogPerfume {
  return {
    id, name, house, notes: { top, heart, base }, accords,
    noteArtwork: `/images/notes/${id}.webp`,
  };
}

// The scent pyramids are transcribed from the illustrated Crescents Lab reference panels.
// The accords summarize the listed notes, except where the reference supplies an accord list.
export const acquaDiGio = perfume("acqua-di-gio", "Acqua di Giò", "Giorgio Armani", "Bergamot, lemon, lime, orange, jasmine", "Sea notes, rosemary, coriander, persimmon", "Cedar, patchouli, musk, amber", ["Citrus", "Aquatic", "Aromatic", "Woody"]);
export const leMaleElixir = perfume("le-male-elixir", "Le Male Elixir", "Jean Paul Gaultier", "Lavender, mint", "Vanilla, amber", "Honey, tonka bean, tobacco", ["Vanilla", "Sweet", "Amber", "Aromatic", "Tobacco"]);
export const delinaExclusif = perfume("delina-exclusif", "Delina Exclusif", "Parfums de Marly", "Lychee, pear, bergamot", "Rose, agarwood, incense", "Vanilla, amber, woods", ["Rose", "Fruity", "Oud", "Amber", "Vanilla"]);

export const catalogChapters: readonly CatalogChapter[] = [
  {
    id: "for-men", title: "For men",
    perfumes: [
      acquaDiGio,
      perfume("bleu-de-chanel", "Bleu de Chanel", "Chanel", "Lemon zest, bergamot, mint", "Lavender, pineapple, green notes", "Sandalwood, cedar, amber", ["Citrus", "Woody", "Aromatic", "Fresh"]),
      perfume("dior-sauvage", "Dior Sauvage", "Christian Dior", "Bergamot, pepper", "Sichuan pepper, lavender, pink pepper", "Cedar, labdanum", ["Fresh spicy", "Aromatic", "Citrus", "Woody"]),
      perfume("creed-aventus", "Creed Aventus", "The House of Creed", "Pineapple, bergamot, blackcurrant, apple", "Birch, patchouli, jasmine, rose", "Musk, oakmoss, ambergris, vanilla", ["Fruity", "Woody", "Smoky", "Mossy", "Musky"]),
      perfume("bad-boy-cobalt", "Bad Boy Cobalt", "Carolina Herrera", "Pink pepper, lavender", "Plum, geranium", "Vetiver, truffle, cedar, oak", ["Woody", "Fruity", "Aromatic", "Earthy"]),
      perfume("eclat-pour-homme", "Éclat d’Arpège Pour Homme", "Lanvin", "Bergamot, lemon, juniper berries", "Lavender, rosemary, geranium", "Cedar, sandalwood, musk", ["Citrus", "Aromatic", "Woody", "Musky"]),
      perfume("lacoste-white", "Lacoste White", "Lacoste", "Grapefruit, rosemary, cardamom", "Ylang-ylang, tuberose", "Suede, cedar, leather, vetiver", ["Citrus", "Woody", "White floral", "Aromatic", "Leather"]),
      leMaleElixir,
      perfume("lv-imagination", "LV Imagination", "Louis Vuitton", "Bergamot, Sicilian orange, lemon", "Ginger, cinnamon, Tunisian neroli", "Chinese black tea, olibanum", ["Citrus", "Fresh spicy", "Aromatic", "Tea"]),
      perfume("one-million", "1 Million", "Paco Rabanne", "Mandarin, grapefruit, mint", "Cinnamon, rose", "Amber, leather, woods", ["Warm spicy", "Sweet", "Amber", "Citrus", "Leather"]),
      perfume("ultra-male", "Ultra Male", "Jean Paul Gaultier", "Pear, lavender, mint, bergamot, lemon", "Cinnamon, caraway, clary sage", "Vanilla, amber, cedar", ["Sweet", "Fruity", "Vanilla", "Aromatic", "Amber"]),
      perfume("stronger-with-you-intensely", "Stronger With You Intensely", "Emporio Armani", "Pink pepper, juniper, violet", "Lavender, toffee, cinnamon, sage", "Vanilla, tonka bean, amber, suede", ["Sweet", "Vanilla", "Amber", "Warm spicy", "Aromatic"]),
      perfume("versace-eros", "Versace Eros", "Versace", "Mint, lemon", "Green apple, geranium", "Tonka bean, amber", ["Aromatic", "Fresh", "Fruity", "Citrus", "Amber"]),
      perfume("ysl-y-edp", "Y Eau de Parfum", "Yves Saint Laurent", "Apple, ginger, bergamot", "Sage, juniper berries, geranium", "Amber, tonka bean, cedar", ["Aromatic", "Woody", "Fruity", "Fresh spicy", "Amber"]),
    ],
  },
  {
    id: "for-women", title: "For women",
    perfumes: [
      perfume("ariana-grande-cloud", "Ariana Grande Cloud", "Ariana Grande", "Lavender, pear, bergamot", "Whipped cream, coconut, vanilla orchid", "Musk, woods", ["Sweet", "Lactonic", "Coconut", "Vanilla", "Musky"]),
      perfume("miss-dior-blooming-bouquet", "Miss Dior Blooming Bouquet", "Christian Dior", "Sweet pea, bergamot", "Peony, rose", "White musk", ["Floral", "Rose", "Fresh", "Musky"]),
      perfume("burberry-goddess", "Burberry Goddess", "Burberry", "Vanilla, lavender, ginger", "Vanilla, cacao, tonka nuance", "Vanilla, cocoa, woody musk", ["Vanilla", "Sweet", "Aromatic", "Warm spicy"]),
      perfume("good-girl", "Good Girl", "Carolina Herrera", "Almond, coffee, bergamot, lemon", "Tuberose, jasmine, rose", "Tonka bean, cacao, vanilla, sandalwood", ["White floral", "Sweet", "Warm spicy", "Vanilla", "Cacao"]),
      delinaExclusif,
      perfume("dolce-gabbana-light-blue", "Light Blue", "Dolce & Gabbana", "Lemon, apple, cedar, bellflower", "Bamboo, jasmine, white rose", "Musk, amber, cedarwood", ["Citrus", "Woody", "Fresh", "Fruity"]),
      perfume("eclat-darpege", "Éclat d’Arpège", "Lanvin", "Lemon, green lilac, peach blossom", "Wisteria, green tea, red peony", "Cedarwood, musk, amber", ["Floral", "Green", "Fresh", "Musky"]),
      perfume("katy-perry-meow", "Katy Perry Meow", "Katy Perry", "Pear, tangerine, jasmine", "Honeysuckle, lily of the valley", "Vanilla, amber, sandalwood", ["Sweet", "Vanilla", "Fruity", "White floral"]),
      perfume("ysl-libre", "Libre", "Yves Saint Laurent", "Lavender, mandarin orange, blackcurrant", "Orange, jasmine, lavender", "Vanilla, amber, cedarwood", ["White floral", "Aromatic", "Vanilla", "Citrus", "Amber"]),
    ],
  },
  {
    id: "unisex", title: "Unisex",
    perfumes: [
      {
        id: "blue-talisman", name: "Blue Talisman", house: "Ex Nihilo",
        notes: { top: "Pear, bergamot, mandarin orange, ginger", heart: "Orange blossom", base: "Musk, cedar" },
        accords: ["Fruity", "Sweet", "Musky", "Woody", "Fresh spicy", "White floral", "Fresh", "Powdery", "Oud"],
      },
      perfume("baccarat-rouge-540", "Baccarat Rouge 540", "Maison Francis Kurkdjian", "Saffron, jasmine", "Amber", "Woods, cedar", ["Amber", "Woody", "Warm spicy", "White floral"]),
      perfume("santal-33", "Santal 33", "Le Labo", "Violet accord, cardamom", "Iris, sandalwood", "Papyrus, cedar", ["Woody", "Powdery", "Warm spicy", "Violet"]),
      perfume("valentino-born-in-roma-intense", "Valentino Born in Roma Intense", "Valentino", "Blackcurrant, bergamot, pink pepper", "Jasmine, tuberose, orchid", "Vanilla, amber", ["Vanilla", "Amber", "White floral", "Fruity"]),
      perfume("gentle-fluidity-silver", "Gentle Fluidity Silver", "Maison Francis Kurkdjian", "Juniper berries, nutmeg, bergamot", "Coriander", "Musk, amber, vanilla, woods", ["Aromatic", "Fresh spicy", "Woody", "Musky", "Amber"]),
      perfume("lv-afternoon-swim", "LV Afternoon Swim", "Louis Vuitton", "Sicilian orange, mandarin, bergamot", "Ginger", "Ambergris, musk, woody notes", ["Citrus", "Fresh", "Fresh spicy", "Musky"]),
    ],
  },
  {
    id: "jo-malone", title: "Jo Malone",
    perfumes: [
      perfume("english-pear-and-freesia", "English Pear & Freesia", "Jo Malone", "Pear, melon, bergamot, lemon", "Freesia, rose, lily of the valley", "Patchouli, musk, amber, woods", ["Fruity", "Floral", "Fresh", "Musky"]),
      perfume("peony-and-blush-suede", "Peony & Blush Suede", "Jo Malone", "Red apple, bergamot, lemon, blackcurrant", "Peony, rose, jasmine, carnation", "Suede, musk, amber, woods", ["Floral", "Rose", "Fruity", "Leather"]),
      perfume("wood-sage-and-sea-salt", "Wood Sage & Sea Salt", "Jo Malone", "Bergamot, red algae, grapefruit", "Sea salt, sage, lavender, rose", "Musk, cedarwood, amber", ["Marine", "Aromatic", "Salty", "Woody"]),
    ],
  },
];

export const perfumeCount = catalogChapters.reduce((count, chapter) => count + chapter.perfumes.length, 0);
