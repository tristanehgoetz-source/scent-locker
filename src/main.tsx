import { useState, useEffect, useRef, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Columns3,
  Compass,
  BookOpen,
  FlaskConical,
  Settings as Cog,
  X,
  Search,
  Plus,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "./style.css";
import { type Data, initial } from "./model";
import { catalog } from "./library";
import { openLocker, commit } from "./storage";
import { Context, type AppState, type Page, type Pane, useApp } from "./ui";
import { Home, Picks } from "./Home";
import { Locker, Profile, Edit } from "./Locker";
import { WearForm, Journal } from "./Journal";
import { Weather, useWeather } from "./weather";
import { Discover, Compare } from "./Discover";
import { Lab, Note } from "./Lab";
import { Settings } from "./Settings";

const pages = { Home, Locker, Discover, Journal, Lab };
const icons = {
  Home: House,
  Locker: Columns3,
  Discover: Compass,
  Journal: BookOpen,
  Lab: FlaskConical,
};
const route = () =>
  Object.hasOwn(pages, location.hash.slice(1))
    ? (location.hash.slice(1) as Page)
    : "Home";
function Dialog({
  pane: { kind, id, wear },
  msg,
}: {
  pane: Pane;
  msg: string;
}) {
  const { close, go, open } = useApp(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={kind}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog">
        <button autoFocus className="close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {kind === "settings" ? (
          <Settings />
        ) : kind === "weather" ? (
          <Weather />
        ) : kind === "picks" ? (
          <Picks />
        ) : kind === "profile" ? (
          <Profile id={id!} />
        ) : kind === "edit" ? (
          <Edit id={id} />
        ) : kind === "wear" ? (
          <WearForm id={id} wear={wear} />
        ) : kind === "compare" ? (
          <Compare />
        ) : kind === "note" ? (
          <Note n={id!} />
        ) : (
          <>
            <h2>Add fragrance</h2>
            <button className="primary" onClick={() => go("Discover")}>
              <Search />
              Search catalog
            </button>
            <button className="outline" onClick={() => open({ kind: "edit" })}>
              <Plus />
              Create custom fragrance
            </button>
          </>
        )}
        {msg && (
          <div role="status" className="toast">
            {msg}
          </div>
        )}
      </div>
    </dialog>
  );
}
function App({ data }: { data: Data }) {
  const [d, set] = useState(data),
    [page, setPage] = useState(route),
    [stack, stackSet] = useState<Pane[]>([]),
    [query, setQuery] = useState(""),
    [compare, setCompare] = useState<string[]>([]),
    [msg, setMsg] = useState(""),
    [, setMinute] = useState(0);
  const weather = useWeather(d.prefs),
    timer = useRef(0),
    busy = useRef(false);
  const notify = (s: string) => {
    setMsg(s);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(""), 3500);
  };
  const pane = stack.at(-1),
    close = () => stackSet((s) => s.slice(0, -1));
  useEffect(() => {
    const move = () => {
      setQuery("");
      setPage(route());
      stackSet([]);
      window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", move);
    const id = setInterval(() => setMinute((n) => n + 1), 60000);
    return () => {
      window.removeEventListener("popstate", move);
      clearInterval(id);
    };
  }, []);
  const go: AppState["go"] = (s, q = "") => {
    stackSet([]);
    setQuery(q);
    if (page !== s) history.pushState(null, "", "#" + s);
    setPage(s);
    window.scrollTo(0, 0);
  };
  const save: AppState["save"] = async (patch, msg, back) => {
    if (busy.current) {
      notify("Saving in progress. Try again in a moment.");
      return false;
    }
    busy.current = true;
    try {
      const next = await commit({ ...d, ...patch });
      set(next);
      if (back) close();
      if (msg) notify(msg);
      return true;
    } catch (err) {
      alert(
        err instanceof Error && err.message.length < 120
          ? err.message
          : "Could not save. Check the values and available storage.",
      );
      return false;
    } finally {
      busy.current = false;
    }
  };
  const put: AppState["put"] = (p, patch, msg, back) =>
    save(
      {
        items: {
          ...d.items,
          [p.id]: {
            ...(d.items[p.id] ?? { fav: false, wish: false, owned: false }),
            ...patch,
            p,
          },
        },
      },
      msg,
      back,
    );
  const items = Object.values(d.items).filter((i) => i.owned);
  const pool = useMemo(() => {
    const map = new Map(catalog);
    Object.values(d.items).forEach((i) => map.set(i.p.id, i.p));
    return [...map.values()];
  }, [d.items]);
  const value: AppState = {
    d,
    items,
    pool,
    get: (id) => d.items[id]?.p || catalog.get(id)!,
    save,
    put,
    prefs: (patch, back) =>
      save({ prefs: { ...d.prefs, ...patch } }, undefined, back),
    open: (p) =>
      stackSet((s) => [...(s.at(-1)?.kind === "add" ? s.slice(0, -1) : s), p]),
    close,
    go,
    query,
    compare,
    toggle: (id) => {
      if (compare.includes(id)) setCompare(compare.filter((k) => k !== id));
      else if (compare.length < 3) setCompare([...compare, id]);
      else notify("Select up to three fragrances.");
    },
    notify,
    ...weather,
  };
  const Screen = pages[page];
  return (
    <Context.Provider value={value}>
      <div className={d.prefs.contrast ? "contrast" : ""}>
        <header>
          <div className="container between">
            <button className="brand" onClick={() => go("Home")}>
              <img alt="" src="./icon.svg" />
              Scent Locker
            </button>
            <nav>
              {(Object.keys(pages) as Page[]).map((k) => {
                const Icon = icons[k];
                return (
                  <button
                    key={k}
                    aria-current={page === k ? "page" : undefined}
                    onClick={() => go(k)}
                  >
                    <Icon />
                    {k}
                  </button>
                );
              })}
            </nav>
            <div className="row tools">
              <button
                aria-label="Search fragrances"
                onClick={() => {
                  go("Discover");
                  requestAnimationFrame(() =>
                    document
                      .querySelector<HTMLInputElement>('input[type="search"]')
                      ?.focus(),
                  );
                }}
              >
                <Search />
              </button>
              <button
                aria-label="Settings"
                onClick={() => value.open({ kind: "settings" })}
              >
                <Cog />
              </button>
            </div>
          </div>
        </header>
        <main className="container">
          <Screen key={page + query} />
          <footer>
            Your collection. Your signature.{" "}
            <button onClick={() => value.open({ kind: "settings" })}>
              Sources & settings
            </button>
          </footer>
        </main>
        {pane && (
          <Dialog key={stack.length + pane.kind} pane={pane} msg={msg} />
        )}
        {!pane && msg && (
          <div role="status" className="toast">
            {msg}
          </div>
        )}
      </div>
    </Context.Provider>
  );
}
const root = createRoot(document.getElementById("root")!);
openLocker(() => initial(catalog))
  .then((data) => root.render(<App data={data} />))
  .catch(() =>
    root.render(
      <div className="empty">
        Unable to open your locker. Check browser storage, close other tabs and
        reload. Existing data has not been reset.
        <button onClick={() => location.reload()}>Retry</button>
      </div>,
    ),
  );
