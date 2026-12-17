# Data sources and rights

## Catalog

**Scento — https://www.scento.com/perfume-database**. Scento Perfume Database, snapshot 2026-10-29, distributed on [Hugging Face](https://huggingface.co/datasets/scento/perfume-database) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The dataset publisher describes house and authorized retailer sourcing and writes its own descriptions. Retain the credit, source URL, license link and a description of changes when redistributing. The application includes these in Settings and NOTICE.txt. Scento did not endorse this app.

The published JSON Lines export has 1,479 records. The importer omits two likely duplicates, afnan-supremacy-collectors-edition-2 and le-labo-noir-29, retaining the first Supremacy listing and Thé Noir 29. It preserves different concentrations even where names match. It selects fields, normalizes display concentrations, material names, whitespace and brand spelling and retains per-record URLs. It imports 1,477 fragrances and 420 material records. A local overlay adds three products. Fahrenheit EDT is already in the export. The final base catalog has **1,480 entries** and 422 distinct note labels including the starter overlays. These are catalog records, not a guarantee of 1,480 independently authenticated formulas.

The export has no gender column. A small editorial mapping in src/library.ts and starter metadata cover 31 men's, 24 unisex and 9 women's listings. The remaining 1,416 stay Unknown. These groupings reflect common marketing categories, can be edited for personal profiles, and are not supplied or certified by Scento. Do not infer gender from notes. Global results include every group. Personalized lists omit Unknown. Only 80 imported entries specify release year. Many entries lack concentration, perfumer or a full pyramid. Partial notes remain unplaced. Family and character labels, timing, local occasion matching and similarity are descriptive guides. Notes do not establish literal contents or allergy safety.

Other candidates considered included FragDB's limited sample and third-party perfume archives with unclear upstream image or data rights. The four Parfumo links supplied with the brief are edition references only. Their page contents were not imported or independently verified.

## Starter editions

| Edition | Evidence and limits |
| --- | --- |
| [Dior Fahrenheit EDT](https://www.parfumo.com/Perfumes/Dior/Fahrenheit_Eau_de_Toilette) | [Dior](https://www.dior.com/en_us/beauty/products/fahrenheit-eau-de-toilette-Y0066001.html) identifies the EDT and mandarin, violet, woods and leather. [FragranceX](https://www.fragrancex.com/products/christian-dior/fahrenheit-cologne) lists 1988. Scento supplies the detailed pyramid. Fahrenheit Parfum has a different ID. |
| [JOOP! Rococo for Men EDT](https://www.parfumo.com/Perfumes/Joop/Rococo_for_Men_Eau_de_Toilette) | [FragranceX](https://www.fragrancex.com/products/joop/joop-rococo-cologne) lists the EDT, 2002, notes and qualitative performance. Its table and prose differ on juniper placement. The table is used. No measured duration is implied. |
| [Dolce & Gabbana The One for Men Gold](https://www.parfumo.com/Perfumes/Dolce_Gabbana/the-one-for-men-gold) | [Dolce & Gabbana](https://www.dolcegabbana.com/en-us/beauty/perfumes-for-him/the-one-for-men/the-one-for-men-gold-eau-de-parfum-intense---VT00LRVT0009V000.html) specifies Eau de Parfum Intense, clary sage, bergamot and patchouli. Conflicting retailer pyramids were excluded. |
| [Escada Pour Homme Après Rasage](https://www.parfumo.com/Perfumes/Escada/Escada_pour_Homme_Apres_Rasage) | The supplied edition and [FragranceX format listing](https://www.fragrancex.com/products/escada/escada-cologne) support an aftershave. A mixed listing also covers other formats. Its cologne notes, performance and year have not been assigned to this product. |

The brief establishes ownership and the Dior favourite. No user ratings, wear counts, prices, volume or measured performance were sourced. The original cabinet-bottle S mark is in public/icon.svg. Brand names identify products. No brand affiliation is claimed.

## Bottle photographs · 1.1.0

The 26 photo matches cover Fahrenheit and 25 additional catalog listings. See [the asset register](src/photos.json) and [distribution notices](public/NOTICE.txt) for every title, author, product or file permalink, licence and adaptation credit. Keep the notices and the profile credit links with the application. A pictured volume, vintage, market or cap style does not describe the owner's bottle.

- 20 files come from Wikimedia Commons. Each file has its own CC BY, CC BY-SA or public domain terms. The [Fahrenheit source](https://commons.wikimedia.org/wiki/File:DIor_Fahreneit.png) by Bruce The Deus shows the bottle alongside its Eau de Toilette carton. The bottle crop remains under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The decorative woodland background was generated separately and depicts no product.
- Six product pictures come from [Open Beauty Facts](https://world.openbeautyfacts.org/data) contributors under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Each links to its barcode record. See [usage terms](https://world.openbeautyfacts.org/terms-of-use) and [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) for database attribution. Image licences do not confer rights in trademarks or guarantee upstream provenance.
- No reusable photo could be verified for the precise Rococo for Men EDT, The One for Men Gold EDP Intense or Escada Pour Homme Après Rasage. The gold leaf is a neutral fallback. Do not substitute a different flanker or concentration, an EDT for aftershave, a retailer image with unspecified rights or an invented rendering. Personal photos stay in local storage and private backups.

To extend coverage, inspect the source at full resolution, verify the edition and reuse terms, and record the match by stable ID, brand, name and type. Keep each adaptation under the source terms. Create a metadata-stripped WebP in public/photos named after the ID, plus an -sm variant for lists. Fit the full frame within 600 px and thumbnails within 160 px without upscaling. The Fahrenheit hero uses the original crop resolution and a 256 px thumbnail. Document any crops, as for Fahrenheit, Light Blue and Nina. Update the register and notices, review the rendered sizes, run the tests and rebuild the worker. All photographs ship locally. No third-party photo lookup occurs at runtime.

## Rebuild or expand

Use Python 3. The recorded upstream repository revision is a9064b5d75a9bf21be37825c1d2a69d4602a2df2. Download perfumes.jsonl and materials.csv from the Files tab at that revision. Verify the hashes below for an identical build. Future revisions may change rights, record counts or IDs.

```text
695d9e7b5a61bb482ab84e04ae82806ca684bd26fab95b2c8e2931b6d561dfe2  perfumes.jsonl
9b342c803f0b370e96106a4dff0ae56f1f5340bdc82c6e32d180473a9f31764c  materials.csv
```

Run `python3 scripts/catalog.py path/to/downloads` at the repository root. Inspect the generated src/catalog.json and src/materials.json diff. Reconcile aliases and editions by house, name, year and concentration before accepting any collision. Keep stable IDs and never reassign a retired ID. Review the editorial map, source links and the three local additions. Update credits, counts and tests, then build and run the suite. Existing personal snapshots take precedence over new catalog metadata, including records later withdrawn from the export.

## Network and dependencies

- [Open-Meteo terms](https://open-meteo.com/en/terms) permit the free API for this personal non-commercial app with attribution, below 10,000 calls/day, 5,000/hour and 600/minute. Check current terms before wider distribution. Commercial use needs a suitable license or a different provider. Forecast data is CC BY 4.0. The app maps WMO codes to labels and converts temperatures. Geocoding uses GeoNames via Open-Meteo. The browser sends the requested place or rounded coordinates directly, along with standard network metadata. Weather refreshes every 30 minutes while running and on reconnect.
- Retailer and sample links open searches. No prices, stock, discounts, sample availability or affiliate relationships are asserted. Verified CAD price filtering, affordable alternatives and market rarity rankings require new evidence. No keys are embedded.
- DM Sans and Cormorant Garamond are bundled via Fontsource under SIL OFL 1.1. Lucide includes ISC and MIT terms. See public/NOTICE.txt for complete notices including React, React DOM, scheduler and Zod.
