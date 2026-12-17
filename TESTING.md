# Release verification

## Reproduce

Use Node 24 and the lockfile. Install the Playwright Chromium browser and its platform dependencies if needed.

```sh
npm ci
npm run build
npx playwright install --with-deps chromium
npm test
```

A compatible existing browser can be selected with `CHROME_PATH=/usr/bin/chromium npm test`. Tests start a localhost server on 4174 and exercise dist under /cabinet/ to simulate a project subdirectory. The test server changes a worker revision in memory for update tests. It never edits the deployment files. Use a fresh production build before rerunning.

## 1.1.1 verification · 2026-12-17

The production TypeScript and Vite build passed. **24 tests passed** in 53.5 seconds on Linux Chromium. The six new recommendation tests cover all three starter winners, suitability limits, weather and temperature units, seasonal and hemisphere differences, personal preferences, wear recency and decay, future dates, appropriate rotation, custom products, aftershaves and the Home controls. Existing image and wear tests use a fixed winter day for repeatable initial picks.

- In a separate browser profile served under /scent-locker/, installed the previous gh-pages release (04c4359), attached a test image to Gold, logged a Fahrenheit wear and enabled higher contrast. Applied 1.1.1 through Settings. The complete IndexedDB record, revision and uploaded JPEG were unchanged. Gold became the main choice, displaying the saved photo both online and offline. An offline Journal check and all 54 cached photo assets were verified.
- Reviewed mobile and desktop Home screenshots, including 31 °C and a winter day without a forecast. Checked that the buttons retain visible text as their accessible names. No physical iPhone test was performed.

## 1.1.0 verification · 2026-12-17

TypeScript, production build and service worker generation passed. **18 tests passed** in 49.5 seconds under Linux Chromium. The original 14 continued to cover navigation, accessibility, persistence, stale writes, discovery, weather, wear history, Lab, backups and worker updates. A stale-tab test now accepts the native alert while its triggering click is pending.

- The 4 new tests decode both variants for all 26 editions, check metadata and strict product matching, reject unrelated editions, simulate failed photo responses, exercise bad input and photo add/remove/reload/backup/restore, and check offline Home, Journal, Discover, comparison and detail images.
- An additional isolated 1.0.0 to 1.1.0 test installed the previous distribution, saved a wear and a preference, replaced the files at the same origin and applied the update through Settings. The entire IndexedDB locker record and revision were identical before and after, including after offline reload. The new cache contained all 54 image files, including the two background sizes. Home and Journal photos rendered offline.
- Reviewed the photo contact sheet and rendered Home screenshots at widths 320, 390, 768 and 1440 px, plus mobile Discover, an alternative pick and its profile. Checked the bottle framing, label readability in the hero, botanical fallback, navigation, text and controls. No physical iPhone or Safari test was performed. HEIC/HEIF import depends on browser decoding support.

## 1.0.0 verification · 2026-12-17

Clean npm installation, TypeScript strict check, Vite production build and cache creation passed. Playwright ran against Linux Chromium 156.0.8078.79 with Node 24.22.3. **14 tests passed** in 36 seconds on the final run.

| Scope | Observed result |
| --- | --- |
| Schema and import | 1,480 profiles round-tripped through the validator. Unset initial personal values, missing references and unsupported versions were checked. |
| Daily picks | Correct four editions, Fahrenheit favourite, eligibility across January, April, July and October at −20, 15 and 35 °C. No aftershave in the conventional ranking. Repeats and compliments left the default score unchanged. Opt-in rotation lowered it. |
| Discovery | Category defaults and opt-in, global women's search, name typo, exclusions, all five sample descriptions, comparison, wishlist, adding to Locker and similarity checked. One measured typo search interaction took 76 ms on this runner. This is a single observation, not a phone performance guarantee. |
| Locker | Created and edited a custom fragrance, estimated remaining volume, checked CAD cost per wear, removed with confirmation and added a catalog product. |
| Journal and backups | Logged, closed the page, reopened in the same browser context, edited, checked calendar and longevity, exported JSON, deleted and restored. Rejected invalid backup without removing the restored wear. A second tab could not overwrite newer data. |
| Lab | Saved a layering observation, compared skin and clothing measurements, saved a note preference. |
| Weather | Manual warm conditions and failed search were exercised. Simulated geocoding and forecast responses checked °F conversion, network failure, fallback and location removal. Independent HTTP checks returned live Open-Meteo geocoding and forecast JSON for a Toronto example. |
| Offline and updates | Loaded the production worker, saved a wear, took the browser context offline and reloaded. Journal, catalog and Home remained accessible. Activated a different worker revision, checked the new cache and confirmed the wear remained. Direct navigation to NOTICE.txt returns the resource. |
| Layout | Checked all five tabs at widths 320, 390, 768, 1024 and 1440 CSS pixels for horizontal overflow. Inspected screenshots of Home on compact phone, phone, tablet and desktop, all mobile tabs, alternate picks, profile and editing. Corrected desktop cropping, variable card alignment and modal return behaviour. Verified safe-area CSS in source. |
| Accessibility | Automated axe rules tagged WCAG 2.0/2.1 A and AA on Home, Locker, Discover, Journal, Lab and Settings found no violations in the tested initial states. This is not a full conformance assessment. |

Vite reports a large script because it includes the catalog. The built JS was approximately 1.53 MB raw and 323 KB gzip. Lucide client directives generate nonfatal build warnings in this client-only app.

## Outstanding checks

No physical iPhone, Safari, actual iOS installation, hardware location permission, VoiceOver session, browser storage eviction, real notch or GitHub-hosted deployment was tested. The downloaded Linux WebKit runner lacked GTK 4, Graphene, HarfBuzz ICU, Manette, Hyphen and GLES runtime libraries. No WebKit result is claimed. Browser persistence was tested through a page close and reopen, not an OS restart.

Before wider use, install on a real iPhone, check portrait and landscape safe areas, test the keyboard with dynamic text, allow and deny location, verify a real forecast and airplane-mode startup, then test export to Files and import in a separate installation. Confirm updates at the exact published URL. Keep backups outside the browser. Recheck third-party terms and product links before each data refresh.
