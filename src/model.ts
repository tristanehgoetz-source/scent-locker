import { z } from "zod";
export const fahren = "dior-fahrenheit-toilette";
export const starters = [fahren, "rococo", "gold", "escada"];
export const occasions = [
  "Everyday",
  "Work",
  "Date night",
  "Evening",
  "Formal",
  "Outdoors",
  "Relaxing",
];
export const levels = ["Balanced", "Subtle", "Bold"];
export const settings = ["Anywhere", "Indoors", "Outdoors"];
export const categories = ["Men", "Unisex", "Women"] as const;
const string = z.string(),
  id = string
    .trim()
    .min(1)
    .max(200)
    .regex(/^[a-zA-Z0-9_-]+$/)
    .refine((v) => !(v in Object.prototype) && v !== "prototype");
const positive = z.number().positive().optional(),
  count = z.number().int().nonnegative().optional(),
  rating = z.number().int().min(1).max(5).optional(),
  num = z.number().nonnegative().optional();
const date = z.iso.date(),
  time = z.iso.datetime({ local: true });
const product = z.object({
  id,
  name: string.trim().min(1),
  brand: string.trim().min(1),
  type: string,
  gender: z.enum([...categories, "Unknown"]),
  year: z.number().int().optional(),
  family: string,
  accords: string.array(),
  notes: string.array(),
  top: string.array(),
  heart: string.array(),
  base: string.array(),
  description: string,
  seasons: string.array(),
  times: string.array(),
  perfumer: string,
  source: z.url({ protocol: /^https$/ }).optional(),
  official: z.url({ protocol: /^https$/ }).optional(),
  reference: z.url({ protocol: /^https$/ }).optional(),
  performance: string.optional(),
});
const item = z.object({
  p: product,
  owned: z.boolean(),
  photo: z
    .string()
    .max(600000)
    .regex(/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+\/]+=*$/)
    .optional(),
  added: time.optional(),
  fav: z.boolean().default(false),
  wish: z.boolean().default(false),
  edited: z.boolean().optional(),
  interest: rating,
  rating,
  memo: string.optional(),
  size: positive,
  remaining: num,
  purchase: date.optional(),
  price: num,
  currency: z.enum(["CAD", "USD", "EUR", "GBP", "AUD"]).optional(),
  gift: z.boolean().optional(),
  perMl: positive,
  prior: count,
});
const wear = z.object({
  id,
  f: id,
  at: time,
  occasion: string.optional(),
  weather: string.optional(),
  temp: z.number().optional(),
  sprays: count,
  method: string.optional(),
  enjoy: rating,
  hours: num,
  projection: string.optional(),
  compliments: count,
  memo: string.optional(),
});
const trial = z.object({
  id,
  f: id,
  at: time,
  second: id.optional(),
  sprays: count,
  other: count,
  rating,
  memo: string.optional(),
  surface: string.optional(),
  spot: string.optional(),
  temp: z.number().optional(),
  place: string.optional(),
  hours: num,
});
const prefs = z.object({
  groups: z.enum(categories).array(),
  rotate: z.boolean(),
  unit: z.enum(["C", "F"]),
  currency: z.enum(["CAD", "USD", "EUR", "GBP", "AUD"]),
  budget: num,
  place: z.enum(settings),
  intensity: z.enum(levels),
  occasion: z.enum(occasions),
  city: string,
  coords: z
    .tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)])
    .optional(),
  temp: z.number().optional(),
  weather: string,
  contrast: z.boolean(),
});
const schema = z.object({
  version: z.literal(1),
  items: z.record(id, item),
  wears: wear.array(),
  trials: trial.array(),
  tastes: z.record(
    string,
    z.object({ pref: z.enum(["Like", "Neutral", "Dislike"]), memo: string }),
  ),
  prefs,
});
export type P = z.infer<typeof product>;
export type Item = z.infer<typeof item>;
export type Wear = z.infer<typeof wear>;
export type Prefs = z.infer<typeof prefs>;
export type Trial = z.infer<typeof trial>;
export type Data = z.infer<typeof schema>;
export function validate(input: unknown) {
  const data = schema.parse(input);
  for (const [key, i] of Object.entries(data.items))
    if (
      i.p.id !== key ||
      (i.size && i.remaining != null && i.remaining > i.size)
    )
      throw Error("Invalid bottle");
  for (const list of [data.wears, data.trials]) {
    const seen = new Set<string>();
    for (const v of list) {
      if (
        seen.has(v.id) ||
        !data.items[v.f] ||
        ("second" in v &&
          v.second &&
          (!data.items[v.second] || v.second === v.f))
      )
        throw Error("Invalid record");
      seen.add(v.id);
    }
  }
  return data;
}
export const now = (d = new Date()) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
export const uid = () => crypto.randomUUID();
export function initial(products: Map<string, P>): Data {
  return validate({
    version: 1,
    items: Object.fromEntries(
      starters.map((k) => [
        k,
        { p: products.get(k), owned: true, fav: k === fahren, added: now() },
      ]),
    ),
    wears: [],
    trials: [],
    tastes: {},
    prefs: {
      groups: ["Men", "Unisex"],
      rotate: false,
      unit: "C",
      currency: "CAD",
      place: settings[0],
      intensity: levels[0],
      occasion: occasions[0],
      city: "",
      weather: "",
      contrast: false,
    },
  });
}
