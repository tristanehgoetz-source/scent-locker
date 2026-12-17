import { type P, fahren } from "./model";
const ref = "https://www.parfumo.com/Perfumes/";
export const dior = {
  id: fahren,
  year: 1988,
  gender: "Men",
  reference: ref + "Dior/Fahrenheit_Eau_de_Toilette",
  official:
    "https://www.dior.com/en_us/beauty/products/fahrenheit-eau-de-toilette-Y0066001.html",
} as const;
export const blank: P = {
  id: "",
  brand: "",
  name: "",
  type: "",
  gender: "Unknown",
  family: "",
  accords: [],
  notes: [],
  top: [],
  heart: [],
  base: [],
  times: [],
  seasons: [],
  description: "",
  perfumer: "",
};
export const editions: P[] = [
  {
    ...blank,
    id: "rococo",
    brand: "JOOP!",
    name: "Rococo for Men",
    type: "Eau de Toilette",
    gender: "Men",
    year: 2002,
    family: "Woody",
    accords: ["spicy", "woody", "fresh"],
    description:
      "Pepper and ginger give way to white freesia and a woody mahogany base.",
    top: ["Ginger", "Black Pepper", "Ivy"],
    heart: ["Davana", "Freesia", "Juniper Berry"],
    base: ["Mahogany", "Ambergris", "Styrax"],
    performance: "Moderate longevity and sillage according to FragranceX.",
    reference: ref + "Joop/Rococo_for_Men_Eau_de_Toilette",
    source: "https://www.fragrancex.com/products/joop/joop-rococo-cologne",
  },
  {
    ...blank,
    id: "gold",
    brand: "Dolce & Gabbana",
    name: "The One for Men Gold",
    type: "Eau de Parfum Intense",
    gender: "Men",
    family: "Woody",
    accords: ["woody", "spicy"],
    notes: ["Bergamot", "Clary Sage", "Patchouli"],
    description:
      "A woody, spicy composition built around bergamot, clary sage and patchouli.",
    official:
      "https://www.dolcegabbana.com/en-us/beauty/perfumes-for-him/the-one-for-men/the-one-for-men-gold-eau-de-parfum-intense---VT00LRVT0009V000.html",
    reference: ref + "Dolce_Gabbana/the-one-for-men-gold",
  },
  {
    ...blank,
    id: "escada",
    brand: "Escada",
    name: "Pour Homme",
    type: "Après Rasage",
    gender: "Men",
    description:
      "An aftershave for the grooming ritual after shaving. The notes of this particular format are unverified.",
    reference: ref + "Escada/Escada_pour_Homme_Apres_Rasage",
    source: "https://www.fragrancex.com/products/escada/escada-cologne",
  },
];
