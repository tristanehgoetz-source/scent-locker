import { useEffect, useState } from "react";
import { MapPin, LocateFixed } from "lucide-react";
import { useApp, Field, Save, num, val, Link } from "./ui";
import { tempIn, tempOut } from "./engine";
import { type Prefs } from "./model";
function decode(code: number) {
  return code === 0
    ? "Clear"
    : code === 1
      ? "Mostly clear"
      : code === 2
        ? "Partly cloudy"
        : code === 3
          ? "Overcast"
          : code < 50
            ? "Fog"
            : code < 60
              ? "Drizzle"
              : code < 70
                ? "Rain"
                : code < 80
                  ? "Snow"
                  : code < 83
                    ? "Rain showers"
                    : code < 90
                      ? "Snow showers"
                      : "Thunderstorms";
}
export function useWeather(p: Prefs) {
  const [live, set] = useState<{
      key: string;
      temp: number;
      weather: string;
    }>(),
    key = p.coords?.join(",");
  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    async function update() {
      try {
        const [a, b] = key!.split(",");
        const response = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=" +
            a +
            "&longitude=" +
            b +
            "&current=temperature_2m,weather_code",
          { signal: AbortSignal.timeout(9000) },
        );
        const { current: c } = await response.json();
        if (
          !Number.isFinite(c.temperature_2m) ||
          !Number.isFinite(c.weather_code)
        )
          throw Error();
        if (!cancelled)
          set({
            key: key!,
            temp: c.temperature_2m,
            weather: decode(c.weather_code),
          });
      } catch {
        if (!cancelled) set(undefined);
      }
    }
    update();
    const timer = setInterval(update, 1800000);
    window.addEventListener("online", update);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("online", update);
    };
  }, [key]);
  return live && live.key === key
    ? { ...live, live: true }
    : { temp: p.temp, weather: p.weather, live: false };
}
type City = {
  name: string;
  admin1: string;
  country: string;
  latitude: number;
  longitude: number;
};
export function Weather() {
  const {
      prefs,
      d: { prefs: p },
      live,
      temp,
      weather,
    } = useApp(),
    [results, setResults] = useState<City[]>([]),
    [status, setStatus] = useState("");
  const choose = (city: string, a: number, b: number) =>
    prefs({ city, coords: [+a.toFixed(2), +b.toFixed(2)] }, true);
  return (
    <>
      <h2>Weather</h2>
      <p>
        {p.city && p.city + " · "}
        {live
          ? tempOut(temp, p.unit) + "°" + p.unit + " " + weather
          : p.coords
            ? "Live conditions unavailable or loading. Using manual context."
            : "Using manual context."}
      </p>
      <p>
        City searches and rounded coordinates go to{" "}
        <Link url="https://open-meteo.com/">Open-Meteo</Link> for local
        conditions. Optional, for personal use.
      </p>
      <button
        className="outline"
        onClick={() => {
          setStatus("Locating…");
          navigator.geolocation
            ? navigator.geolocation.getCurrentPosition(
                (x) =>
                  choose(
                    "Current location",
                    x.coords.latitude,
                    x.coords.longitude,
                  ),
                () =>
                  setStatus(
                    "Location unavailable. Search a city or use manual conditions.",
                  ),
                { timeout: 10000 },
              )
            : setStatus("Location unavailable.");
        }}
      >
        <LocateFixed />
        Use my location
      </button>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const q = val(new FormData(e.currentTarget), "city");
          setStatus("Searching…");
          setResults([]);
          try {
            const r = await fetch(
              "https://geocoding-api.open-meteo.com/v1/search?name=" +
                encodeURIComponent(q) +
                "&count=6",
              { signal: AbortSignal.timeout(9000) },
            );
            const a = (await r.json()).results || [];
            setResults(a);
            setStatus(a.length ? "" : "No cities found.");
          } catch {
            setStatus("Search unavailable. Enter conditions below.");
          }
        }}
      >
        <div className="row">
          <input
            name="city"
            placeholder="Town or city"
            aria-label="Town or city"
            required
            minLength={2}
          />
          <button className="outline">Search</button>
        </div>
      </form>
      <span role="status">{status}</span>
      {results.map((c, j) => (
        <button
          className="link"
          key={j}
          onClick={() => choose(c.name, c.latitude, c.longitude)}
        >
          <MapPin />
          {[c.name, c.admin1, c.country].filter(Boolean).join(", ")}
        </button>
      ))}
      {p.coords && (
        <button
          className="link"
          onClick={() => prefs({ coords: undefined, city: "" })}
        >
          Clear saved location
        </button>
      )}
      <hr />
      <h3>Manual conditions</h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          prefs(
            {
              weather: val(f, "weather"),
              temp: tempIn(num(f, "temp"), p.unit),
              ...(f.has("manual") ? { coords: undefined, city: "" } : {}),
            },
            true,
          );
        }}
      >
        <div className="fields">
          <Field
            name="temp"
            type="number"
            min={-150}
            label={"Temperature °" + p.unit}
            value={tempOut(p.temp, p.unit)}
          />
          <Field
            name="weather"
            options={["Clear", "Cloudy", "Rain", "Snow", "Fog", "Hot", "Cold"]}
            value={p.weather}
            label="Conditions"
          />
        </div>
        {p.coords && (
          <label className="check">
            <input type="checkbox" name="manual" />
            Clear location and use manual conditions only
          </label>
        )}
        <Save>Save conditions</Save>
      </form>
    </>
  );
}
