import { useState, useDeferredValue, useMemo } from "react";
import { Scale, Bookmark, SlidersHorizontal, Plus, X } from "lucide-react";
import { categories, occasions, now } from "./model";
import { useApp, Row, Art, Find, Select, Tabs, Empty, Link } from "./ui";
import { search, occasion } from "./search";
import { suggest } from "./engine";
import { norm } from "./library";
const defaults = {
  gender: "All categories",
  family: "All families",
  type: "All concentrations",
  season: "All seasons",
  occasion: "All occasions",
  year: "",
  note: "",
  brand: "",
};
const batch = 24;
export function Discover() {
  const { pool, d, items, query, put, toggle, compare, open } = useApp(),
    [q, setQuery] = useState(query),
    [mode, setMode] = useState("Explore"),
    [f, setFilters] = useState(defaults),
    [limit, setLimit] = useState(batch),
    [filters, setFiltersOpen] = useState(false),
    [style, setStyle] = useState("For you");
  const text = useDeferredValue(q);
  const options = useMemo(
    () => ({
      gender: [defaults.gender, ...categories, "Unknown"],
      family: [
        defaults.family,
        ...new Set(
          pool
            .map((p) => p.family)
            .filter(Boolean)
            .sort(),
        ),
      ],
      type: [
        defaults.type,
        ...new Set(
          pool
            .map((p) => p.type)
            .filter(Boolean)
            .sort(),
        ),
      ],
      season: [defaults.season, "Spring", "Summer", "Autumn", "Winter"],
      occasion: [defaults.occasion, ...occasions],
    }),
    [pool],
  );
  const rec = useMemo(
    () => (mode === "For you" ? suggest(pool, items, d, style) : []),
    [mode, pool, d, style],
  );
  const results = useMemo(() => {
    const list =
      mode === "For you"
        ? rec.map((r) => r.p)
        : mode === "Wishlist"
          ? pool.filter((p) => d.items[p.id]?.wish)
          : pool;
    return search(
      list.filter(
        (p) =>
          (f.gender === defaults.gender || p.gender === f.gender) &&
          (f.family === defaults.family || p.family === f.family) &&
          (f.type === defaults.type || p.type === f.type) &&
          (f.season === defaults.season ||
            p.seasons.includes(f.season.toLowerCase())) &&
          (f.occasion === defaults.occasion || occasion(p, f.occasion)) &&
          (!f.year || String(p.year) === f.year) &&
          (!f.brand || norm(p.brand).includes(norm(f.brand))) &&
          (!f.note || p.notes.some((n) => norm(n).includes(norm(f.note)))),
      ),
      text,
      pool,
    );
  }, [mode, rec, pool, d, f, text]);
  const change = (patch: Partial<typeof defaults>) => {
    setFilters({ ...f, ...patch });
    setLimit(batch);
  };
  const clear = () => {
    setFilters(defaults);
    setQuery("");
    setLimit(batch);
  };
  const active = JSON.stringify(f) !== JSON.stringify(defaults);
  return (
    <>
      <div className="heading between">
        <div>
          <small>Fragrance library</small>
          <h1>Discover</h1>
        </div>
        <button className="outline" onClick={() => open({ kind: "compare" })}>
          <Scale />
          Compare ({compare.length})
        </button>
      </div>
      <Tabs
        options={["Explore", "For you", "Wishlist"]}
        value={mode}
        on={(s) => {
          setMode(s);
          clear();
        }}
      />
      {mode === "For you" && (
        <div className="filters">
          <Select
            label="Recommendation style"
            value={style}
            on={setStyle}
            options={[
              "For you",
              "Inspired by Fahrenheit",
              "Complement",
              "Something different",
            ]}
          />
          <button className="link" onClick={() => open({ kind: "settings" })}>
            Categories · {d.prefs.groups.join(", ") || "None selected"}
          </button>
        </div>
      )}
      <div className="row">
        <Find
          value={q}
          on={(x) => {
            setQuery(x);
            setLimit(batch);
          }}
          placeholder="Search or describe a scent…"
        />
        <button
          className="outline"
          aria-pressed={filters || active}
          onClick={() => setFiltersOpen(!filters)}
        >
          <SlidersHorizontal />
          Filters
        </button>
      </div>
      {filters && (
        <div className="panel">
          <div className="fields">
            {(Object.keys(options) as (keyof typeof options)[]).map((k) => (
              <label key={k}>
                {k[0].toUpperCase() + k.slice(1)}
                <Select
                  label={k}
                  value={f[k]}
                  options={options[k]}
                  on={(s) => change({ [k]: s })}
                />
              </label>
            ))}
            {(["year", "brand", "note"] as const).map((k) => (
              <label key={k}>
                {k === "year" ? "Year" : k === "brand" ? "Brand" : "Note"}
                <input
                  value={f[k]}
                  onChange={(e) => change({ [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <p>
            Occasion filters use note character and time of day. No verified
            local price feed is available.
          </p>
          <button className="link" onClick={clear}>
            Clear filters
          </button>
        </div>
      )}
      {mode === "Explore" && (
        <details className="describe">
          <summary>Describe it, find it</summary>
          <p>
            Local keyword and note matching. Try a description or exclude a note
            with “without”. Similarity uses shared notes, accords and family,
            and can’t predict how a scent will smell to you.
          </p>
          <div className="row wrap">
            {[
              "Fresh, summery and not too sweet",
              "Dark, leathery and sophisticated",
              "Something similar to Fahrenheit",
              "Woody with a little vanilla",
              "Clean everyday fragrance",
            ].map((s) => (
              <button
                key={s}
                className="link"
                onClick={() => {
                  setQuery(s);
                  setLimit(batch);
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </details>
      )}
      <div className="between">
        <p>{results.length.toLocaleString()} fragrances</p>
        {(active || q) && (
          <button className="link" onClick={clear}>
            Clear all
          </button>
        )}
      </div>
      <div className="results">
        {results.slice(0, limit).map((p) => {
          const item = d.items[p.id];
          return (
            <Row
              key={p.id}
              p={p}
              why={[
                mode === "For you" ? rec.find((r) => r.p === p)?.why : p.family,
                item?.interest ? "Interest " + item.interest + "/5" : "",
                item?.owned ? "In locker" : "",
              ]
                .filter(Boolean)
                .join(" · ")}
              action={
                <div className="actions">
                  <button
                    aria-label={"Wishlist " + p.name}
                    aria-pressed={!!item?.wish}
                    onClick={() => put(p, { wish: !item?.wish })}
                  >
                    <Bookmark fill={item?.wish ? "currentColor" : "none"} />
                  </button>
                  <button
                    aria-pressed={compare.includes(p.id)}
                    aria-label={"Compare " + p.name}
                    onClick={() => toggle(p.id)}
                  >
                    <Scale />
                  </button>
                  {!item?.owned && (
                    <button
                      aria-label={"Add " + p.name}
                      onClick={() =>
                        put(
                          p,
                          { owned: true, wish: false, added: now() },
                          "Added to locker",
                        )
                      }
                    >
                      <Plus />
                    </button>
                  )}
                </div>
              }
            />
          );
        })}
      </div>
      {!results.length && (
        <Empty>
          {mode === "Wishlist" && !q && !active
            ? "Save a fragrance with the bookmark icon."
            : "No matches. Try fewer terms or change your filters."}
        </Empty>
      )}
      {limit < results.length && (
        <button
          className="outline more"
          onClick={() => setLimit(limit + batch)}
        >
          Show more
        </button>
      )}
      <p>
        Catalog adapted from{" "}
        <Link url="https://www.scento.com/perfume-database">Scento</Link> · CC
        BY 4.0. Many entries have no category. Explore includes them all.
      </p>
    </>
  );
}
export function Compare() {
  const { pool, get, compare, toggle } = useApp(),
    [q, setQuery] = useState("");
  const list = compare.map(get);
  return (
    <>
      <h2>Compare</h2>
      <p>
        Select up to three fragrances. Highlighted notes appear in more than
        one.
      </p>
      <div className="comparison">
        {list.map((p) => (
          <div key={p.id}>
            <button className="link" onClick={() => toggle(p.id)}>
              <X />
              Remove
            </button>
            <Art p={p} />
            <small>{p.brand}</small>
            <h3>{p.name}</h3>
            <p>
              {p.type} {p.year}
            </p>
            <strong>{p.family}</strong>
            <p>{p.accords.join(", ")}</p>
            {p.notes.map((n) => (
              <div
                className={
                  list.some((a) => a !== p && a.notes.includes(n)) ? "gold" : ""
                }
                key={n}
              >
                {n}
              </div>
            ))}
          </div>
        ))}
      </div>
      {list.length < 3 && (
        <>
          <Find
            value={q}
            on={setQuery}
            placeholder="Find fragrances to compare"
          />
          {search(pool, q, pool)
            .filter((p) => !compare.includes(p.id))
            .slice(0, 8)
            .map((p) => (
              <Row
                key={p.id}
                p={p}
                on={() => toggle(p.id)}
                action={
                  <button
                    aria-label={"Select " + p.name}
                    onClick={() => toggle(p.id)}
                  >
                    <Plus />
                  </button>
                }
              />
            ))}
        </>
      )}
    </>
  );
}
