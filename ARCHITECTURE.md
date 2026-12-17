# Application architecture

## Runtime

The source is a React and TypeScript SPA bundled by Vite for static HTTPS hosting. No server process or authentication is required by the deployed app. All assets are local. Only optional weather, city requests and explicitly opened links need external services. The release uses a single application bundle with a compiled, read-only catalog. Its raw size triggers a Vite warning. The compressed script is about 328 KB with all profiles and material data. At substantially larger scale, split or index catalogs by version, retain offline access and benchmark on the target device.

### Modules

| Module | Responsibility |
| --- | --- |
| main.tsx and ui.tsx | Context, shell, hash destinations, native dialog stack, reusable controls, local notifications |
| model.ts and storage.ts | Zod schemas, four starter items, IndexedDB transactions, reference checks and version boundary |
| library.ts, editions.ts and scripts/catalog.py | Licensed import, normalized lookups, editorial overlay, edition identity and aftershave detection |
| Home.tsx, Locker.tsx and weather.tsx | Picks, profiles, bottle forms, location and manual fallback |
| Discover.tsx and search.ts | Deferred local query, cached normalized search, description keywords, facets, compare and wishlist |
| Journal.tsx and Lab.tsx | Wear CRUD, calendar, grouped summaries, trials and note preferences |
| photos.tsx and photos.json | Strict edition matching, accessible neutral fallback, photo rendering and local JPEG conversion |
| engine.ts and daily.ts | Daily context, wear history, shortlisting and explanations, discovery scoring, normalized features, cost and depletion estimates |
| Settings.tsx, scripts/cache.mjs and scripts/worker.js | Backup and restore, preferences, service worker registration, release fingerprint and cache lifecycle |

## Data flow and upgrades

At startup, IndexedDB opens ScentLocker plus the app base path, version 1. A creation transaction creates the state store. Only an absent locker key seeds the initial collection. Failure to read or validate displays a recovery message and leaves existing records intact. The schema stores a versioned personal document with preferences, items keyed by stable ID, wears, trials and note tastes. Items include a snapshot of the corresponding product. Removing ownership preserves that snapshot and previous history. User-added UUIDs cannot collide in normal use. A catalog refresh does not replace saved snapshots.

Every save validates the next document and checks the stored revision before writing it within one read/write transaction. Stale tabs must reload. UI state is published on completion. A personal backup contains the same versioned data, excluding the internal revision, transient weather fetches, compare tray, active screens and read-only base catalog. Import checks data shape, version, IDs and referential integrity before the replacement confirmation. The local document is suitable for personal histories. Full validation and rewriting scale with personal data size. No browser storage guarantee substitutes for a backup.

For a future schema change, increase the database version only when needed. Chain oldVersion steps inside onupgradeneeded. Add pure personal-document migrations for supported older versions at the validate boundary before changing the current schema. Validate the complete result and abort failed upgrades. Test upgrade fixtures as well as restore from old JSON. Never recover by deleting the store or reseeding an invalid document. Version 1 is the first format, with no historical production versions to migrate.

Cache names include registration scope and a hash of release file paths, contents and worker logic. Installation atomically caches the core release first. A separate optional pass fetches at most five local image files concurrently with a ten-second overall deadline. On-demand reads retry missing photo files and cache successful image responses. Ready offline means that the core is installed. Some photos may still be unavailable after a poor connection. The previous worker stays available until clients close or Settings requests activation. Activation removes only older matching caches. It never edits IndexedDB. The scope root uses cached index.html. Static resources use cache-first lookup and a network fallback. Cross-origin weather is outside this cache. Do not change deployment path for a routine release.

## Image selection and persistence

Art uses the same Photo component in all views. The local user image takes precedence. Otherwise ID, brand, name and concentration must match the reviewed photo register. The Home hero requests its full image at high priority. Lists load thumbnails lazily. Failed full images can fall back to thumbnails, then to the inline leaf emblem. No packaging is inferred. Shipped photographs and attribution metadata belong to the release.

An optional JPEG data URL on a personal item is backward-compatible with existing version 1 records. The editor decodes files up to 24 MiB, rasterizes at up to 800 px, strips camera metadata and bounds each stored URL to 600,000 characters. Backups include these images. Many personal photos increase storage and validation costs. Older clients do not know this field, so finish the update in all tabs before editing photos.

## Decisions and estimates

- The daily list includes all owned conventional fragrances. Aftershaves have a separate group. Context uses bounded freshness, warmth and depth cues from notes, accords, family and concentration. Temperature takes priority over the seasonal starting point. Conditions, occasion, intensity, setting and catalog season and time labels refine the score. Indoor use reduces weather influence. Southern coordinates shift meteorological seasons by six months. These are preference heuristics, not measurements.
- A favourite adds 0.28 points. Ratings contribute up to ±0.6 and note preferences up to ±0.45. Enjoyment is weighted more for the same occasion and temperatures within 5 °C, with two neutral observations to temper small samples. Compliments have no weight. Bottles marked empty, rated 1–2 or with strongly negative observed enjoyment remain manual options.
- Each wear over the last seven local calendar days contributes to a recency score with a two-day half-life. Future entries are ignored. Within 1.2 points of the leading eligible choice on both contextual fit and overall score, less recent wear can break a close tie. The optional rotation setting expands that margin to 1.65. The bonus saturates, so repeated use cannot force a poor fit to the top. Alternatives must be within 2.4 points of the original leader on both measures. The carousel shows at most three choices including the primary. All other bottles remain accessible via Adjust picks.
- Similarity combines Jaccard overlap of normalized note sets (65%), accord sets (23%) and family labels (12%). Empty pairs contribute zero. Personal discovery uses the best weighted match to favourites or highly rated scents, falling back to owned fragrances. Complement and contrast modes reward unfamiliar notes. Note likes and dislikes adjust scores. Search supports a small English vocabulary, nearest-name matching, negation and local similarity. It renders 24 results at a time and has no paid AI dependency.
- Times are recorded as local wall time. Temperatures are stored in Celsius. Price and currency stay together, with no exchange-rate assumptions. Remaining volume estimates assume a full starting bottle less prior and logged sprays divided by user-supplied sprays per ml. Missing spray counts can overstate remaining volume. Manual remaining overrides estimates until cleared. Estimated cost per wear uses the price per spray times the mean sprays for recorded wears. Depletion extrapolates recorded use only after five fully spray-counted wears across more than 14 days from the earliest entry. Estimates are not refill-aware.
- Personal averages exclude missing entries. Compliment averages require five explicit observations. Trial comparisons warn below three observations per condition or with fewer than two groups. Observational results cannot establish causation. Experiment logs do not create wear entries.
