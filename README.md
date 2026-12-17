# Scent Locker

*Your collection. Your signature.*

An iPhone-first personal fragrance cabinet with five views, a searchable offline library, a local wear journal and a space for experiments. No account, server database, analytics, paid API or API key is required. Intended for personal, non-commercial use.

## Run locally

Use Node 24 and npm. The checked-in catalog, fonts, photos and artwork need no separate downloads after package installation.

```sh
npm ci
npm run dev
```

For installation, offline checks and release testing, run the production build.

```sh
npm run build
npm run preview
```

Open the localhost URL printed by Vite. Serving over HTTPS or localhost enables the worker and optional geolocation. Opening index.html directly from disk will fail. Keep the same origin and base path between visits. Development and preview ports have separate data.

## Deploy to GitHub Pages

**Prebuilt option.** Unzip the Pages download. Place the files directly in the root of a dedicated repository, including index.html, sw.js, manifest.webmanifest, NOTICE.txt, .nojekyll, the icons, images and assets directory. Commit to main. Under Settings → Pages, choose Deploy from a branch, main and / (root), then Save. The repository's published URL should end in a slash. No build step is needed for this option.

**Source option.** Use a dedicated repository with package.json and .github at the root. Enable Settings → Pages → GitHub Actions. Push to main or run Publish Scent Locker manually in Actions. The included workflow builds, tests and uploads only dist. Enable Pages before running the workflow. The static build also supports a subdirectory such as /scent-locker/ because paths are relative and navigation uses hashes.

To recover the local development history from the optional Git bundle, run `git clone scent-locker.bundle scent-locker`. The source ZIP is a plain snapshot. Neither archive contains private browser records. Do not commit exported personal backups.

## Install on iPhone

1. Open the deployed HTTPS URL in Safari. Use Share → Add to Home Screen. Enable Open as Web App if offered and tap Add.
2. Launch from the icon while connected. Confirm Settings → Ready offline. Check Home, Locker and Journal once in airplane mode.
3. Safari and the installed web app can have separate storage. If you started in Safari, export there and import into the installed app before adding more records. Use one installed copy consistently.

## Everyday use

- Home offers a suggestion and a carousel. Adjust picks shows every owned conventional fragrance and lists aftershaves separately. Set weather supports manual conditions, city search or an optional location fix. No location prompt appears on first launch.
- Open Locker → Add fragrance for a catalog search or a custom entry. Tap the heart to set a favourite. Open a profile to edit, track a bottle, view sources, compare, mark interest or log wear.
- Open Locker → fragrance → Edit → Bottle photo to add a photo of your own. Choose a JPEG, PNG or WebP up to 24 MB, or HEIC/HEIF where supported. The app saves a local JPEG up to 800 px. Remove it in the same panel to restore the catalog photo or the gold leaf. The bundled photos and thumbnails are local files. See the profile and Settings → Library & credits for the original sources.
- Try “woody without vanilla” or “similar to Fahrenheit” in Discover. Global Explore includes all categories. Personal picks use only the enabled, categorized subset. A budget is a personal reference. External search results require independent verification.
- In Journal, tap a wear to edit or delete it. Select a calendar day to filter. Tap a chart bar for its share or sample context. Lab experiments are independent of wear logs, so they do not consume sprays automatically.
- Keep backups. Settings → Export backup saves an unencrypted JSON file including personal photos and notes, saved product snapshots, settings, any saved coordinates, wishlist, observations and experiments. Import validates the file, shows counts and requires confirmation before replacing data. Back up first. Data stays in the browser and can be evicted or erased by browser or OS storage management. There is no cross-device sync or password recovery.
- Updating the files at the same URL preserves IndexedDB. Finish editing before using Settings → Check for updates → Apply update. Closing all old tabs also lets a waiting worker activate. Export before changing origin, path or device.

## Project guide

Read PRODUCT_SPEC.md for requirements and acceptance criteria, DESIGN_SYSTEM.md for interface rules, ARCHITECTURE.md for data and update flow, DATA_SOURCES.md for attribution and reproducible imports, TESTING.md for procedure and results, and CHANGELOG.md for release history. Included dependency licences and data notices ship in public/NOTICE.txt.
