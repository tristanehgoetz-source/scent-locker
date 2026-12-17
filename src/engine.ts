import { type Data, type Item, type P, type Wear, fahren } from "./model";
import { after, key, catalog } from "./library";
export const mean = (values: (number | undefined)[]) => {
  const v = values.filter((n): n is number => n != null);
  return v.length ? v.reduce((a, b) => a + b) / v.length : undefined;
};
export const season = (month: number, south = false) =>
  ["Winter", "Spring", "Summer", "Autumn"][
    Math.floor(((month + 1 + (south ? 6 : 0)) % 12) / 3)
  ];
export const tempOut = (n: number | undefined, u: string) =>
  n == null ? undefined : Math.round((u === "F" ? n * 1.8 + 32 : n) * 10) / 10;
export const tempIn = (n: number | undefined, u: string) =>
  n == null ? undefined : u === "F" ? (n - 32) / 1.8 : n;
export function stats(i: Item, ws: Wear[]) {
  const sprays = ws.filter((w) => w.sprays != null),
    used = sprays.reduce((a, w) => a + w.sprays!, 0),
    { price, size, perMl, remaining } = i;
  const cost =
    price != null && size && perMl && sprays.length
      ? (price * used) / size / perMl / sprays.length
      : undefined;
  const left =
    remaining ??
    (size && perMl && (sprays.length || i.prior != null)
      ? Math.max(0, size - (used + (i.prior || 0)) / perMl)
      : undefined);
  const days = Math.max(
    ...ws.map((w) => (Date.now() - Date.parse(w.at)) / 86400000),
  );
  const eta =
    perMl &&
    left &&
    days > 14 &&
    sprays.length >= 5 &&
    sprays.length === ws.length &&
    used
      ? new Date(Date.now() + (86400000 * days * left * perMl) / used)
      : null;
  return {
    cost,
    left,
    used,
    known: sprays.length,
    eta: eta && Number.isFinite(eta.valueOf()) ? eta : undefined,
  };
}
export const attributes = (p: P) =>
  [...p.accords, ...p.notes, p.family].join(" ").toLowerCase();
export const mood = (p: P) => {
  const a = attributes(p);
  return {
    light: /fresh|green|citrus|marine|bergamot|neroli/.test(a),
    rich: /amber|warm|spicy|leather|oud|vanilla|smok|resin|patchouli/.test(a),
  };
};
export function taste(p: P, d: Data) {
  return p.notes.reduce(
    (s, n) =>
      s + ({ Like: 1, Dislike: -1, Neutral: 0 }[d.tastes[key(n)]?.pref] || 0),
    0,
  );
}
export function daily(
  items: Item[],
  d: Data,
  temp?: number,
  weather = "",
  month = new Date().getMonth(),
) {
  const { occasion: o, intensity, place, rotate, coords } = d.prefs;
  const hot =
    temp != null ? temp >= 24 : /sunny|hot/.test(weather.toLowerCase());
  const cool =
    temp != null ? temp < 14 : /snow|cold|rain/.test(weather.toLowerCase());
  const light =
    intensity === "Subtle" ||
    place === "Indoors" ||
    ["Work", "Relaxing"].includes(o);
  const deep =
    intensity === "Bold" ||
    place === "Outdoors" ||
    ["Evening", "Date night", "Formal", "Outdoors"].includes(o);
  return items
    .filter((i) => !after(i.p))
    .map((i) => {
      const p = i.p,
        { light: fresh, rich } = mood(p),
        ws = d.wears.filter((w) => w.f === p.id);
      const enjoyment = mean(ws.map((w) => w.enjoy)),
        here = mean(ws.filter((w) => w.occasion === o).map((w) => w.enjoy));
      let score =
        (i.fav ? 5 : 0) +
        (i.rating ?? 3) -
        3 +
        (enjoyment ?? 3) -
        3 +
        ((here ?? 3) - 3) * 0.5 +
        taste(p, d) * 0.8;
      if (rotate)
        score -=
          Math.min(
            3,
            ws.filter((w) => Date.now() - Date.parse(w.at) < 7 * 86400000)
              .length,
          ) * 2;
      // Qualitative concentration cues are deliberately weaker than enjoyment.
      const concentrated = /parfum|extrait|elixir/i.test(p.type);
      if (fresh) score += Number(light) + Number(hot);
      if (concentrated) score += deep ? 0.55 : 0;
      else if (/toilette|cologne/i.test(p.type))
        score += light || hot ? 0.45 : 0;
      if (
        p.times.includes("evening") &&
        ["Evening", "Date night", "Formal"].includes(o)
      )
        score += 0.5;
      if (p.times.includes("day") && ["Work", "Everyday"].includes(o))
        score += 0.35;
      if (rich) score += Number(deep) + Number(cool);
      if (
        p.seasons.includes(season(month, (coords?.[0] ?? 0) < 0).toLowerCase())
      )
        score += 0.4;
      if (/rain|snow|fog/i.test(weather) && rich) score += 0.4;
      if (/clear|sun/i.test(weather) && fresh) score += 0.4;
      const lead = i.fav
        ? "A personal favourite. "
        : here != null
          ? "You rated it " +
            here.toFixed(1) +
            "/5 for " +
            o.toLowerCase() +
            ". "
          : taste(p, d) > 0
            ? "Features notes you like. "
            : "";
      const body = i.edited
        ? p.notes.length
          ? "Try the " + p.notes[0] + " note"
          : "Consider this scent"
        : p.id === fahren
          ? "Violet leaf and leather bring a distinctive edge"
          : p.id === "rococo"
            ? "Ginger and pepper bring a crisp, spicy lift"
            : p.id === "gold"
              ? "Sage and patchouli add a warm, woody accent"
              : p.notes.length
                ? p.notes.slice(0, 2).join(" and ") + " set the tone"
                : "Consider this scent";
      const why =
        lead +
        body +
        (hot || light
          ? ". Keep it light " + (hot ? "in the warmth." : "at close range.")
          : cool && rich
            ? ". Its warmth suits the cool air."
            : deep && rich
              ? ". Try it for a bolder impression."
              : (i.edited || !p.notes.length ? " for " : " to ") +
                (o === "Everyday"
                  ? "your day"
                  : o === "Work"
                    ? "your workday"
                    : o === "Outdoors"
                      ? "an outing"
                      : o === "Formal"
                        ? "a formal occasion"
                        : o === "Relaxing"
                          ? "a quiet moment"
                          : o === "Evening"
                            ? "your evening"
                            : "date night") +
                ".");
      return { i, p, score, why };
    })
    .sort((a, b) => b.score - a.score);
}
const sets = new WeakMap<P, Set<string>[]>();
function features(p: P) {
  if (!sets.has(p))
    sets.set(
      p,
      [p.notes, p.accords, [p.family].filter(Boolean)].map(
        (a) => new Set(a.map(key)),
      ),
    );
  return sets.get(p)!;
}
export function similar(a: P, b: P) {
  const x = features(a),
    y = features(b);
  return x.reduce((s, set, j) => {
    const both = [...set].filter((n) => y[j].has(n)).length;
    return (
      s + ([0.65, 0.23, 0.12][j] * both) / (set.size + y[j].size - both || 1)
    );
  }, 0);
}
export function suggest(
  pool: P[],
  items: Item[],
  d: Data,
  mode = "For you",
  ref?: P,
) {
  const source =
    ref ||
    (mode === "Inspired by Fahrenheit" ? catalog.get(fahren) : undefined);
  const fav = items.filter(
    (i) => !after(i.p) && (i.fav || Number(i.rating) >= 4),
  );
  const seeds = source
    ? [source]
    : (mode === "For you" && fav.length ? fav : items)
        .filter((i) => !after(i.p))
        .map((i) => i.p);
  const owned = new Set(items.flatMap((i) => i.p.notes));
  return pool
    .filter(
      (p) =>
        !d.items[p.id]?.owned &&
        p.id !== source?.id &&
        !after(p) &&
        p.gender !== "Unknown" &&
        d.prefs.groups.includes(p.gender),
    )
    .map((p) => {
      const best = seeds
        .map((q) => ({
          q,
          s: similar(p, q) * (1 + ((d.items[q.id]?.rating ?? 3) - 3) * 0.1),
        }))
        .sort((a, b) => b.s - a.s)[0];
      const shared = best?.q.notes.filter((n) => p.notes.includes(n)) || [],
        novel = p.notes.filter((n) => !owned.has(n)),
        liked = p.notes.find((n) => d.tastes[key(n)]?.pref === "Like");
      let s = best?.s ?? 0;
      let why = shared.length
        ? "Shares " +
          shared.slice(0, 3).join(", ") +
          " with " +
          best.q.name +
          "."
        : liked
          ? "Includes " + liked + ", a note you like."
          : p.family;
      if (mode === "Something different" || mode === "Complement") {
        s =
          (mode === "Complement" ? s * 0.5 : -s) +
          (novel.length / (p.notes.length || 1)) * 0.35;
        why = novel.length
          ? "New to your locker · " + novel.slice(0, 3).join(", ")
          : p.family;
      }
      return { p, why, s: s + taste(p, d) * 0.08 };
    })
    .sort((a, b) => b.s - a.s);
}
