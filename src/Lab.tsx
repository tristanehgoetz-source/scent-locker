import { useState } from "react";
import { Plus, ChevronRight, FlaskConical } from "lucide-react";
import { type Trial, now, uid, settings } from "./model";
import { key, material, norm, after } from "./library";
import { mean, tempIn, tempOut } from "./engine";
import { Chart } from "./Journal";
import {
  useApp,
  Field,
  Row,
  Save,
  Select,
  Empty,
  Rating,
  Find,
  FragranceSelect,
  Link,
  Tabs,
  val,
  num,
  dateLabel,
} from "./ui";
function Notes() {
  const { pool, open, items, d } = useApp(),
    [q, setQuery] = useState(""),
    [limit, setLimit] = useState(36),
    [mode, setMode] = useState("All notes");
  const counts = new Map<string, number>();
  for (const p of pool)
    for (const n of p.notes) counts.set(n, (counts.get(n) || 0) + 1);
  const owned = new Set(items.flatMap((i) => i.p.notes));
  const names = [...counts.keys()]
    .filter(
      (n) =>
        (mode === "All notes" ||
          (mode === "In locker" ? owned.has(n) : d.tastes[key(n)])) &&
        norm([n, material(n)?.[1], material(n)?.[5]].join(" ")).includes(
          norm(q),
        ),
    )
    .sort((a, b) => a.localeCompare(b));
  return (
    <>
      <p>
        Notes describe scent impressions. They can represent accords or
        materials and do not establish ingredients.
      </p>
      <div className="filters">
        <Find
          placeholder="Find a note or family"
          value={q}
          on={(s) => {
            setQuery(s);
            setLimit(36);
          }}
        />
        <Select
          label="Note filter"
          options={["All notes", "In locker", "My notes"]}
          value={mode}
          on={setMode}
        />
      </div>
      <div className="notes">
        {names.slice(0, limit).map((n) => (
          <button key={n} onClick={() => open({ kind: "note", id: n })}>
            <div>
              <h3>{n}</h3>
              <span>
                {material(n)?.[1]} · {counts.get(n)} scents{" "}
                {d.tastes[key(n)]?.pref}
              </span>
            </div>
            <ChevronRight />
          </button>
        ))}
      </div>
      {!names.length && <Empty>No notes match.</Empty>}
      {names.length > limit && (
        <button className="outline more" onClick={() => setLimit(limit + 36)}>
          More notes
        </button>
      )}
    </>
  );
}
export function Note({ n }: { n: string }) {
  const { pool, d, save } = useApp(),
    m = material(n),
    t = d.tastes[key(n)],
    [limit, setLimit] = useState(12);
  const ps = pool
    .filter((p) => p.notes.includes(n))
    .sort(
      (a, b) => Number(!!d.items[b.id]?.owned) - Number(!!d.items[a.id]?.owned),
    );
  return (
    <>
      <small>
        {m?.[1] || "Fragrance note"} {m && "· " + m[3]}
      </small>
      <h2>{n}</h2>
      {m && (
        <p>
          {m[2]} <Link url={m[4]}>Scento</Link>
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save(
            {
              tastes: {
                ...d.tastes,
                [key(n)]: {
                  pref: val(f, "pref") as "Like" | "Neutral" | "Dislike",
                  memo: val(f, "memo"),
                },
              },
            },
            "Preference saved",
            true,
          );
        }}
      >
        <Field
          name="pref"
          label="My preference"
          options={["Neutral", "Like", "Dislike"]}
          value={t?.pref || "Neutral"}
          required
        />
        <Field
          name="memo"
          type="textarea"
          label="Observations"
          value={t?.memo}
        />
        <Save>Save note</Save>
      </form>
      <h3>
        {ps.length} fragrances · {ps.filter((p) => d.items[p.id]?.owned).length}{" "}
        owned
      </h3>
      {ps.slice(0, limit).map((p) => (
        <Row key={p.id} p={p} why={d.items[p.id]?.owned ? "In locker" : ""} />
      ))}
      {ps.length > limit && (
        <button className="outline" onClick={() => setLimit(limit + 12)}>
          Show more
        </button>
      )}
    </>
  );
}
const surfaces = ["Skin", "Moisturized skin", "Unmoisturized skin", "Clothing"];
function Experiment({
  t,
  pair,
  done,
}: {
  t: Partial<Trial>;
  pair: boolean;
  done: () => void;
}) {
  const { save, d, items, temp } = useApp(),
    u = d.prefs.unit,
    [a, setFirst] = useState(t.f || items[0]?.p.id),
    [b, setSecond] = useState(
      t.second || items.find((i) => i.p.id !== a)?.p.id,
    );
  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const x: Trial = {
          id: t.id || uid(),
          f: a,
          at: t.at || now(),
          sprays: num(f, "sprays"),
          memo: val(f, "memo"),
          ...(pair
            ? { second: b, other: num(f, "other"), rating: num(f, "rating") }
            : {
                surface: val(f, "surface"),
                spot: val(f, "spot"),
                place: val(f, "place"),
                hours: num(f, "hours"),
                temp: tempIn(num(f, "temp"), u),
              }),
        };
        if (
          await save(
            { trials: [x, ...d.trials.filter((r) => r.id !== x.id)] },
            "Test saved",
          )
        )
          done();
      }}
    >
      <h3>{pair ? "Application order" : "Longevity test"}</h3>
      <div className="fields">
        <label>
          {pair ? "First" : "Fragrance"}
          <FragranceSelect
            value={a}
            change={(id) => {
              if (id === b) setSecond(a);
              setFirst(id);
            }}
            key={a}
          />
        </label>
        <Field
          label="Sprays"
          type="number"
          step={1}
          name="sprays"
          value={t.sprays}
        />
        {pair ? (
          <>
            <label>
              Second
              <FragranceSelect
                key={a + b}
                name="second"
                exclude={a}
                value={b}
                change={setSecond}
              />
            </label>
            <Field
              label="Sprays"
              type="number"
              step={1}
              name="other"
              value={t.other}
            />
          </>
        ) : (
          <>
            <Field
              label="Surface"
              name="surface"
              required
              options={surfaces}
              value={t.surface || surfaces[0]}
            />
            <Field label="Application location" name="spot" value={t.spot} />
            <Field
              label="Setting"
              options={settings.slice(1)}
              name="place"
              value={t.place}
            />
            <Field
              name="temp"
              label={"Temperature °" + u}
              min={-150}
              type="number"
              value={tempOut(t.id ? t.temp : temp, u)}
            />
            <Field
              label="Observed hours"
              type="number"
              name="hours"
              value={t.hours}
            />
          </>
        )}
      </div>
      {pair && <Rating label="Combination" value={t.rating} />}
      <Field label="Observations" name="memo" value={t.memo} type="textarea" />
      <div className="row wrap">
        <Save>Save test</Save>
        <button type="button" className="outline" onClick={done}>
          Cancel
        </button>
        {t.id && (
          <button
            type="button"
            className="danger"
            onClick={async () => {
              if (
                confirm("Delete this experiment?") &&
                (await save({ trials: d.trials.filter((r) => r.id !== t.id) }))
              )
                done();
            }}
          >
            Delete test
          </button>
        )}
      </div>
    </form>
  );
}
function Experiments({ pair }: { pair: boolean }) {
  const { items, get, d } = useApp(),
    [test, setTest] = useState<Partial<Trial>>(),
    [by, setBy] = useState("Surface"),
    [id, setSelectedId] = useState("");
  const rows = d.trials
    .filter((t) => !!t.second === pair)
    .sort((a, b) => b.at.localeCompare(a.at));
  const options = items.map((i) => i.p).filter((p) => !after(p));
  const ideas: Partial<Trial>[] = [];
  for (let j = 0; j < options.length && ideas.length < 3; j++) {
    for (let k = j + 1; k < options.length && ideas.length < 3; k++) {
      const f = options[j].id,
        second = options[k].id;
      if (
        !rows.some(
          (t) =>
            (t.f === f && t.second === second) ||
            (t.f === second && t.second === f),
        )
      )
        ideas.push({ f, second });
    }
  }
  const groups = new Map<string, number[]>();
  const filtered = rows.filter((t) => !id || t.f === id);
  for (const t of filtered) {
    const k =
      by === "Surface"
        ? t.surface
        : by === "Location"
          ? t.spot
          : by === "Setting"
            ? t.place
            : by === "Sprays"
              ? t.sprays != null
                ? t.sprays + " sprays"
                : ""
              : t.temp != null
                ? tempOut(t.temp, d.prefs.unit) + "°" + d.prefs.unit
                : "";
    if (!k || t.hours == null) continue;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(t.hours);
  }
  const name = (f: string) => get(f).name;
  return (
    <>
      <div className="between wrap">
        <h2>{pair ? "Layering lab" : "Longevity tests"}</h2>
        {!test && items.length >= (pair ? 2 : 1) && (
          <button className="primary" onClick={() => setTest({})}>
            <Plus />
            New test
          </button>
        )}
      </div>
      <p>
        Record normal wear only. Follow product directions, avoid irritated skin
        and check fabrics for staining.
      </p>
      {test ? (
        <Experiment t={test} pair={pair} done={() => setTest(undefined)} />
      ) : (
        <>
          {pair && !!ideas.length && (
            <div className="panel">
              <small>Untested combinations</small>
              <p>
                Ideas only. A shared note may tie two scents together.
                Contrasting notes may compete.
              </p>
              {ideas.map((t) => {
                const shared = get(t.f!).notes.filter((n) =>
                  get(t.second!).notes.includes(n),
                );
                return (
                  <button
                    className="idea"
                    key={t.f + t.second!}
                    onClick={() => setTest(t)}
                  >
                    <FlaskConical />
                    <div>
                      {name(t.f!)} + {name(t.second!)}
                      <p>
                        {shared.length
                          ? "Shared · " + shared.join(", ")
                          : "Explore a contrast"}
                      </p>
                    </div>
                    <ChevronRight />
                  </button>
                );
              })}
            </div>
          )}
          {!pair && rows.length > 0 && (
            <div className="panel">
              <h3>Average observed longevity</h3>
              <div className="filters">
                <select
                  aria-label="Test fragrance"
                  value={id}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  <option value="">All fragrances</option>
                  {[...new Set(rows.map((r) => r.f))].map((k) => (
                    <option key={k} value={k}>
                      {name(k)}
                    </option>
                  ))}
                </select>
                <Select
                  label="Compare by"
                  value={by}
                  on={setBy}
                  options={[
                    "Surface",
                    "Setting",
                    "Location",
                    "Temperature",
                    "Sprays",
                  ]}
                />
              </div>
              <Chart
                units=" h"
                values={[...groups].map(([s, ns]) => [s, mean(ns)!, ns.length])}
              />
              {(groups.size < 2 ||
                [...groups.values()].some((v) => v.length < 3)) && (
                <p>
                  Too few observations for a reliable comparison. Aim for at
                  least three normal wears per condition.
                </p>
              )}
            </div>
          )}
          <h3>Personal results</h3>
          {!rows.length && (
            <Empty>
              No tests recorded.{" "}
              {items.length < (pair ? 2 : 1) &&
                "Add more fragrances to your locker to begin."}
            </Empty>
          )}
          {rows.map((t) => (
            <button className="idea" key={t.id} onClick={() => setTest(t)}>
              <div>
                {name(t.f)}
                {t.second ? " → " + name(t.second) : ""}
                <p>
                  {[
                    dateLabel(t.at),
                    t.surface,
                    t.hours != null ? t.hours + " h" : "",
                    t.rating && t.rating + "/5",
                    t.memo,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <ChevronRight />
            </button>
          ))}
        </>
      )}
    </>
  );
}
export function Lab() {
  const [mode, setMode] = useState("Layering");
  return (
    <>
      <div className="heading">
        <small>Experiments & education</small>
        <h1>Lab</h1>
      </div>
      <Tabs
        options={["Layering", "Longevity", "Note encyclopedia"]}
        value={mode}
        on={setMode}
      />
      {mode === "Note encyclopedia" ? (
        <Notes />
      ) : (
        <Experiments key={mode} pair={mode === "Layering"} />
      )}
    </>
  );
}
