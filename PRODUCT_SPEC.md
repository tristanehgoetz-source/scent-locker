# Scent Locker product requirements

**Your collection. Your signature.** A personal, expandable fragrance cabinet for iPhone and desktop. This document records the product contract for future changes. Preserve workflows, visual language, source credits and personal data. Document exceptions in DATA_SOURCES.md, TESTING.md and CHANGELOG.md.

## Foundation

Build a mobile-first progressive web app with GitHub Pages support, Safari installation, a manifest, matching original icons and favicon, a responsive desktop layout, offline personal and library access, versioned cache updates and safe database upgrades. No account, subscription, mandatory paid API or frontend secret. Persist changes automatically. Back up and restore the complete personal dataset with validation and confirmation. Keep loading, empty, failed weather, storage errors and offline states usable. Respect contrast, keyboard operation, reduced motion and safe areas.

Follow DESIGN_SYSTEM.md for forest green, evergreen, champagne gold, ivory and walnut, editorial serif titles, readable sans-serif content, restrained lighting, fine borders, original cabinet branding and product themes. Prefer permitted bottle photography. Show a neutral botanical placeholder when rights or authenticity are uncertain. Never invent packaging. Match photos by exact edition and concentration across all views, provide local credit notices and cache optimized variants offline. Allow optional private bottle photos in personal backups. Avoid fake metrics and repetitive dashboard decoration.

Provide Home, Locker, Discover, Journal and Lab plus consistent secondary Settings. Every control must work. Confirm removal, deletion, import replacement and reset. Preserve unrelated project files. Develop through committed foundation, personal experience, discovery, lab and release milestones.

## Initial state

| Exact product | Required behaviour | Theme |
| --- | --- | --- |
| Dior Fahrenheit Eau de Toilette | Favourite and eligible year-round, distinct from Parfum | Ember red, orange and black |
| JOOP! Rococo for Men Eau de Toilette | Conventional fragrance | Bronze and warm amber |
| Dolce & Gabbana The One for Men Gold Eau de Parfum Intense | Preserve exact edition and concentration | Champagne and metallic gold |
| Escada Pour Homme Après Rasage | Owned aftershave for grooming, separate from conventional suggestions | Cognac and dark walnut |

Source references and unresolved facts belong in DATA_SOURCES.md. Leave unknown personal bottle dimensions, purchases, gifts, ratings, quantities, longevity and history unset and editable.

## Home

Display current local date, time-aware greeting, optional free local weather, temperature, manual location and manual conditions. Check weather terms and attribute data. Offer quick occasions, a primary recommendation and up to two suitable alternatives with individual reasons, favourite spotlight, quick wear logging, recent history and personalized discovery. Prioritize temperature, weather, season, occasion, scent characteristics, intensity and setting. Use recent wear history to distinguish similarly suitable options, with stronger rotation optional and off by default. Give favourites a modest bonus. Prioritize personal enjoyment over compliments. Keep all conventional choices available year-round through Adjust picks, explain lighter application in warmth and identify aftershaves separately.

## Locker

Provide themed collection browsing, addition from the catalog, custom creation, editing, confirmed removal, favourites, search, type filters and sorting by name, brand, rating, usage and date added. Profiles distinguish brand, name, exact edition, year, perfumer, description, top, heart, base or unplaced notes, accords, families, performance, suggested timing, occasion, related scents and sources where available. Differentiate supplied data from personal rating, notes, wear history and bottle observations.

Support optional volume, remaining volume, purchase date and price, gift status, sprays per ml, prior and journal sprays, cost per wear and estimated depletion. Gifts do not require prices. Label and allow correction of estimates. Suppress unsupported calculations.

## Discover

Acquire and document a lawful catalog with a target of 1,000–5,000 or more real entries. Prefer quality and rights to volume. Normalize names, brands, concentrations and notes. Keep editions distinct, review duplicate candidates, preserve missing fields and support repeatable imports without altering user data. Do not scrape protected resources. Attribute licensed descriptions and artwork.

Search all categories by default, with no gender gate. Personalized shopping starts with men and unisex enabled and women disabled. All three are editable. Support name, brand, notes, family, concentration, category, season, occasion, year and verified price where available. Use tolerant spelling and progressive results. Support discovery by family, note, favourites, Fahrenheit, similarity, complement and contrast. Add affordable alternatives and hidden gems only with reliable pricing or market evidence. Use transparent weighted matching, natural explanations and stated uncertainty.

Support “Fresh, summery and not too sweet”, “Dark, leathery and sophisticated”, “Something similar to Fahrenheit”, “Woody with a little vanilla” and “Clean everyday fragrance” using local synonyms, note keywords and basic exclusions. Explain the limitations of matching.

Provide wishlist, interest ratings, optional budget, product comparison and relevant brand or retailer links. Prefer Canada and CAD. Include sample and decant information only where verified. Otherwise provide clearly labelled external searches. Avoid pressure to buy, fake discounts, prices or availability.

## Journal

Require only fragrance and a date, with date and time prefilled. Allow optional occasion, conditions, temperature, sprays, application method, enjoyment, observed longevity, projection, compliments and personal notes. Support later editing, deletion, chronological history, calendar, fragrance filtering and profile history.

Show interactive personal summaries of favourites, most worn, wear frequency, average enjoyment, observed longevity, seasons, occasions, recorded sprays, compliments per wear with sufficient data and cost estimates where supported. Show sample sizes and distinguish personal observations from catalog claims.

## Lab

Allow ordered pairs of owned fragrances, sprays for each, rating, observations, history and suggestions for untested combinations. Clearly distinguish theory from results. Compare performance across skin, clothing, moisturizer, application site, sprays, temperature, indoor or outdoor context and observations. Include charts, sample counts and insufficient-evidence warnings. Encourage ordinary safe use only.

Generate a searchable note encyclopedia from normalized data. Include available family, origin, smell and character descriptions, matching owned and catalog fragrances, personal like or dislike and observations. Feed preferences into discovery. Never present a perceived accord as proof of an ingredient.

## Settings and acceptance

Support daily preferences, gender groups, rotation, location, temperature units, currency, budget, appearance, backup management, source credits, dataset counts, version, offline readiness and updates. Maintain README, design system, architecture, product specification, sources, test report and changelog. Verify all primary flows, exact seeds, no weather or season exclusions, category defaults, offline use, updates, persistence, backup round trips, mobile and desktop rendering and responsive search. Inspect screenshots. Record remaining gaps, real data size, licensing, installation, deployment steps and any future external service needs. Never claim hardware testing without performing it.
