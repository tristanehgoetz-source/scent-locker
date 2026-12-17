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

**Deploy the prepared release.** In Settings → Pages, set Source to Deploy from a branch, select `gh-pages` and `/ (root)`, then Save. This branch contains the tested static build with the service worker, manifest, fonts, notices and photos. The `main` branch holds source code and needs a build step. The prebuilt branch stays on that release until you replace its files or switch the Pages source.

**Automatically deploy future updates.** Choose Settings → Pages → GitHub Actions. Under Actions → Publish Scent Locker, select Run workflow on `main`. Each subsequent push to `main` builds and tests the project and publishes only `dist` when Pages uses GitHub Actions. While Pages is disabled or configured for a branch, the workflow builds and tests without changing the site.

**Using a standalone Pages ZIP.** Extract all contents including `.nojekyll` at the root of a dedicated publishing branch. Select that branch and `/ (root)` in Pages settings. No build step is required. The published URL should end in a slash. Relative paths and hash navigation support project URLs such as `/scent-locker/`.

To recover the local development history from the optional Git bundle, run `git clone scent-locker.bundle scent-locker`. The source ZIP is a plain snapshot. Neither archive contains private browser records. Do not commit exported personal backups.

## Install on iPhone

1. Open the deployed HTTPS URL in Safari. Use Share → Add to Home Screen. Enable Open as Web App if offered and tap Add.
2. Launch from the icon while connected. Confirm Settings → Ready offline. Check Home, Locker and Journal once in airplane mode.
3. Safari and the installed web app can have separate storage. If you started in Safari, export there and import into the installed app before adding more records. Use one installed copy consistently.

## Everyday use

- Home shows today’s pick and up to two suitable alternatives. Tap an alternative to see it in the main panel. Recent wear helps choose between close matches. Settings can encourage extra rotation. Adjust picks lets you log any owned fragrance and lists aftershaves separately. Set weather supports manual conditions, city search or an optional location fix. No location prompt appears on first launch.
- Open Locker → Add fragrance for a catalog search or a custom entry. Tap the heart to set a favourite. Open a profile to edit, track a bottle, view sources, compare, mark interest or log wear.
- Open Locker → fragrance → Edit → Bottle photo to add a photo of your own. Choose a JPEG, PNG or WebP up to 24 MB, or HEIC/HEIF where supported. The app saves a local JPEG up to 800 px. Remove it in the same panel to restore the catalog photo or the gold leaf. The bundled photos and thumbnails are local files. See the profile and Settings → Library & credits for the original sources.
- Try “woody without vanilla” or “similar to Fahrenheit” in Discover. Global Explore includes all categories. Personal picks use only the enabled, categorized subset. A budget is a personal reference. External search results require independent verification.
- In Journal, tap a wear to edit or delete it. Select a calendar day to filter. Tap a chart bar for its share or sample context. Lab experiments are independent of wear logs, so they do not consume sprays automatically.
- Keep backups. Settings → Export backup saves an unencrypted JSON file including personal photos and notes, saved product snapshots, settings, any saved coordinates, wishlist, observations and experiments. Import validates the file, shows counts and requires confirmation before replacing data. Back up first. Data stays in the browser and can be evicted or erased by browser or OS storage management. There is no cross-device sync or password recovery.
- Updating the files at the same URL preserves IndexedDB. Finish editing before using Settings → Check for updates → Apply update. Closing all old tabs also lets a waiting worker activate. Export before changing origin, path or device.

## Project guide

Read PRODUCT_SPEC.md for requirements and acceptance criteria, DESIGN_SYSTEM.md for interface rules, ARCHITECTURE.md for data and update flow, DATA_SOURCES.md for attribution and reproducible imports, TESTING.md for procedure and results, and CHANGELOG.md for release history. Included dependency licences and data notices ship in public/NOTICE.txt.
