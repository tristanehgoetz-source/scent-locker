# Changelog

## 1.1.1 · 2026-12-17

- Reduced the daily favourite bonus from 5 to 0.28. Rank primarily by conditions, fragrance characteristics and occasion. Use recent wear to rotate among close matches.
- Added up to two explained alternatives alongside the main choice. Kept manual wear logging for the full locker and separated aftershaves in Adjust picks.
- Added tests for recommendation diversity, weather, preferences, recent history, alternative selection and photo persistence. The personal data format and existing photos remain unchanged.

## 1.1.0 · 2026-12-17

- Replaced illustrative packaging with 26 local edition-matched photographs and a gold botanical fallback. Preserved the existing layouts and colour themes.
- Added per-photo attribution, optimized WebP variants, lazy thumbnails, image failure handling and bounded offline caching.
- Added optional private photos in the existing fragrance editor and backups. Preserved database and document version 1.
- Added image, failure, backup and offline regression tests. Resolved an intermittent dialog timing issue in the stale-tab test.

## 1.0.0 · 2026-12-17

First static, personal-use release. Browser data schema and backup format both begin at version 1.

- Added the Private Locker brand, home-screen icons, locally bundled fonts, four product illustrations, mobile navigation, desktop header, responsive cards and high-contrast preference.
- Added the four initial products and separated Escada aftershave. Kept Fahrenheit EDT distinct from Parfum and marked it as the initial favourite.
- Added weather and manual context, daily suggestions, optional rotation, profile editing, bottle estimates, personal wear logging, calendar and insights.
- Imported and normalized Scento data, including material descriptions. Added global exploration, preference filters, comparison, description matching, wishlist, interest ratings and Canadian external searches.
- Added layering and longevity experiments, small-sample warnings and a searchable note reference tied to preferences.
- Added revision-checked IndexedDB writes, validated backups, worker update handling, local assets, release workflow and browser regression coverage.
- Corrected the desktop hero crop, uneven card alignment, custom-add dialog return path and resource navigation during release testing.

The main limitations are partial audience and year metadata, illustrative packaging, local-only storage, lack of verified prices and untested physical iPhone behaviour. Review DATA_SOURCES.md and TESTING.md before extending distribution.
