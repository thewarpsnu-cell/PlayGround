# Hollow Harvest 🎃

A complete, browser-playable 8-bit Halloween farming game. The Hollow's festival needs **250 coins** — farm spooky crops by moonlight, sell your harvest, and visit Madame Morrow's Oddities for seeds and charms.

Built as a zero-build static site (HTML + CSS + ES modules) with procedural pixel art on canvas, local OFL pixel fonts, and chiptune music/SFX synthesized with the Web Audio API. No external runtime dependencies or network calls.

## Run it

Serve the repository root with any static file server, for example:

```bash
python3 -m http.server 4173
```

Then open <http://127.0.0.1:4173/>. That's it — there is no build step or package install. (Opening `index.html` directly via `file://` won't work because the game uses ES modules.)

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | `WASD` or arrow keys | On-screen D-pad |
| Use tool / interact | `E`, `Space`, or `Enter` | Orange **A** button |
| Select tool | `1` Hoe · `2` Watering Can · `3` Pumpkin Seeds · `4` Candy Corn Seeds · `5` Ghost Bloom Seeds, or click the hotbar | Tap a hotbar slot |
| Help | `?` button or `Esc` | `?` button |
| Sound on/off | Speaker button (title screen or HUD) | Speaker button |

`Esc` also closes any open modal (except the morning report, which asks you to begin the next night).

## How to play

- **Goal:** earn **250 coins** for the festival fund. Harvesting sells crops automatically; when the total reaches 250 you win and can choose **Keep Farming** to continue.
- **Start:** 40 coins, 100 energy, 5 Pumpkin seeds and 2 Candy Corn seeds. The first-night guide in the top-left walks you through tilling, planting, watering, and sleeping.
- **Tools cost energy:** tilling costs 2, planting costs 1, watering costs 1, harvesting is free. Energy is restored to full each night.
- **Growth:** only **watered** crops advance one stage per night; watering resets every night. A crop has visible growth stages and sparkles when it is ready to harvest.
- **Sleep:** walk to the cottage door (left side of the farm) and press Use. Sleeping fades to dawn, shows a morning report, and starts the next night. The night clock runs from 6:00 PM to 6:00 AM (about 90 seconds); at 6:00 AM you automatically fall asleep and start the next night.
- **Shop:** walk to the stall door on the right side of the farm and press Use to open Madame Morrow's Oddities.

### Crops

| Crop | Seed cost | Nights to grow | Sells for |
| --- | --- | --- | --- |
| Pumpkin | 5 coins | 2 | 22 coins |
| Candy Corn | 10 coins | 3 | 38 coins |
| Ghost Bloom | 16 coins | 4 | 65 coins |

### Charms (one-time upgrades)

| Charm | Price | Effect |
| --- | --- | --- |
| Moon Tonic | 120 coins | +25 max energy, permanently |
| Enchanted Can | 160 coins | Watering can waters up to 3 crops in a row for 1 energy |

### Saving

- Progress **auto-saves** to `localStorage` (`hollow-harvest-save-v1`) after actions, on sleep, and when the page is hidden.
- The title screen offers **Continue** when a save exists; **Start** begins a new game and overwrites the old save.
- Sound preference is stored separately under `hollow-harvest-sound`.

## Mobile & touch

- Responsive layout for phones and tablets in portrait and landscape, with safe-area padding for notches and home bars.
- On touch devices the D-pad, hotbar, and **A** button replace the keyboard; dragging on the game area is suppressed so the page does not scroll or zoom accidentally.
- Portrait shows the full tool dock above the D-pad; short landscape moves the hotbar into the bottom bar between the D-pad and **A** button.
- Modals scroll inside their own panels so tall help/shop content stays reachable.

## Project layout

```
index.html        Markup for title, HUD, guide, hotbar, touch controls, modals
styles.css        Responsive pixel UI, touch layout, animations, safe areas
js/game.js        Game loop, farming rules, shop, victory, input, save/load
js/scene.js       Canvas camera, tile/crop rendering, lighting, particles
js/world-art.js   Procedural terrain, fences, cottage, stall, props, colliders
js/sprites.js     Palette, pixel sprite/icon generation, crop definitions
js/audio.js       Web Audio chiptune loop and synthesized sound effects
fonts/            Bundled OFL pixel fonts (Press Start 2P, VT323)
favicon.svg       Pixel pumpkin favicon
screenshots/      Local self-check/evidence screenshots (git-ignored)
```

## Assumptions & notes

- The game is deliberately **night-only**: there is no daytime farming phase, and each night lasts about 90 real seconds.
- Harvested crops are sold immediately; there is no inventory or shipping bin.
- The final fund goal uses **total coins earned from harvests** (`earnedTotal`), not the current coin balance, so spending in the shop never reduces festival progress.
- The "Enchanted Can" waters the target crop plus up to one crop on each side (perpendicular to facing) when they are planted on tilled field tiles.
- The title-screen **Start** button overwrites any existing save without a confirmation prompt.
- Web Audio starts only after the first user gesture (browser autoplay policy); if sound is blocked or unsupported, the game remains fully playable silently.
- Verified in Chromium at desktop `1280×800` and touch layouts `390×844` (portrait) and `844×390` (landscape).

## Built for OMGithub

<!-- omgithub:readme:start -->
**Created using [OMGithub.com](https://go.ondev.store/).**

- 🎮 [Open the project](https://go.ondev.store/thewarpsnu-cell/PlayGround) · ✨ [Remix it](https://go.ondev.store/thewarpsnu-cell/PlayGround?remix=1)
- 💻 [Source on GitHub](https://github.com/thewarpsnu-cell/PlayGround) · 🐛 [Report an issue](https://github.com/thewarpsnu-cell/PlayGround/issues)
<!-- omgithub:readme:end -->
