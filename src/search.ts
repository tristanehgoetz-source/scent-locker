import { type P } from "./model";
import { norm } from "./library";
import { mood, similar } from "./engine";
const terms: Record<string, string> = {
  fresh: "fresh citrus citrusy green aquatic marine bergamot lemon",
  summery: "summer citrus fresh aquatic",
  summer: "summer",
  dark: "smoky leather oud incense amber earthy",
  leathery: "leather suede",
  sophisticated: "woody iris vetiver leather spicy",
  woody: "woody wood cedarwood sandalwood vetiver",
  clean: "fresh musk musky aldehydes soap citrus",
  everyday: "day fresh",
  daily: "day fresh",
  sweet: "sweet vanilla caramel honey gourmand",
  spicy: "spicy pepper cardamom ginger",
  warm: "warm amber vanilla spicy",
  floral: "floral rose jasmine",
  smoky: "smoky smoke incense tobacco",
  smokey: "smoky smoke incense tobacco",
  fall: "autumn",
  citrus: "citrus citrusy lemon orange bergamot",
  masculine: "men",
  feminine: "women",
  edp: "eau de parfum",
  edt: "eau de toilette",
  edc: "eau de cologne",
  office: "day fresh",
  date: "evening night",
  rose: "rose",
  vanilla: "vanilla vanille",
  ocean: "aquatic marine salt",
  oud: "oud agarwood",
  leather: "leather suede",
  woodsy: "wood woody cedarwood",
};
const ignore = new Set(
  "i want something a an for and or with too in the thats that is of little like scent fragrance perfume cologne some to it very but please find me smelling my".split(
    " ",
  ),
);
const cache = new WeakMap<P, { name: string; all: string; words: string[] }>();
function index(p: P) {
  if (!cache.has(p)) {
    const name = norm(p.brand + " " + p.name);
    const all = norm(
      [
        name,
        p.type,
        p.family,
        ...p.accords,
        ...p.notes,
        ...p.seasons,
        ...p.times,
        p.perfumer,
        p.gender,
      ].join(" "),
    );
    cache.set(p, { name, all, words: name.split(" ") });
  }
  return cache.get(p)!;
}
function typo(a: string, b: string) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  if (b.length > a.length) return typo(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return (
    a.slice(i + 1) === b.slice(i + (b.length === a.length ? 1 : 0)) ||
    a.slice(0, i) + a[i + 1] + a[i] + a.slice(i + 2) === b
  );
}
export function search(list: P[], q: string, pool: P[]) {
  const text = norm(q).slice(0, 200);
  if (!text) return list;
  if (/^(something )?(similar to|like|inspired by) /.test(text)) {
    const name = text.replace(
      /^(something )?(similar to|like|inspired by) /,
      "",
    );
    const ref =
      pool.find((p) => norm(p.name) === name) ||
      pool.find((p) => index(p).name.includes(name));
    if (!ref) return [];
    return list
      .filter((p) => p !== ref)
      .map((p) => ({ p, s: similar(p, ref) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.p);
  }
  const excludes: string[][] = [],
    positive: string[][] = [];
  let neg = false;
  for (const word of text.split(" ")) {
    if (["without", "no", "not", "avoid", "exclude", "minus"].includes(word)) {
      neg = true;
      continue;
    }
    if (ignore.has(word)) continue;
    const alternatives = ["edt", "edp", "edc"].includes(word)
      ? [terms[word]]
      : [word, ...(terms[word]?.split(" ") || [])];
    (neg ? excludes : positive).push(alternatives);
    neg = false;
  }
  const result: { p: P; s: number }[] = [];
  for (const p of list) {
    const { all, name, words } = index(p);
    if (excludes.some((a) => a.some((v) => all.includes(v)))) continue;
    let score = name.includes(text) ? 100 : 0,
      ok = true;
    for (const a of positive) {
      if (name.includes(a[0])) score += 6;
      else if (all.includes(a[0])) score += 3;
      else if (a.some((v) => all.includes(v))) score++;
      else if (words.some((w) => typo(a[0], w))) score++;
      else {
        ok = false;
        break;
      }
    }
    if (ok) result.push({ p, s: score });
  }
  return result.sort((a, b) => b.s - a.s).map((x) => x.p);
}
export function occasion(p: P, x: string) {
  const { rich, light } = mood(p);
  if (x === "Evening" || x === "Date night" || x === "Formal")
    return p.times.includes("evening") || rich;
  if (x === "Work" || x === "Outdoors" || x === "Relaxing") return light;
  return p.times.includes("day") || light;
}
