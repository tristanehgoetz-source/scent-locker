import { useState } from "react";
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
import { occasions, levels, settings, fahren } from "./model";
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
      {daily(items, d, temp, weather).map(({ p, why }) => (
        <div key={p.id}>
          <Row p={p} why={why} action={<Log p={p} compact />} />
        </div>
      ))}
      <p>
        Favourites, ratings, note preferences and enjoyment guide these
        suggestions. Weather and season are gentle cues. Wear what you love.
      </p>
      {items
        .filter((i) => after(i.p))
        .map(({ p }) => (
          <Row
            key={p.id}
            p={p}
            why="For after shaving"
            action={<Log p={p} compact />}
          />
        ))}
    </>
  );
}
export function Home() {
  const { d, items, go, open, prefs, weather, temp, pool, live } = useApp(),
    [idx, set] = useState(0);
  const date = new Date(),
    h = date.getHours(),
    rank = daily(items, d, temp, weather),
    pick = rank[idx % rank.length],
    fav = items.find((i) => i.fav),
    p = pick?.p;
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
          className={"hero " + (p.id === fahren ? "fire" : "")}
          key={p.id}
        >
          <div className="scene">
            {p.id === fahren ? (
              <img src="./hero.webp" alt="Fahrenheit · illustrative artwork" />
            ) : (
              <Art p={p} />
            )}
          </div>
          <div className="heroCopy">
            <small className="pick">
              <Sparkles />
              {idx % rank.length === 0 ? "Today’s pick" : "Another option"}
            </small>
            <div className="title">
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
                onClick={() => set((idx + rank.length - 1) % rank.length)}
              >
                <ChevronLeft />
              </button>
              <div className="dots">
                {rank.slice(0, 7).map((r, i) => (
                  <i
                    key={r.p.id}
                    className={i === (idx % rank.length) % 7 ? "selected" : ""}
                  />
                ))}
              </div>
              <button aria-label="Next pick" onClick={() => set(idx + 1)}>
                <ChevronRight />
              </button>
            </div>
          )}
        </section>
      ) : (
        <Empty>
          <h2>Choose a daily fragrance</h2>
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
