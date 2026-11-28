# Deal Scout — Black Friday 2026 deals, checked by hand

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/robyaryansah42-art/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/robyaryansah42-art/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal-finder site built for the [make.fun](https://make.fun)
**black-friday-deal-finder-01** bounty ("Build the best real Black Friday deal
finder", $250, 20 places).

## What it is

**Deal Scout** is a board of **38 real Black Friday and Cyber Monday deals**
from **8 stores** (Amazon, Best Buy, Walmart, Target, Kohl's, Lowe's, Dick's
Sporting Goods and Bass Pro Shops) across **12 categories** — TVs, audio,
gaming, phones, smart home, kitchen, home, toys, tablets, laptops, wearables
and outdoor. Every deal shows its product, store, sale price, usual price,
discount, a "really a deal" verdict, and the time its price was checked.

Every price was read from a deals source on **28 November 2026** (The Shortcut,
prices checked Friday 27 Nov afternoon; Popular Science, updated 24 Nov 2026;
Hunt4Freebies, prices verified 26 Nov 2026). Nothing was invented: a price
that could not be read from a source was left off the board. Store links open
the store's own search for the product, so the price can be confirmed live.

## Features

- Search across product, store and category
- Filters by category, store and minimum discount (25% / 40% / 50%+)
- Sort by biggest % off, biggest dollars saved, lowest or highest price
- "Really a deal" verdicts: Standout (50%+ off), Solid (30–49%), Fair (15–29%),
  Small saving (under 15%)
- A detail page per deal with the full check record and a "more like this" row
- Works offline from static files, on desktop and on a phone; no network
  requests when opened

## Run it

Open `app/index.html` directly in a browser, or serve `app/` with any static
file server (for example `python3 -m http.server --directory app`). `main.ts`
(Node 22+) stages the entry: it copies `app/` and `screenshots/` to `/output`
(or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored make.fun
library.

## Layout

- `main.ts` — the hand-in program (own code; copies `app/` + `screenshots/`,
  builds the dossier)
- `app/` — the site: `index.html`, `style.css`, `app.js`, `data.js`
  (the 38 checked deals, with store link, prices and check time each)
- `screenshots/` — 4 real renders of the site in headless Chrome
- `vendor/makefun-frontend.ts` — the kit's library, copied unchanged
