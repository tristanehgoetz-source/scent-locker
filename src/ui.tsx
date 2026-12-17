import { Photo } from "./photos";
import { createContext, useContext, useState, type ReactNode } from "react";
import {
  Heart,
  Search,
  Plus,
  X,
  ChevronRight,
  ArrowRight,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { type Data, type Item, type P, type Wear, type Prefs } from "./model";
import { after } from "./library";
export type Pane = {
  kind:
    | "settings"
    | "weather"
    | "customize"
    | "profile"
    | "edit"
    | "wear"
    | "compare"
    | "note"
    | "add"
    | "picks";
  id?: string;
  wear?: Wear;
};
export type Page = "Home" | "Locker" | "Discover" | "Journal" | "Lab";
export type AppState = {
  d: Data;
  items: Item[];
  pool: P[];
  get: (id: string) => P;
  save: (
    patch: Partial<Data>,
    msg?: string,
    close?: boolean,
  ) => Promise<boolean>;
  put: (
    p: P,
    patch: Partial<Item>,
    msg?: string,
    close?: boolean,
  ) => Promise<boolean>;
  prefs: (patch: Partial<Prefs>, close?: boolean) => void;
  open: (pane: Pane) => void;
  close: () => void;
  go: (page: Page, q?: string) => void;
  query: string;
  weather: string;
  temp?: number;
  live: boolean;
  compare: string[];
  toggle: (id: string) => void;
  notify: (msg: string) => void;
};
export const Context = createContext<AppState>(null!);
export const useApp = () => useContext(Context);
export const dateLabel = (at: string) =>
  new Date(at).toLocaleString("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  });
export const money = (x: number, c = "CAD") =>
  new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: c,
    currencyDisplay: "code",
  }).format(x);
export const num = (f: FormData, k: string) =>
  f.get(k) ? Number(f.get(k)) : undefined;
export const val = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export function Field({
  label,
  name,
  value,
  type = "text",
  options,
  required,
  min,
  max,
  step,
  placeholder,
}: {
  label: string;
  name: string;
  value?: string | number;
  options?: readonly string[];
  type?: string;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number | string;
  placeholder?: string;
}) {
  const props = { name, defaultValue: value ?? "", required, placeholder };
  return (
    <label>
      {label}
      {options ? (
        <select {...props}>
          {!required && <option value="">Unset</option>}
          {options.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea {...props} />
      ) : (
        <input
          {...props}
          type={type}
          min={min ?? (type === "number" ? 0 : undefined)}
          max={max}
          step={step ?? (type === "number" ? "any" : undefined)}
        />
      )}
    </label>
  );
}
export function Rating({
  name = "rating",
  label = "Rating",
  value,
}: {
  name?: string;
  label?: string;
  value?: number;
}) {
  const [n, set] = useState(value);
  return (
    <div>
      <span className="label">{label} · out of 5</span>
      <div className="row rating">
        <input type="hidden" name={name} value={n ?? ""} />
        {[1, 2, 3, 4, 5].map((x) => (
          <button
            type="button"
            key={x}
            aria-pressed={n === x}
            onClick={() => set(n === x ? undefined : x)}
          >
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Find({
  value,
  on,
  placeholder,
}: {
  value: string;
  on: (s: string) => void;
  placeholder: string;
}) {
  return (
    <div className="find">
      <Search />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => on(e.target.value)}
      />
      {value && (
        <button aria-label="Clear search" onClick={() => on("")}>
          <X />
        </button>
      )}
    </div>
  );
}
export function Select({
  label,
  value,
  on,
  options,
}: {
  label: string;
  value: string;
  on: (x: string) => void;
  options: string[];
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => on(e.target.value)}
    >
      {options.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
export function Tabs({
  value,
  options,
  on,
}: {
  value: string;
  options: string[];
  on: (s: string) => void;
}) {
  return (
    <div className="tabs">
      {options.map((x) => (
        <button key={x} aria-pressed={x === value} onClick={() => on(x)}>
          {x}
        </button>
      ))}
    </div>
  );
}
export function Link({ url, children }: { url: string; children: ReactNode }) {
  return (
    <a href={url} target="_blank" rel="noreferrer">
      {children} <ArrowUpRight size={14} />
    </a>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function Art({
  p,
  hero,
  thumbnail,
}: {
  p: P;
  hero?: boolean;
  thumbnail?: boolean;
}) {
  const { d } = useApp();
  return (
    <Photo
      p={p}
      hero={hero}
      thumbnail={thumbnail}
      personal={d.items[p.id]?.photo}
    />
  );
}
export function Fav({ p }: { p: P }) {
  const { d, put } = useApp(),
    fav = !!d.items[p.id]?.fav;
  return (
    <button
      className="fav"
      aria-label={"Favourite " + p.name}
      aria-pressed={fav}
      onClick={() => put(p, { fav: !fav })}
    >
      <Heart fill={fav ? "currentColor" : "none"} />
    </button>
  );
}
export function Card({ p }: { p: P }) {
  const { open } = useApp();
  return (
    <article className="card">
      <button onClick={() => open({ kind: "profile", id: p.id })}>
        <Art p={p} />
        <div className="caption">
          <small>{p.brand}</small>
          <h3>{p.name}</h3>
          <span>
            {p.type || "Concentration unknown"}
            {after(p) && p.type !== "Aftershave" ? " · Aftershave" : ""}
          </span>
        </div>
      </button>
      <Fav p={p} />
    </article>
  );
}
export function Row({
  p,
  why,
  action,
  on,
}: {
  p: P;
  why?: string;
  action?: ReactNode;
  on?: () => void;
}) {
  const { open } = useApp();
  return (
    <div className="product">
      <button onClick={on || (() => open({ kind: "profile", id: p.id }))}>
        <Art p={p} thumbnail />
        <div>
          <small>{p.brand}</small>
          <h3>{p.name}</h3>
          <span>
            {p.type}
            {why && " · " + why}
          </span>
        </div>
      </button>
      {action || <ChevronRight />}
    </div>
  );
}
export function Log({ p, compact = false }: { p: P; compact?: boolean }) {
  const { open } = useApp();
  return (
    <button
      className={compact ? "outline" : "primary"}
      aria-label={"Log wear · " + p.name}
      onClick={() => open({ kind: "wear", id: p.id })}
    >
      <Plus />
      Log wear
    </button>
  );
}
export function Section({
  title,
  link,
  on,
}: {
  title: string;
  link?: string;
  on?: () => void;
}) {
  return (
    <div className="between section">
      <h2>{title}</h2>
      {on && (
        <button className="link" onClick={on}>
          {link}
          <ArrowRight />
        </button>
      )}
    </div>
  );
}
export function Save({ children }: { children: ReactNode }) {
  return (
    <button className="primary" type="submit">
      <Check />
      {children}
    </button>
  );
}
export function FragranceSelect({
  name = "f",
  value,
  all = false,
  exclude,
  change,
}: {
  name?: string;
  value?: string;
  all?: boolean;
  exclude?: string;
  change?: (s: string) => void;
}) {
  const { items, get } = useApp();
  const ps = items.map((i) => i.p);
  if (value && !ps.some((p) => p.id === value)) ps.push(get(value));
  return (
    <select
      name={name}
      aria-label={name === "second" ? "Second fragrance" : "Fragrance"}
      required={!all}
      defaultValue={value}
      onChange={(e) => change?.(e.target.value)}
    >
      {all && <option value="">All fragrances</option>}
      {ps
        .filter((p) => p.id !== exclude)
        .map((p) => (
          <option key={p.id} value={p.id}>
            {p.brand} · {p.name} {p.type}
          </option>
        ))}
    </select>
  );
}
