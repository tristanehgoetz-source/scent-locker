import { photoCount } from "./photos";
import { useState, useEffect } from "react";
import { ChevronRight, Download, MapPin, RefreshCcw } from "lucide-react";
import { useApp, Field, Save, Link, num, val } from "./ui";
import {
  categories,
  levels,
  settings,
  occasions,
  validate,
  initial,
  now,
  type Prefs,
} from "./model";
import { catalog } from "./library";
const service = "serviceWorker" in navigator ? navigator.serviceWorker : null;
let registration: ServiceWorkerRegistration | undefined;
if (import.meta.env.PROD && service) {
  service
    .register("./sw.js", { updateViaCache: "none" })
    .then((r) => (registration = r))
    .catch(() => {});
}
export function Settings() {
  const { d, prefs, open, save } = useApp(),
    p = d.prefs;
  const [offline, setOffline] = useState(false),
    [update, setUpdate] = useState(false),
    [status, setStatus] = useState("");
  useEffect(() => {
    function read() {
      setOffline(!!registration?.active);
      setUpdate(!!registration?.waiting);
    }
    read();
    const id = setInterval(read, 1200);
    return () => clearInterval(id);
  }, []);
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "scent-locker-" + now().slice(0, 10) + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  async function restore(file: File) {
    try {
      const data = validate(JSON.parse(await file.text()));
      if (
        confirm(
          "Replace all personal data with this backup of " +
            Object.values(data.items).filter((i) => i.owned).length +
            " bottles, " +
            data.wears.length +
            " wears and " +
            data.trials.length +
            " experiments? Export your current data first.",
        )
      ) {
        if (await save(data)) location.reload();
      }
    } catch {
      alert("Invalid or unsupported backup. Your current data is unchanged.");
    }
  }
  return (
    <>
      <h2>Settings</h2>
      <button
        className="between outline"
        onClick={() => open({ kind: "weather" })}
      >
        <MapPin />
        {p.city || "Location & weather"}
        <ChevronRight />
      </button>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          prefs(
            {
              groups: f.getAll("group") as Prefs["groups"],
              intensity: val(f, "intensity"),
              occasion: val(f, "occasion"),
              place: val(f, "place"),
              currency: val(f, "currency") as Prefs["currency"],
              budget: num(f, "budget"),
              unit: val(f, "unit") as Prefs["unit"],
              rotate: f.has("rotate"),
              contrast: f.has("contrast"),
            },
            true,
          );
        }}
      >
        <small>Daily recommendations</small>
        <div className="fields">
          <Field
            name="intensity"
            label="Intensity"
            options={levels}
            value={p.intensity}
            required
          />
          <Field
            name="place"
            label="Setting"
            options={settings}
            value={p.place}
            required
          />
          <Field
            name="occasion"
            label="Occasion"
            options={occasions}
            value={p.occasion}
            required
          />
          <Field
            name="unit"
            label="Temperature unit"
            options={["C", "F"]}
            value={p.unit}
            required
          />
        </div>
        <label className="check">
          <input type="checkbox" name="rotate" defaultChecked={p.rotate} />
          Give more weight to less-worn scents this week
        </label>
        <small>Personalized discovery</small>
        <p>
          Only categorized entries are used for personal picks. Global search
          includes all categories.
        </p>
        <div className="row wrap">
          {categories.map((g) => (
            <label key={g} className="check">
              <input
                type="checkbox"
                name="group"
                value={g}
                defaultChecked={p.groups.includes(g)}
              />
              {g}
            </label>
          ))}
        </div>
        <div className="fields">
          <Field
            name="currency"
            label="Currency"
            options={["CAD", "USD", "EUR", "GBP", "AUD"]}
            value={p.currency}
            required
          />
          <Field
            name="budget"
            label="Optional budget"
            value={p.budget}
            type="number"
          />
        </div>
        <label className="check">
          <input name="contrast" type="checkbox" defaultChecked={p.contrast} />
          Increase contrast
        </label>
        <Save>Save preferences</Save>
      </form>
      <hr />
      <h3>Personal data</h3>
      <p>
        Your locker lives in this browser. Export regularly, especially before
        clearing storage or changing devices. The backup includes saved locations,
        private notes and personal bottle photos.
      </p>
      <button className="outline" onClick={download}>
        <Download />
        Export backup
      </button>
      <label>
        Import backup
        <input
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) restore(file);
            e.target.value = "";
          }}
        />
      </label>
      <details>
        <summary>Reset locker</summary>
        <button
          className="danger"
          onClick={async () => {
            if (
              confirm(
                "Erase all personal records and restore the four starter products? This cannot be undone.",
              ) &&
              (await save(initial(catalog)))
            )
              location.reload();
          }}
        >
          Erase all personal data
        </button>
      </details>
      <hr />
      <h3>Scent Locker · 1.1.1</h3>
      <p role="status">
        {offline ? "Ready offline" : "Offline cache not ready"} ·{" "}
        {update ? "Update ready" : status || "No pending update"}
      </p>
      {registration && (
        <button
          className="outline"
          onClick={async () => {
            if (registration?.waiting) {
              service?.addEventListener(
                "controllerchange",
                () => location.reload(),
                { once: true },
              );
              registration.waiting.postMessage("activate");
            } else
              try {
                await registration?.update();
                setStatus(
                  registration?.installing
                    ? "Downloading update…"
                    : "Checked for updates",
                );
              } catch {
                setStatus("Update check unavailable");
              }
          }}
        >
          <RefreshCcw />
          {update ? "Apply update" : "Check for updates"}
        </button>
      )}
      <details>
        <summary>
          Library & credits · {catalog.size.toLocaleString()} fragrances
        </summary>
        <p>
          1,477 catalog records and material descriptions adapted from{" "}
          <Link url="https://www.scento.com/perfume-database">Scento</Link>{" "}
          under{" "}
          <Link url="https://creativecommons.org/licenses/by/4.0/">
            CC BY 4.0
          </Link>
          . Names and notes normalized. Selected categories added editorially.
          Three additional records reference brands, retailer listings and your
          starter list. Profiles link to sources.
        </p>
        <p>
          {photoCount} bottle photographs. See each profile for credits and
          licence. A leaf marks editions without a photo. DM Sans and Cormorant
          Garamond (OFL), Lucide icons. Weather by{" "}
          <Link url="https://open-meteo.com/">Open-Meteo</Link> (CC BY 4.0),
          locations from GeoNames. <Link url="./NOTICE.txt">Full notices</Link>{" "}
          Conditions rounded and translated from weather codes.
        </p>
      </details>
      <p>
        On iPhone, use Safari’s Share menu and choose Add to Home Screen. Open
        the installed app online once before going offline.
      </p>
    </>
  );
}
