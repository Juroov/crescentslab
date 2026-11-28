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
};

type CatalogChapter = {
  id: string;
  title: string;
  perfumes: readonly CatalogPerfume[];
};

function perfume(id: string, name: string, house: string, top: string, heart: string, base: string): CatalogPerfume {
  return { id, name, house, notes: { top, heart, base } };
}

// The scent pyramids are transcribed from the illustrated Crescents Lab reference panels.
export const acquaDiGio = perfume("acqua-di-gio", "Acqua di Giò", "Giorgio Armani", "Bergamot, lemon, lime, orange, jasmine", "Sea notes, rosemary, coriander, persimmon", "Cedar, patchouli, musk, amber");
export const leMaleElixir = perfume("le-male-elixir", "Le Male Elixir", "Jean Paul Gaultier", "Lavender, mint", "Vanilla, amber", "Honey, tonka bean, tobacco");
export const delinaExclusif = perfume("delina-exclusif", "Delina Exclusif", "Parfums de Marly", "Lychee, pear, bergamot", "Rose, agarwood, incense", "Vanilla, amber, woods");

export const catalogChapters: readonly CatalogChapter[] = [
  {
    id: "for-men", title: "For men",
    perfumes: [
      acquaDiGio,
      perfume("bleu-de-chanel", "Bleu de Chanel", "Chanel", "Lemon zest, bergamot, mint", "Lavender, pineapple, green notes", "Sandalwood, cedar, amber"),
      perfume("dior-sauvage", "Dior Sauvage", "Christian Dior", "Bergamot, pepper", "Sichuan pepper, lavender, pink pepper", "Cedar, labdanum"),
      perfume("creed-aventus", "Creed Aventus", "The House of Creed", "Pineapple, bergamot, blackcurrant, apple", "Birch, patchouli, jasmine, rose", "Musk, oakmoss, ambergris, vanilla"),
      perfume("bad-boy-cobalt", "Bad Boy Cobalt", "Carolina Herrera", "Pink pepper, lavender", "Plum, geranium", "Vetiver, truffle, cedar, oak"),
      perfume("eclat-pour-homme", "Éclat d’Arpège Pour Homme", "Lanvin", "Bergamot, lemon, juniper berries", "Lavender, rosemary, geranium", "Cedar, sandalwood, musk"),
      perfume("lacoste-white", "Lacoste White", "Lacoste", "Grapefruit, rosemary, cardamom", "Ylang-ylang, tuberose", "Suede, cedar, leather, vetiver"),
      leMaleElixir,
      perfume("lv-imagination", "LV Imagination", "Louis Vuitton", "Bergamot, Sicilian orange, lemon", "Ginger, cinnamon, Tunisian neroli", "Chinese black tea, olibanum"),
      perfume("one-million", "1 Million", "Paco Rabanne", "Mandarin, grapefruit, mint", "Cinnamon, rose", "Amber, leather, woods"),
      perfume("ultra-male", "Ultra Male", "Jean Paul Gaultier", "Pear, lavender, mint, bergamot, lemon", "Cinnamon, caraway, clary sage", "Vanilla, amber, cedar"),
      perfume("stronger-with-you-intensely", "Stronger With You Intensely", "Emporio Armani", "Pink pepper, juniper, violet", "Lavender, toffee, cinnamon, sage", "Vanilla, tonka bean, amber, suede"),
      perfume("versace-eros", "Versace Eros", "Versace", "Mint, lemon", "Green apple, geranium", "Tonka bean, amber"),
      perfume("ysl-y-edp", "Y Eau de Parfum", "Yves Saint Laurent", "Apple, ginger, bergamot", "Sage, juniper berries, geranium", "Amber, tonka bean, cedar"),
    ],
  },
  {
    id: "for-women", title: "For women",
    perfumes: [
      perfume("ariana-grande-cloud", "Ariana Grande Cloud", "Ariana Grande", "Lavender, pear, bergamot", "Whipped cream, coconut, vanilla orchid", "Musk, woods"),
      perfume("miss-dior-blooming-bouquet", "Miss Dior Blooming Bouquet", "Christian Dior", "Sweet pea, bergamot", "Peony, rose", "White musk"),
      perfume("burberry-goddess", "Burberry Goddess", "Burberry", "Vanilla, lavender, ginger", "Vanilla, cacao, tonka nuance", "Vanilla, cocoa, woody musk"),
      perfume("good-girl", "Good Girl", "Carolina Herrera", "Almond, coffee, bergamot, lemon", "Tuberose, jasmine, rose", "Tonka bean, cacao, vanilla, sandalwood"),
      delinaExclusif,
      perfume("dolce-gabbana-light-blue", "Light Blue", "Dolce & Gabbana", "Lemon, apple, cedar, bellflower", "Bamboo, jasmine, white rose", "Musk, amber, cedarwood"),
      perfume("eclat-darpege", "Éclat d’Arpège", "Lanvin", "Lemon, green lilac, peach blossom", "Wisteria, green tea, red peony", "Cedarwood, musk, amber"),
      perfume("katy-perry-meow", "Katy Perry Meow", "Katy Perry", "Pear, tangerine, jasmine", "Honeysuckle, lily of the valley", "Vanilla, amber, sandalwood"),
      perfume("ysl-libre", "Libre", "Yves Saint Laurent", "Lavender, mandarin orange, blackcurrant", "Orange, jasmine, lavender", "Vanilla, amber, cedarwood"),
    ],
  },
  {
    id: "unisex", title: "Unisex",
    perfumes: [
      perfume("baccarat-rouge-540", "Baccarat Rouge 540", "Maison Francis Kurkdjian", "Saffron, jasmine", "Amber", "Woods, cedar"),
      perfume("santal-33", "Santal 33", "Le Labo", "Violet accord, cardamom", "Iris, sandalwood", "Papyrus, cedar"),
      perfume("valentino-born-in-roma-intense", "Valentino Born in Roma Intense", "Valentino", "Blackcurrant, bergamot, pink pepper", "Jasmine, tuberose, orchid", "Vanilla, amber"),
      perfume("gentle-fluidity-silver", "Gentle Fluidity Silver", "Maison Francis Kurkdjian", "Juniper berries, nutmeg, bergamot", "Coriander", "Musk, amber, vanilla, woods"),
      perfume("lv-afternoon-swim", "LV Afternoon Swim", "Louis Vuitton", "Sicilian orange, mandarin, bergamot", "Ginger", "Ambergris, musk, woody notes"),
    ],
  },
  {
    id: "jo-malone", title: "Jo Malone",
    perfumes: [
      perfume("english-pear-and-freesia", "English Pear & Freesia", "Jo Malone", "Pear, melon, bergamot, lemon", "Freesia, rose, lily of the valley", "Patchouli, musk, amber, woods"),
      perfume("peony-and-blush-suede", "Peony & Blush Suede", "Jo Malone", "Red apple, bergamot, lemon, blackcurrant", "Peony, rose, jasmine, carnation", "Suede, musk, amber, woods"),
      perfume("wood-sage-and-sea-salt", "Wood Sage & Sea Salt", "Jo Malone", "Bergamot, red algae, grapefruit", "Sea salt, sage, lavender, rose", "Musk, cedarwood, amber"),
    ],
  },
];

export const perfumeCount = catalogChapters.reduce((count, chapter) => count + chapter.perfumes.length, 0);
