import { matchPhoto, PersonalPhoto } from "./photos";
import { useState } from "react";
import { Plus, Bookmark, Scale, PenLine } from "lucide-react";
import {
  useApp,
  Empty,
  Card,
  Row,
  Log,
  Field,
  Rating,
  Find,
  Select,
  Save,
  Link,
  Fav,
  val,
  num,
  dateLabel,
  money,
} from "./ui";
import { categories, now, uid, type P, type Item } from "./model";
import { stats, similar, mean, mood } from "./engine";
import { after, material, norm } from "./library";
import { blank } from "./editions";
import { Art } from "./ui";
export function Locker() {
  const { items, open, d } = useApp(),
    [q, setQuery] = useState(""),
    [filter, setFilter] = useState("All types"),
    [sort, setSort] = useState("Date added");
  const uses = (i: Item) => d.wears.filter((w) => w.f === i.p.id).length;
  const list = items
    .filter(
      ({ p, fav }) =>
        (filter === "All types" ||
          filter === p.type ||
          (filter === "Favourites" && fav) ||
          (filter === "Aftershaves" && after(p))) &&
        norm([p.name, p.brand, p.notes, p.type].join(" ")).includes(norm(q)),
    )
    .sort((a, b) =>
      sort === "Name"
        ? a.p.name.localeCompare(b.p.name)
        : sort === "Brand"
          ? a.p.brand.localeCompare(b.p.brand)
          : sort === "Rating"
            ? (b.rating || 0) - (a.rating || 0)
            : sort === "Usage"
              ? uses(b) - uses(a)
              : (b.added || "").localeCompare(a.added || ""),
    );
  return (
    <>
      <div className="heading between">
        <div>
          <small>{items.length} in your collection</small>
          <h1>Locker</h1>
        </div>
        <button className="primary" onClick={() => open({ kind: "add" })}>
          <Plus />
          Add fragrance
        </button>
      </div>
      <div className="filters">
        <Find value={q} on={setQuery} placeholder="Search your locker" />
        <Select
          label="Filter locker"
          value={filter}
          on={setFilter}
          options={[
            "All types",
            "Favourites",
            "Aftershaves",
            ...new Set(items.map((i) => i.p.type).filter(Boolean)),
          ]}
        />
        <Select
          label="Sort by"
          value={sort}
          on={setSort}
          options={["Date added", "Name", "Brand", "Rating", "Usage"]}
        />
      </div>
      <div className="cards">
        {list.map((i) => (
          <Card key={i.p.id} p={i.p} />
        ))}
      </div>
      {!list.length && (
        <Empty>
          {items.length
            ? "No matching fragrances."
            : "Your locker is empty. Add a fragrance to begin."}
        </Empty>
      )}
    </>
  );
}
export function Edit({ id }: { id?: string }) {
  const { d, get, put } = useApp(),
    i = id ? d.items[id] : undefined,
    p = id ? get(id) : blank;
  const [photo, setPhoto] = useState(i?.photo),
    [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        const f = new FormData(e.currentTarget);
        const list = (s: string) =>
          Array.from(
            new Set(
              val(f, s)
                .split(",")
                .map((n) => n.trim())
                .filter(Boolean)
                .map((n) => material(n)?.[0] || n),
            ),
          );
        const top = list("top"),
          heart = list("heart"),
          base = list("base");
        const concentration = val(f, "type");
        const canonical =
          (
            {
              edt: "Eau de Toilette",
              edp: "Eau de Parfum",
              edc: "Eau de Cologne",
              aftershave: "Aftershave",
            } as Record<string, string>
          )[concentration.toLowerCase()] || concentration;
        const next: P = {
          ...p,
          id: p.id || uid(),
          brand: val(f, "brand"),
          name: val(f, "name"),
          type: canonical,
          gender: val(f, "gender") as P["gender"],
          year: num(f, "year"),
          family: val(f, "family"),
          top,
          heart,
          base,
          notes: [...new Set([...top, ...heart, ...base, ...list("notes")])],
          accords: list("accords"),
          perfumer: val(f, "perfumer"),
          description: val(f, "description"),
        };
        const size = num(f, "size"),
          remaining = num(f, "remaining");
        if (size && remaining != null && remaining > size)
          return alert("Remaining amount exceeds bottle size.");
        put(
          next,
          {
            owned: true,
            photo,
            added: i?.added || now(),
            edited: JSON.stringify(next) !== JSON.stringify(p) || i?.edited,
            rating: num(f, "rating"),
            memo: val(f, "memo"),
            size,
            remaining,
            purchase: val(f, "purchase") || undefined,
            price: num(f, "price"),
            currency: val(f, "currency") as Item["currency"],
            gift: f.has("gift"),
            prior: num(f, "prior"),
            perMl: num(f, "perMl"),
          },
          "Fragrance saved",
          true,
        );
      }}
    >
      <h2>{id ? "Edit fragrance" : "Custom fragrance"}</h2>
      <div className="fields">
        <Field name="brand" label="Brand" value={p.brand} required />
        <Field name="name" label="Name" value={p.name} required />
        <Field
          label="Concentration or type"
          name="type"
          value={p.type}
          placeholder="EDT, Aftershave…"
        />
        <Field
          label="Category"
          name="gender"
          options={[...categories, "Unknown"]}
          required
          value={p.gender}
        />
      </div>
      <PersonalPhoto
        photo={photo}
        change={setPhoto}
        busy={busy}
        setBusy={setBusy}
      />
      <details open={!id}>
        <summary>Fragrance details</summary>
        <div className="fields">
          <Field
            label="Release year"
            name="year"
            value={p.year}
            type="number"
            step={1}
            max={new Date().getFullYear() + 1}
          />
          <Field label="Perfumer" name="perfumer" value={p.perfumer} />
          <Field label="Family" name="family" value={p.family} />
          <Field label="Accords" name="accords" value={p.accords.join(", ")} />
        </div>
        <p>Separate notes and accords with commas.</p>
        {(["top", "heart", "base", "notes"] as const).map((k, j) => (
          <Field
            key={k}
            label={["Top", "Heart", "Base", "Unplaced notes"][j]}
            name={k}
            value={p[k]
              .filter(
                (n) =>
                  k !== "notes" ||
                  ![...p.top, ...p.heart, ...p.base].includes(n),
              )
              .join(", ")}
          />
        ))}
        <Field
          label="Description"
          type="textarea"
          name="description"
          value={p.description}
        />
      </details>
      <Rating value={i?.rating} />
      <Field
        name="memo"
        label="Personal notes"
        type="textarea"
        value={i?.memo}
      />
      <details>
        <summary>Bottle tracking</summary>
        <div className="fields">
          <Field
            label="Size (ml)"
            name="size"
            value={i?.size}
            type="number"
            min={0.01}
          />
          <Field
            label="Remaining (ml)"
            name="remaining"
            value={i?.remaining}
            type="number"
          />
          <Field
            label="Purchase date"
            name="purchase"
            value={i?.purchase}
            type="date"
          />
          <Field
            label="Purchase price"
            name="price"
            value={i?.price}
            type="number"
          />
          <Field
            label="Currency"
            name="currency"
            value={i?.currency || d.prefs.currency}
            options={["CAD", "USD", "EUR", "GBP", "AUD"]}
            required
          />
          <label className="check">
            <input type="checkbox" name="gift" defaultChecked={i?.gift} />
            Gift
          </label>
          <Field
            label="Est. sprays per ml"
            name="perMl"
            value={i?.perMl}
            type="number"
            min={0.01}
          />
          <Field
            label="Sprays before tracking"
            name="prior"
            value={i?.prior}
            type="number"
            step={1}
          />
        </div>
        <p>
          Manual remaining amount overrides the spray estimate until cleared.
          Estimates use recorded sprays only. Enter a price only if known.
        </p>
      </details>
      {busy ? <p>Preparing photo…</p> : <Save>Save fragrance</Save>}
    </form>
  );
}
export function Bottle({ i }: { i: Item }) {
  const { d } = useApp(),
    ws = d.wears.filter((w) => w.f === i.p.id),
    { left, cost, eta, used, known } = stats(i, ws);
  return (
    <>
      <h3>Bottle details</h3>
      <p>
        {[
          i.gift ? "Gift" : "",
          i.size ? i.size + " ml" : "",
          i.price != null ? money(i.price, i.currency) : "",
          i.purchase,
          i.perMl ? i.perMl + " sprays/ml (est.)" : "",
          known || i.prior != null
            ? used + (i.prior || 0) + " sprays recorded"
            : "",
          left != null
            ? left.toFixed(1) +
              " ml left " +
              (i.remaining != null ? "(manual)" : "(est.)")
            : "",
          cost != null
            ? money(cost, i.currency) +
              " per wear (est. from " +
              known +
              " logs)"
            : "",
          eta ? "Est. depletion " + eta.toLocaleDateString() : "",
        ]
          .filter(Boolean)
          .join(" · ") || "Edit this fragrance to add optional bottle details."}
      </p>
      {left != null && i.size && (
        <progress aria-label="Remaining" value={left} max={i.size} />
      )}
    </>
  );
}
export function Profile({ id }: { id: string }) {
  const { get, d, put, pool, open, compare, toggle } = useApp(),
    p = get(id),
    i = d.items[id],
    ws = d.wears
      .filter((w) => w.f === id)
      .sort((a, b) => b.at.localeCompare(a.at));
  const query = encodeURIComponent(p.brand + " " + p.name + " " + p.type);
  const related = pool
    .filter((q) => q.id !== id && !after(q))
    .map((q) => ({ q, s: similar(q, p) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);
  const layers = [
    p.top,
    p.heart,
    p.base,
    p.notes.filter((n) => ![...p.top, ...p.heart, ...p.base].includes(n)),
  ];
  const avg = mean(ws.map((w) => w.hours));
  const image = matchPhoto(p);
  return (
    <>
      <div className="intro">
        <Art p={p} />
        <div>
          <small>{p.brand}</small>
          <h2>{p.name}</h2>
          <p>
            {[p.type, p.gender === "Unknown" ? "" : p.gender, p.year]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {p.perfumer}
        </div>
      </div>
      <div className="row wrap">
        {i?.owned ? (
          <>
            <Log p={p} />
            <button
              className="outline"
              onClick={() => open({ kind: "edit", id })}
            >
              <PenLine />
              Edit
            </button>
            <Fav p={p} />
          </>
        ) : (
          <button
            className="primary"
            onClick={() =>
              put(
                p,
                { owned: true, added: now(), wish: false },
                "Added to locker",
              )
            }
          >
            <Plus />
            Add to locker
          </button>
        )}
        <button
          className="outline"
          aria-pressed={!!i?.wish}
          onClick={() => put(p, { wish: !i?.wish })}
        >
          <Bookmark />
          Wishlist
        </button>
        <button
          className="outline"
          aria-pressed={compare.includes(id)}
          onClick={() => toggle(id)}
        >
          <Scale />
          {compare.includes(id) ? "Selected" : "Compare"}
        </button>
      </div>
      {compare.length > 0 && (
        <button className="link" onClick={() => open({ kind: "compare" })}>
          Compare fragrances ({compare.length}/3)
        </button>
      )}
      <small>{i?.edited ? "Your edited profile" : "Fragrance profile"}</small>
      <p>{p.description}</p>
      <strong>
        {[p.family, ...p.accords.filter((a) => norm(a) !== norm(p.family))]
          .filter(Boolean)
          .join(" · ")}
      </strong>
      {p.notes.length > 0 && (
        <div className="pyramid">
          {layers.map((notes, j) =>
            notes.length ? (
              <div key={j}>
                <small>{["Top", "Heart", "Base", "Notes"][j]}</small>
                {notes.map((n) => (
                  <button key={n} onClick={() => open({ kind: "note", id: n })}>
                    {n}
                  </button>
                ))}
              </div>
            ) : null,
          )}
        </div>
      )}
      {!after(p) && p.notes.length > 0 && (
        <p>
          Occasion ideas ·{" "}
          {mood(p).light
            ? "Daytime or work"
            : mood(p).rich
              ? "Dinner or an evening out"
              : "Try on a quiet day"}
          {mood(p).light && mood(p).rich ? " or a relaxed evening" : ""}.
        </p>
      )}
      {p.performance && <p>{p.performance}</p>}
      {!!(p.seasons.length || p.times.length) && (
        <p>
          Suggested for {p.seasons.join(", ")} · {p.times.join(", ")}. Wear in
          any season.
        </p>
      )}
      <div className="row wrap">
        {p.official && <Link url={p.official}>Brand</Link>}
        {p.id === "dior-fahrenheit-toilette" && (
          <Link url="https://www.fragrancex.com/products/christian-dior/fahrenheit-cologne">
            Launch year
          </Link>
        )}
        {p.source && (
          <Link url={p.source}>
            {p.source.includes("scento.com") ? "Scento" : "FragranceX"}
          </Link>
        )}
        {p.reference && <Link url={p.reference}>Parfumo</Link>}
      </div>
      {i?.photo ? (
        <p>Your bottle photo · saved locally</p>
      ) : image ? (
        <p>
          Photo · <Link url={image.source}>{image.credit}</Link> ·{" "}
          <Link url={image.terms}>{image.license}</Link>
        </p>
      ) : (
        <p>
          No verified bottle photo for this edition.
          {i?.owned ? " You can add your own in Edit." : ""}
        </p>
      )}
      {i?.owned && (
        <>
          <hr />
          <small>Your observations</small>
          <p>
            {i.rating ? i.rating + "/5 · " : ""}
            {i.memo || "No personal notes yet."}
          </p>
          <Bottle i={i} />
        </>
      )}
      {ws.length > 0 && (
        <details>
          <summary>Wear history · {ws.length}</summary>
          {avg != null && (
            <p>
              Observed longevity {avg.toFixed(1)} h · n=
              {ws.filter((w) => w.hours != null).length}
            </p>
          )}
          {ws.map((w) => (
            <button
              className="link"
              key={w.id}
              onClick={() => open({ kind: "wear", wear: w })}
            >
              {dateLabel(w.at)} · {w.occasion} {w.projection}
            </button>
          ))}
        </details>
      )}
      <details>
        <summary>Interest & shopping</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            put(
              p,
              { interest: num(new FormData(e.currentTarget), "interest") },
              "Interest saved",
            );
          }}
        >
          <Rating name="interest" label="Interest" value={i?.interest} />
          <Save>Save interest</Save>
        </form>
        <p>
          {d.prefs.budget != null
            ? "Your budget is " + money(d.prefs.budget, d.prefs.currency) + ". "
            : ""}
          External searches only. Check the edition, price and availability
          directly.
        </p>
        <div className="row wrap">
          <Link url={"https://www.sephora.com/ca/en/search?keyword=" + query}>
            Sephora Canada
          </Link>
          <Link
            url={
              "https://www.google.ca/search?q=" +
              query +
              "+sample+decant+Canada"
            }
          >
            Search samples in Canada
          </Link>
        </div>
      </details>
      {related.length > 0 && (
        <>
          <h3>Similar profiles</h3>
          <p>Shared notes, accords and family. Scent impressions may differ.</p>
          {related.map(({ q }) => (
            <Row key={q.id} p={q} />
          ))}
        </>
      )}
      {i?.owned && (
        <button
          className="danger"
          onClick={() => {
            if (
              confirm(
                "Remove " +
                  p.name +
                  " from your locker? Your history and notes will be kept.",
              )
            )
              put(p, { owned: false, fav: false }, "Removed from locker", true);
          }}
        >
          Remove from locker
        </button>
      )}
    </>
  );
}
