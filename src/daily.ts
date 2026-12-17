import { after, key, norm } from "./library";
import type { Data, Item, P, Prefs, Wear } from "./model";

type Context = {
  temp?: number;
  degrees: string;
  weather: string;
  season: string;
  date: Date;
  taste: (p: P) => number;
};
const clamp = (x: number, min = -1, max = 1) => Math.max(min, Math.min(max, x));

// Bounded cues, not measurements of projection. A citrus top note alone
// shouldn't make a leather or amber composition a fresh scent.
function profile(p: P) {
  const body = norm([p.family, ...p.accords].join(" "));
  const notes = norm(p.notes.join(" "));
  const type = norm(p.type);
  const fresh = /fresh|citrus|aquatic|marine|green|clean/.test(body);
  const bright =
    /bergamot|lemon|lime|grapefruit|ginger|mint|neroli|mandarin/.test(notes);
  const base = body + " " + norm([...p.base, ...p.notes].join(" "));
  const rich =
    /\b(amber|leather|oud|incense|tobacco|smoke|smoky|resin|gourmand)\b/.test(
      base,
    );
  const warm = rich
    ? 1
    : /patchouli|tonka|vanilla/.test(base)
      ? 0.85
      : /woody|spic|sandalwood|cedar|warm/.test(base)
        ? 0.55
        : 0;
  const concentration = /intense|extrait|elixir/.test(type)
    ? 0.85
    : /parfum|edp/.test(type)
      ? 0.62
      : /cologne|edc/.test(type)
        ? 0.13
        : 0.34;
  const lift =
    (fresh ? 1 : bright ? 0.55 : 0) *
    (rich ? 0.55 : concentration >= 0.8 ? 0.72 : 1);
  const depth = clamp(
    concentration +
      (rich ? 0.32 : /patchouli/.test(base) ? 0.15 : 0) -
      (fresh && !rich ? 0.12 : 0),
    0,
    1,
  );
  return { lift, warm, depth };
}

function climate(c: Context) {
  const seasonal =
    c.season === "Winter"
      ? -0.65
      : c.season === "Autumn"
        ? -0.35
        : c.season === "Spring"
          ? 0.35
          : 0.85;
  const wet = /rain|drizzle|fog|storm|overcast/i.test(c.weather);
  const sunny = /clear|sun/i.test(c.weather);
  const observed =
    c.temp != null
      ? clamp((c.temp - 16) / 12)
      : /snow|cold|freez/i.test(c.weather)
        ? -1
        : /hot|heat/i.test(c.weather)
          ? 1
          : seasonal;
  // A measured temperature takes precedence over the usual season.
  return clamp(
    observed +
      (c.temp == null ? 0 : seasonal * 0.15) +
      (wet ? -0.16 : sunny ? 0.14 : 0),
  );
}

function contextFit(p: P, prefs: Prefs, c: Context, air: number) {
  const { lift, warm, depth } = profile(p);
  const { occasion, intensity, place } = prefs;
  const close = occasion === "Work" || occasion === "Relaxing";
  const evening = ["Formal", "Evening", "Date night"].includes(occasion);
  const thermal =
    air >= 0 ? lift - 0.7 * depth - 0.3 * warm : lift - warm - 0.25 * depth;
  let fit = (place === "Indoors" ? 1.25 : close ? 1.8 : 2.7) * air * thermal;
  if (close) fit += 1.25 * lift - 2.4 * depth;
  else if (evening) fit += (occasion === "Formal" ? 3.8 : 3.3) * depth;
  else if (occasion === "Outdoors") fit += air > 0 ? lift : warm + 0.4 * depth;
  else fit += 0.65 - 1.25 * Math.abs(depth - 0.5);
  if (intensity !== "Balanced")
    fit += (intensity === "Subtle" ? -2.6 : 2.6) * depth;
  if (place === "Indoors") fit -= depth;
  if (place === "Outdoors") fit += air > 0 ? 0.6 * lift : depth;
  if (p.times.includes(evening ? "evening" : "day")) fit += 0.16;
  if (p.seasons.includes(c.season.toLowerCase())) fit += 0.18;
  return { fit, depth, lift };
}

// Compare local journal days even across a daylight-saving change.
const day = (date: Date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
function history(wears: Wear[], c: Context, occasion: string) {
  const scores = new Map<
    string,
    { load: number; sum: number; weight: number }
  >();
  for (const w of wears) {
    const when = new Date(w.at);
    if (!Number.isFinite(+when) || when > c.date) continue;
    const age = day(c.date) - day(when);
    const h = scores.get(w.f) ?? { load: 0, sum: 0, weight: 0 };
    if (age < 7) h.load += 2 ** (-age / 2);
    if (w.enjoy != null) {
      const weight =
        1 +
        Number(w.occasion === occasion) +
        Number(
          c.temp != null && w.temp != null && Math.abs(c.temp - w.temp) <= 5,
        );
      h.sum += (w.enjoy - 3) * weight;
      h.weight += weight;
    }
    scores.set(w.f, h);
  }
  return scores;
}

function explanation(
  i: Item,
  d: Data,
  c: Context,
  depth: number,
  lift: number,
  rotated: boolean,
  enjoyment: number,
) {
  const { p } = i;
  const { occasion, intensity, place } = d.prefs;
  const liked = p.notes.find((n) => d.tastes[key(n)]?.pref === "Like");
  const find = (pattern: RegExp) => p.notes.find((n) => pattern.test(n));
  const first = liked || find(/violet leaf|ginger|clary sage/i) || p.notes[0];
  const second = find(/^leather$|^black pepper$|^patchouli$/i);
  const pair = !!second && first !== second;
  const scent = first
    ? first + (pair ? " and " + second.toLowerCase() : "")
    : p.family || p.type || "this scent";
  const occasionText: Record<string, string> = {
    Everyday: "everyday wear",
    Work: "work",
    Formal: "a formal occasion",
    Evening: "the evening",
    "Date night": "date night",
    Outdoors: "time outdoors",
    Relaxing: "a quiet day",
  };
  const hot = c.temp != null ? c.temp >= 24 : /hot|heat/i.test(c.weather);
  const close =
    intensity === "Subtle" || place === "Indoors" || occasion === "Work";
  const condition = /rain|drizzle|storm/i.test(c.weather)
    ? "rainy weather"
    : /snow/i.test(c.weather)
      ? "snowy weather"
      : /clear|sun/i.test(c.weather)
        ? "sunshine"
        : /fog/i.test(c.weather)
          ? "fog"
          : c.season.toLowerCase();
  const activity = occasionText[occasion] || "today";
  const timing = c.degrees ? " at " + c.degrees : " in " + condition;
  const setting =
    place === "Indoors" && occasion !== "Outdoors"
      ? " indoors"
      : place === "Outdoors" && occasion !== "Outdoors"
        ? " outside"
        : timing;
  const subject = scent.charAt(0).toUpperCase() + scent.slice(1);
  const detail = pair ? " give " : " gives ";
  let body = "Try " + scent + " for " + activity + setting + ".";
  if (first || p.family) {
    if (lift >= 0.75) {
      body =
        subject +
        (pair ? " feel" : " feels") +
        " fresh for " +
        activity +
        setting +
        ".";
    } else if (depth >= 0.8) {
      body = subject + detail + activity + " a richer finish" + timing + ".";
    } else if (depth >= 0.6) {
      body =
        subject +
        (pair ? " bring" : " brings") +
        (hot ? " contrast" : " warmth") +
        " to " +
        activity +
        setting +
        ".";
    }
  }
  const personal = rotated
    ? "Less worn in the past week."
    : liked
      ? "You like " + liked.toLowerCase() + "."
      : enjoyment > 0.5
        ? "You’ve enjoyed it before."
        : i.fav
          ? "One of your favourites."
          : "";
  const advice = hot
    ? c.degrees && !body.includes(c.degrees)
      ? "With " + c.degrees + " outside, keep it light."
      : depth >= 0.55
        ? "Apply lightly in the heat."
        : "Keep it light in the heat."
    : close && depth >= 0.55
      ? "Apply lightly at close range."
      : "";
  return [body, advice || personal].filter(Boolean).join(" ");
}

export function rankDaily(items: Item[], d: Data, c: Context) {
  const air = climate(c);
  const past = history(d.wears, c, d.prefs.occasion);
  const ranked = items
    .filter((i) => i.owned && !after(i.p))
    .map((i) => {
      const p = i.p;
      const { fit, depth, lift } = contextFit(p, d.prefs, c, air);
      const h = past.get(p.id);
      // Shrink small samples toward neutral, even when a single wear matched perfectly.
      const enjoyment = h ? h.sum / (h.weight + 2) : 0;
      const taste = clamp(c.taste(p) * 0.18, -0.45, 0.45);
      const baseline =
        fit +
        (i.fav ? 0.28 : 0) +
        ((i.rating ?? 3) - 3) * 0.3 +
        enjoyment * 0.38 +
        taste;
      const eligible =
        i.remaining !== 0 && (i.rating ?? 3) > 2 && enjoyment > -1;
      return {
        p,
        i,
        fit,
        depth,
        lift,
        baseline,
        score: baseline,
        eligible,
        enjoyment,
        load: h?.load ?? 0,
        why: "",
        recommended: false,
      };
    });
  // Compare only similarly suitable options. Never fill a slot just for variety.
  const pool = ranked.filter((r) => r.eligible);
  const leader = pool.reduce<(typeof pool)[number] | undefined>(
    (best, r) => (!best || r.baseline > best.baseline ? r : best),
    undefined,
  );
  const margin = d.prefs.rotate ? 1.65 : 1.2;
  const within = (r: (typeof ranked)[number], limit: number) =>
    !!leader &&
    r.eligible &&
    leader.fit - r.fit <= limit &&
    leader.baseline - r.baseline <= limit;
  const contenders = pool.filter((r) => within(r, margin));
  const recent = (load: number) => 1 - Math.exp(-2 * load);
  const maxLoad = contenders.reduce(
    (max, r) => Math.max(max, recent(r.load)),
    0,
  );
  for (const r of ranked) {
    if (within(r, margin)) r.score += margin * (maxLoad - recent(r.load));
    r.why =
      r.i.remaining === 0
        ? "You marked this bottle as empty."
        : !r.eligible
          ? "Your ratings suggest you prefer other scents."
          : explanation(
              r.i,
              d,
              c,
              r.depth,
              r.lift,
              r.score > r.baseline,
              r.enjoyment,
            );
  }
  ranked.sort(
    (a, b) =>
      Number(b.eligible) - Number(a.eligible) ||
      b.score - a.score ||
      b.baseline - a.baseline ||
      a.p.id.localeCompare(b.p.id),
  );
  let count = 0;
  for (const r of ranked) {
    if (within(r, 2.4) && count < 3) {
      r.recommended = true;
      count++;
    }
  }
  return ranked;
}
