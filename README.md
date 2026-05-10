# CyberTank

A cyberpunk-flavored AI aquarium. Click in the tank to drop food, fish chase
it down for coins, then spend the coins on more fish, plants, decorations,
tank upgrades, and gacha pulls.

Pure HTML + Canvas + native ES Modules. No build step, no dependencies.

## Run it locally

You need a static HTTP server because browsers block ES Modules over
`file://`. The included `server.py` works on macOS, Linux, and Windows.

### macOS / Linux

```bash
cd cybertank
python3 server.py
```

Open <http://localhost:8000>.

### Windows

```powershell
cd cybertank
python server.py
```

Open <http://localhost:8000>.

### Custom port

```bash
python3 server.py 8765
```

### Alternatives (if you don't want to use server.py)

Any static server works. From the project root:

| Tool | Command |
|------|---------|
| Node | `npx serve` |
| PHP  | `php -S localhost:8000` |
| VS Code | Live Server extension → right-click `index.html` → "Open with Live Server" |
| Plain Python | `python3 -m http.server 8000` *(works on macOS/Linux; on Windows the registry mis-reports `.js` as `text/plain` and modules fail to load — use `server.py` instead)* |

## Deploy

It's static — drag the folder into anything.

- **GitHub Pages** — push to a repo, enable Pages on the branch
- **Netlify / Vercel / Cloudflare Pages** — drag-and-drop the folder
- **Any web host** — copy files into the document root

No build configuration needed.

## What's in the box

- Click anywhere in the tank to drop food. Fish chase it.
- Each fish belongs to one of 7 species (Goldfish, Angelfish, Clownfish,
  Pufferfish, Electric Eel, Orca, Neon Tetra) with distinct shape, size,
  and speed. Fish are randomly assigned a species when added.
- The mouse scares fish unless they're chasing food.
- **Tank upgrades** (Lv.1 → 3) change the water tint, fish glow, and unlock
  rare color palettes.
- **Toys** — Castle, Shipwreck, Neon Arch — fish will sometimes swim into
  them and pop out from a different opening.
- **Gacha** — 4 prize tiers (common decoration, limited fish, free upgrade
  voucher, mermaid potion). Prizes apply instantly.
- **Mermaid potion** turns one fish into a full mermaid (long flowing
  hair, shell bra, human upper body that stays upright regardless of
  swim direction).

## Project layout

```
cybertank/
├── index.html        # entry: HUD + shop panel + canvas
├── styles.css        # all styling
├── server.py         # static server with correct JS MIME type
├── README.md
├── PLAN.md
└── src/
    ├── main.js       # bootstrap + resize
    ├── state.js      # global state
    ├── config.js     # tunables: prices, species, palettes, gacha weights
    ├── fish.js       # AI behavior + species-specific drawing
    ├── plant.js      # swaying plants
    ├── food.js       # food pellets
    ├── toys.js       # castle / shipwreck / arch
    ├── gacha.js      # gacha draw logic
    ├── effects.js    # level-up flash + shockwave
    ├── bubbles.js
    ├── background.js
    ├── shop.js       # purchase logic + UI bindings
    ├── input.js      # mouse handling
    ├── ui.js         # HUD updates + toasts + gacha reveal
    └── render.js     # main render loop
```

## Tweaking

Almost all balance lives in [`src/config.js`](src/config.js):

- `INITIAL_COINS` — starting balance (currently 300)
- `PRICES` — base prices and per-purchase increase steps
- `REWARDS` — coins per fed pellet
- `GACHA_PRICE` and `GACHA_PRIZES[].weight` — gacha cost and prize odds
- `SPECIES` — fish body proportions, speed multiplier, pattern
- `FISH_PALETTES` / `RARE_FISH_PALETTES` — color schemes per tier
- `TANK_TINTS` — background gradient per level

No restart needed — just edit and refresh the browser.
