import { useState } from "react";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useApp,
  Empty,
  Row,
  Field,
  Rating,
  Save,
  Tabs,
  FragranceSelect,
  num,
  val,
  dateLabel,
  money,
} from "./ui";
import { now, uid, type Wear, occasions } from "./model";
import { season, mean, tempIn, tempOut, stats } from "./engine";
export function WearForm({ id, wear: w }: { id?: string; wear?: Wear }) {
  const { save, d, weather, temp } = useApp(),
    u = d.prefs.unit;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const wear: Wear = {
          id: w?.id || uid(),
          f: val(f, "f"),
          at: val(f, "at"),
          occasion: val(f, "occasion"),
          weather: val(f, "weather"),
          temp: tempIn(num(f, "temp"), u),
          sprays: num(f, "sprays"),
          method: val(f, "method"),
          enjoy: num(f, "enjoy"),
          hours: num(f, "hours"),
          projection: val(f, "projection"),
          compliments: num(f, "compliments"),
          memo: val(f, "memo"),
        };
        save(
          { wears: [wear, ...d.wears.filter((a) => a.id !== wear.id)] },
          w ? "Wear updated" : "Wear logged",
          true,
        );
      }}
    >
      <h2>{w ? "Edit wear" : "Log wear"}</h2>
      <label>
        Fragrance
        <FragranceSelect value={w?.f || id} />
      </label>
      <Field
        name="at"
        type="datetime-local"
        label="Date and time"
        value={w?.at || now()}
        required
      />
      <div className="fields">
        <Field
          label="Occasion"
          name="occasion"
          options={occasions}
          value={w ? w.occasion : d.prefs.occasion}
        />
        <Field
          name="sprays"
          label="Sprays"
          type="number"
          value={w?.sprays}
          step={1}
        />
      </div>
      <details open={!!w}>
        <summary>More details</summary>
        <Rating name="enjoy" value={w?.enjoy} label="Personal enjoyment" />
        <div className="fields">
          <Field
            label="Weather"
            name="weather"
            value={w ? w.weather : weather}
          />
          <Field
            label={"Temperature °" + u}
            type="number"
            name="temp"
            min={-150}
            value={tempOut(w ? w.temp : temp, u)}
          />
          <Field
            label="Application"
            name="method"
            options={["Skin", "Clothing", "Both", "After shaving", "Other"]}
            value={w?.method}
          />
          <Field
            label="Longevity (hours)"
            name="hours"
            type="number"
            value={w?.hours}
          />
          <Field
            label="Projection"
            name="projection"
            options={["Close", "Moderate", "Strong"]}
            value={w?.projection}
          />
          <Field
            label="Compliments"
            name="compliments"
            type="number"
            step={1}
            value={w?.compliments}
          />
        </div>
        <Field
          name="memo"
          type="textarea"
          label="Personal notes"
          value={w?.memo}
        />
      </details>
      <Save>{w ? "Save changes" : "Save wear"}</Save>
      {w && (
        <button
          type="button"
          className="danger"
          onClick={() => {
            if (confirm("Delete this wear permanently?"))
              save(
                { wears: d.wears.filter((a) => a.id !== w.id) },
                "Wear deleted",
                true,
              );
          }}
        >
          Delete wear
        </button>
      )}
    </form>
  );
}
export function Chart({
  values,
  units = "",
  on,
}: {
  values: [string, number, number?][];
  units?: string;
  on?: (s: string) => void;
}) {
  const [active, set] = useState(""),
    max = Math.max(0.01, ...values.map((v) => v[1]));
  return (
    <div className="chart">
      {values.map(([s, n, count]) => (
        <button
          key={s}
          onClick={() => {
            set(active === s ? "" : s);
            on?.(s);
          }}
          aria-pressed={active === s}
        >
          <span>{s}</span>
          <strong>
            {Number(n.toFixed(2))}
            {units} {count != null && "· n=" + count}
          </strong>
          <i style={{ width: (100 * n) / max + "%" }} />
          {active === s && (
            <small>
              {count != null
                ? count < 3
                  ? "Small sample"
                  : "Personal average"
                : Math.round((n / values.reduce((a, v) => a + v[1], 0)) * 100) +
                  "% of records"}
            </small>
          )}
        </button>
      ))}
    </div>
  );
}
export function Insights({ ws }: { ws: Wear[] }) {
  const { d, items, get } = useApp(),
    [metric, setMetric] = useState("Wears");
  const label = (id: string) =>
    get(id).brand + " " + get(id).name + " " + get(id).type;
  const counts = new Map<string, Wear[]>();
  for (const w of ws) {
    const k =
      metric === "Season"
        ? season(+w.at.slice(5, 7) - 1, (d.prefs.coords?.[0] ?? 0) < 0)
        : metric === "Month"
          ? w.at.slice(0, 7)
          : metric === "Occasion"
            ? w.occasion || "Unspecified"
            : w.f;
    if (!counts.has(k)) counts.set(k, []);
    counts.get(k)!.push(w);
  }
  const m = (
    {
      Enjoyment: "enjoy",
      Longevity: "hours",
      Sprays: "sprays",
      Compliments: "compliments",
    } as const
  )[metric as "Enjoyment" | "Longevity" | "Sprays" | "Compliments"];
  const values: [string, number, number?][] = [];
  for (const [k, v] of counts) {
    if (!m) {
      values.push([metric === "Wears" ? label(k) : k, v.length]);
      continue;
    }
    const valid = v.filter((w) => w[m] != null);
    if (valid.length >= (metric === "Compliments" ? 5 : 1))
      values.push([label(k), mean(valid.map((w) => w[m]))!, valid.length]);
  }
  values.sort((a, b) =>
    metric === "Month" ? a[0].localeCompare(b[0]) : b[1] - a[1],
  );
  const favorites = items.filter((i) => i.fav).map((i) => i.p.name);
  return (
    <>
      <p>
        {ws.length} wears on {new Set(ws.map((w) => w.at.slice(0, 10))).size}{" "}
        days · Favourites: {favorites.join(", ") || "None selected"}
      </p>
      <Tabs
        options={[
          "Wears",
          "Month",
          "Season",
          "Occasion",
          "Enjoyment",
          "Longevity",
          "Sprays",
          "Compliments",
        ]}
        value={metric}
        on={setMetric}
      />
      <p>
        {m ? "Average per recorded wear. Missing values excluded. " : ""}
        {metric === "Compliments"
          ? "At least five recorded values required. "
          : ""}
        Small samples can be misleading.
      </p>
      {values.length ? (
        <Chart
          values={values}
          units={
            metric === "Longevity" ? " h" : metric === "Enjoyment" ? "/5" : ""
          }
        />
      ) : (
        <Empty>More observations needed for this measure.</Empty>
      )}
      <h3>Recorded usage</h3>
      {[...new Set(ws.map((w) => w.f))].map((k) => {
        const i = d.items[k],
          { cost, used, known } = stats(
            i,
            ws.filter((w) => w.f === k),
          );
        return known ? (
          <p key={k}>
            {label(k)} · {used} sprays across {known} logs{" "}
            {cost != null && " · est. " + money(cost, i.currency) + "/wear"}
          </p>
        ) : null;
      })}
      {!ws.some((w) => w.sprays != null) && (
        <p>Record sprays to track usage.</p>
      )}
    </>
  );
}
export function Journal() {
  const { d, items, open, get, go } = useApp(),
    [mode, setMetric] = useState("Timeline"),
    [filter, setFilter] = useState(""),
    [month, set] = useState(new Date()),
    [day, setDay] = useState("");
  const ws = d.wears
    .filter((w) => !filter || filter === w.f)
    .sort((a, b) => b.at.localeCompare(a.at));
  const y = month.getFullYear(),
    m = month.getMonth(),
    start = new Date(y, m, 1),
    prefix = now(start).slice(0, 7);
  const move = (dx: number) => {
    set(new Date(y, m + dx, 1));
    setDay("");
  };
  const view = ws.filter(
    (w) => mode !== "Calendar" || w.at.startsWith(day || prefix),
  );
  return (
    <>
      <div className="heading between">
        <div>
          <small>Personal history</small>
          <h1>Journal</h1>
        </div>
        {!!items.length && (
          <button className="primary" onClick={() => open({ kind: "wear" })}>
            <Plus />
            Log wear
          </button>
        )}
      </div>
      <div className="between wrap">
        <Tabs
          value={mode}
          options={["Timeline", "Calendar", "Insights"]}
          on={setMetric}
        />
        <select
          value={filter}
          aria-label="Filter by fragrance"
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All fragrances</option>
          {[
            ...new Set([
              ...items.map((i) => i.p.id),
              ...d.wears.map((w) => w.f),
            ]),
          ].map((id) => (
            <option key={id} value={id}>
              {get(id).name} {get(id).type}
            </option>
          ))}
        </select>
      </div>
      <div className={mode === "Calendar" ? "split" : ""}>
        {mode === "Calendar" && (
          <div className="panel">
            <div className="between">
              <button aria-label="Previous month" onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              <h3>
                {month.toLocaleDateString("en", {
                  month: "long",
                  year: "numeric",
                })}
              </h3>
              <button aria-label="Next month" onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </div>
            <div className="calendar">
              {"SMTWTFS".split("").map((s, j) => (
                <span key={j}>{s}</span>
              ))}
              {Array.from(
                { length: new Date(y, m + 1, 0).getDate() },
                (_, j) => {
                  const date = now(new Date(y, m, j + 1)).slice(0, 10),
                    n = ws.filter((w) => w.at.startsWith(date)).length;
                  return (
                    <button
                      key={j}
                      style={
                        j === 0 ? { gridColumnStart: start.getDay() + 1 } : {}
                      }
                      aria-label={date + " · " + n + " wears"}
                      aria-pressed={day === date}
                      onClick={() => setDay(day === date ? "" : date)}
                    >
                      {j + 1}
                      {n > 0 && <i />}
                    </button>
                  );
                },
              )}
            </div>
          </div>
        )}
        <div>
          {mode === "Insights" && ws.length ? (
            <Insights ws={ws} />
          ) : view.length ? (
            view.map((w) => (
              <Row
                key={w.id}
                p={get(w.f)}
                why={[
                  dateLabel(w.at),
                  w.occasion,
                  w.enjoy && w.enjoy + "/5",
                  w.memo,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                on={() => open({ kind: "wear", wear: w })}
              />
            ))
          ) : (
            <Empty>
              No wears here yet.{" "}
              {items.length ? (
                "Log a wear to start your history."
              ) : (
                <button className="link" onClick={() => go("Locker")}>
                  Add a fragrance first
                </button>
              )}
            </Empty>
          )}
        </div>
      </div>
    </>
  );
}
