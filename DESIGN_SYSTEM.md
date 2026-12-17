# Private Locker

Scent Locker should feel like opening a private fragrance cabinet. Prioritize the bottle, the edition and one clear action. The opening composition places a bright glass bottle and natural ingredients against a low-lit walnut shelf. Leave dark space for legible copy.

## Tokens and typography

| Role | Value | Use |
| --- | --- | --- |
| Deep forest | #11251D | App background and home-screen icon |
| Evergreen | #234536 | Ambient gradient and panel highlights |
| Champagne | #C5AD80 | Fine rules, focus accents, primary button shading |
| Warm ivory | #EDE5D4 | Primary text |
| Dark walnut | #493326 | Reference tone in shelf and product lighting |
| Light champagne | #D7BB88 | Active tabs, labels and links |
| Muted sage | #B2C0B6 | Supporting descriptions |

Use local Cormorant Garamond 500 and 600 for titles and fragrance names. Use DM Sans Variable for controls, measurements and prose. Normal body text is 16px. Small uppercase labels are secondary and should never be the sole source of important instructions. Preserve clear selected states with text, outlines, icons or an underline in addition to colour.

## Layout and components

- Mobile uses a compact header with the original bottle and S monogram, search and settings. Five fixed bottom destinations share the width evenly. Reserve env(safe-area-inset-bottom) and matching space in main. Allow horizontal inset space in landscape. At 761px navigation moves into the header.
- Home uses an editorial image, date and greeting, local weather control, one primary wear action and secondary details. Direction buttons cycle through the primary pick and up to two suitable alternatives. Use compact rows with bottle thumbnails and individual reasons below the controls. Show the remaining choices and a separate aftershave group in Adjust picks. Compact screens use an occasion select. Wide screens expose quick choices. Keep the gold focus ring visible.
- Use two collection columns on phones and four on desktop. Apply rounded corners, restrained borders, warm photography-style lighting and a single favourite heart overlay. Keep the actual photographed bottle legible. Preserve ember red and black around Fahrenheit, bronze for Rococo, champagne for Gold and cognac for Escada. Use the gold botanical emblem for missing or failed images. Never draw substitute packaging. Reserve each slot before decoding to avoid layout shifts.
- Use lists with dividers for search and history. Avoid giving each metric a separate panel. Note tiers widen from top to base when available. Unplaced notes remain independent. Use short gold and green bar charts with labels, values and sample counts.
- Native dialogs form bottom sheets on phones and centred panels on desktop. Preserve escape and close affordances. Use native labelled fields, optional details sections, flexible rows and a distinct destructive action followed by confirmation.
- Motion is limited to short opacity, brightness and position changes. The reduced-motion media query disables them. Increased contrast is optional in Settings. Test keyboard operation, long names, no-data states and 320px widths with each change.
