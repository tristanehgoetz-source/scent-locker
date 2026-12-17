import records from "./catalog.json" with { type: "json" };
import materials from "./materials.json" with { type: "json" };
import { editions, dior } from "./editions";
import { type P, fahren } from "./model";
export const norm = (s: string) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export const key = (s: string) => norm(s).replaceAll(" ", "");
export const material = (n: string) =>
  Object.hasOwn(materials, key(n))
    ? (materials as Record<string, string[]>)[key(n)]
    : undefined;
export const after = (p: P) => /rasage|after[\s-]*shave/i.test(p.type);
const groups: Record<string, P["gender"]> = {};
function classify(g: P["gender"], ids: string) {
  ids.split(" ").forEach((id) => (groups[id] = g));
}
classify(
  "Men",
  "creed-aventus creed-absolu-aventus dior-fahrenheit-parfum dior-eau-sauvage dior-dior-homme-intense dior-dior-homme-sport dior-dior-homme-parfum dior-homme dior-homme-cologne dior-sauvage-eau-de-parfum dior-sauvage-eau-de-toilette dior-sauvage-parfum dior-sauvage-elixir hermes-terre-dhermes-eau-intense-vetiver armani-acqua-di-gio armani-acqua-di-gio-eau-de-toilette armani-acqua-di-gio-parfum armani-armani-code armani-armani-code-parfum armani-armani-code-eau-de-toilette dolce-gabbana-the-one-for-men-eau-de-parfum versace-eros-eau-de-parfum versace-eros-eau-de-toilette versace-eros-parfum ysl-la-nuit-de-lhomme viktor-rolf-spicebomb-extreme tom-ford-grey-vetiver",
);
classify(
  "Women",
  "ysl-libre ysl-black-opium ysl-black-opium-intense ysl-black-opium-le-parfum guerlain-shalimar creed-aventus-for-her armani-acqua-di-gioia carolina-herrera-good-girl-blush carolina-herrera-very-good-girl",
);
classify(
  "Unisex",
  "calvin-klein-ck-one-toilette tom-ford-oud-wood tom-ford-tobacco-vanille tom-ford-lost-cherry tom-ford-soleil-blanc tom-ford-neroli-portofino tom-ford-tuscan-leather tom-ford-ombre-leather tom-ford-bitter-peach tom-ford-noir-de-noir le-labo-santal-33 le-labo-another-13 le-labo-the-noir-29 le-labo-the-matcha-26 byredo-gypsy-water byredo-bal-dafrique byredo-mojave-ghost byredo-super-cedar byredo-black-saffron byredo-blanche byredo-bibliotheque byredo-sundazed jo-malone-wood-sage-and-sea-salt jo-malone-blackberry-and-bay",
);
const all: P[] = [
  ...records.map((r) => ({
    ...r,
    gender: groups[r.id] || "Unknown",
    ...(r.id === fahren ? dior : {}),
  })),
  ...editions,
];
export const catalog = new Map(
  all.map((p) => {
    p.notes = Array.from(
      new Set([...p.notes, ...p.top, ...p.heart, ...p.base]),
    );
    return [p.id, p];
  }),
);
