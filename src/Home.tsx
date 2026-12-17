import { matchPhoto } from "./photos";
import { useEffect, useState } from "react";
import {
  CloudSun,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Sparkles,
  SlidersHorizontal,
  CalendarDays,
  Heart,
  MapPin,
  CloudRain,
} from "lucide-react";
import { daily, suggest, tempOut } from "./engine";
import { after } from "./library";
import { occasions, levels, settings } from "./model";
import {
  useApp,
  Empty,
  Card,
  Row,
  Log,
  Section,
  Select,
  Art,
  dateLabel,
} from "./ui";
export function Picks() {
  const { items, d, weather, temp, prefs } = useApp();
  const choices = daily(items, d, temp, weather);
  const picks = choices.filter((r) => r.recommended);
  const groups = [
    { title: "Today’s pick", rows: picks.slice(0, 1) },
    { title: "Alternatives", rows: picks.slice(1) },
    { title: "Other fragrances", rows: choices.filter((r) => !r.recommended) },
    {
      title: "Aftershaves",
      rows: items
        .filter((i) => after(i.p))
        .map(({ p }) => ({ p, why: "For after shaving" })),
    },
  ];
  return (
    <>
      <h2>Today’s options</h2>
      <label>
        Occasion
        <Select
          label="Occasion"
          options={occasions}
          value={d.prefs.occasion}
          on={(occasion) => prefs({ occasion })}
        />
      </label>
      <div className="fields">
        <label>
          Intensity
          <Select
            label="Intensity"
            options={levels}
            value={d.prefs.intensity}
            on={(intensity) => prefs({ intensity })}
          />
        </label>
        <label>
          Setting
          <Select
            label="Setting"
            options={settings}
            value={d.prefs.place}
            on={(place) => prefs({ place })}
          />
        </label>
      </div>
      {groups.map(
        ({ title, rows }) =>
          rows.length > 0 && (
            <section key={title} aria-label={title}>
              <h3>{title}</h3>
              {rows.map(({ p, why }) => (
                <Row
                  key={p.id}
                  p={p}
                  why={why}
                  action={<Log p={p} compact />}
                />
              ))}
            </section>
          ),
      )}
      <p>
        Weather, season and occasion come first. Recent wears help break close
        ties. Favourites get a small bonus. You can log any scent.
      </p>
    </>
  );
}
export function Home() {
  const { d, items, go, open, prefs, weather, temp, pool, live } = useApp(),
    [idx, set] = useState(0);
  const date = new Date(),
    h = date.getHours(),
    rank = daily(items, d, temp, weather, undefined, date).filter(
      (r) => r.recommended,
    ),
    selected = rank[idx] ? idx : 0,
    pick = rank[selected],
    fav = items.find((i) => i.fav),
    p = pick?.p;
  const today = date.toDateString();
  useEffect(() => set(0), [d, temp, weather, today]);
  const wc = tempOut(temp, d.prefs.unit),
    recs = suggest(pool, items, d).slice(0, 3);
  const owned = [...items].sort((a, b) => Number(b.fav) - Number(a.fav));
  const w = [...d.wears].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 3);
  return (
    <>
      <div className="greeting between">
        <div>
          <small>
            {date.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </small>
          <h1>
            Good {h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"}
            <em>.</em>
          </h1>
        </div>
        <button className="weather" onClick={() => open({ kind: "weather" })}>
          {/rain/i.test(weather) ? <CloudRain /> : <CloudSun />}
          <div>
            {wc != null ? (
              <>
                <b>
                  {wc}°{d.prefs.unit}
                </b>{" "}
                {weather}
              </>
            ) : (
              weather || "Set weather"
            )}
            <span>
              <MapPin />
              {d.prefs.coords && !live
                ? "Weather unavailable"
                : d.prefs.city || "Set location"}
            </span>
          </div>
          <ChevronDown />
        </button>
      </div>
      {p ? (
        <section
          className={
            "hero " +
            (matchPhoto(p)?.style === "ember" && !d.items[p.id].photo
              ? "fire"
              : "")
          }
          key={p.id}
        >
          <div className="scene">
            <Art p={p} hero />
          </div>
          <div className="heroCopy">
            <small className="pick">
              <Sparkles />
              {selected === 0 ? "Today’s pick" : "Alternative"}
            </small>
            <div className="title" aria-live="polite">
              <small>{p.brand}</small>
              <h2>{p.name}</h2>
              <div>{p.type}</div>
            </div>
            <p>{pick.why}</p>
            <div className="row">
              <Log p={p} />
              <button
                className="outline"
                onClick={() => open({ kind: "profile", id: p.id })}
              >
                View details
                <ChevronRight />
              </button>
            </div>
          </div>
          {rank.length > 1 && (
            <div className="arrows">
              <button
                aria-label="Previous pick"
                onClick={() => set((selected + rank.length - 1) % rank.length)}
              >
                <ChevronLeft />
              </button>
              <div className="dots">
                {rank.map((r, i) => (
                  <i
                    key={r.p.id}
                    className={i === selected ? "selected" : ""}
                  />
                ))}
              </div>
              <button
                aria-label="Next pick"
                onClick={() => set((selected + 1) % rank.length)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </section>
      ) : (
        <Empty>
          <h2>Choose a daily fragrance</h2>
          {items.some((i) => !after(i.p)) && (
            <p>
              No close match today. Adjust picks to choose from your locker.
            </p>
          )}
          <button className="primary" onClick={() => go("Discover")}>
            Explore fragrances
          </button>
        </Empty>
      )}
      <div className="controls">
        <div className="row">
          <span>Occasion</span>
          <div className="occasions">
            {(occasions.indexOf(d.prefs.occasion) > 4
              ? [...occasions.slice(0, 4), d.prefs.occasion]
              : occasions.slice(0, 5)
            ).map((x) => (
              <button
                aria-pressed={x === d.prefs.occasion}
                key={x}
                onClick={() => {
                  set(0);
                  prefs({ occasion: x });
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <Select
            label="Occasion"
            options={occasions}
            value={d.prefs.occasion}
            on={(occasion) => {
              set(0);
              prefs({ occasion });
            }}
          />
        </div>
        <button className="link" onClick={() => open({ kind: "picks" })}>
          <SlidersHorizontal />
          Adjust picks
        </button>
      </div>
      {rank.length > 1 && (
        <section className="alternatives" aria-label="Other daily picks">
          {rank.map(
            ({ p, why }, index) =>
              index !== selected && (
                <button key={p.id} onClick={() => set(index)}>
                  <Art p={p} thumbnail />
                  <div>
                    <small>
                      {index === 0 ? "Today’s pick" : "Alternative"} · {p.brand}
                    </small>
                    <h3>{p.name}</h3>
                    <span>{why}</span>
                  </div>
                  <ChevronRight />
                </button>
              ),
          )}
        </section>
      )}
      <Section title="Your locker" link="View locker" on={() => go("Locker")} />
      <div className="cards">
        {owned.slice(0, 4).map((i) => (
          <Card key={i.p.id} p={i.p} />
        ))}
      </div>
      {fav && (
        <div className="spot">
          <Heart fill="currentColor" />
          Favourite · {fav.p.brand} {fav.p.name}
          <button onClick={() => open({ kind: "profile", id: fav.p.id })}>
            View profile <ChevronRight />
          </button>
        </div>
      )}
      <div className="split">
        <div>
          <Section
            title="Recently worn"
            link="Journal"
            on={() => go("Journal")}
          />
          {w.map((a) => (
            <Row
              p={d.items[a.f].p}
              key={a.id}
              why={dateLabel(a.at)}
              on={() => open({ kind: "wear", wear: a })}
            />
          ))}
          {!w.length && (
            <Empty>
              <CalendarDays />
              <p>Log your first wear to begin your journal.</p>
              {items.length > 0 && <Log p={p || items[0].p} compact />}
            </Empty>
          )}
        </div>
        <div>
          <Section
            title="Picked for you"
            link="Discover"
            on={() => go("Discover")}
          />
          {recs.map((r) => (
            <Row key={r.p.id} {...r} />
          ))}
          {!recs.length && (
            <Empty>No matches in your selected categories.</Empty>
          )}
        </div>
      </div>
    </>
  );
}
