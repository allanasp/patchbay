# Patchbay

Audio patchbay editor: shows and edits the patch points of a studio's physical patchbays. A Lab project on allanasp.dk, served at patchbay.allanasp.dk. Open source (MIT).

## Tech stack

- **Nuxt 4**, client only (`ssr: false`), built static with `nuxt generate`
- **Grundtone** (`@grundtone/nuxt`, components prefixed `GT`, e.g. `<GTButton>`, `<GTModal>`) for UI chrome and theme
- **Tailwind v4** utilities (no preflight) for the panel drawing
- **Pinia** for state, persisted to localStorage (key `patchbay-layout`)
- **@nuxtjs/i18n**: Danish at `/`, English at `/en`, messages in `i18n/locales/{da,en}/*.json` (one file per area)
- **Matomo** (cookieless, Do Not Track) in `app/plugins/matomo.client.ts`, same server as allanasp.dk
- **Bun** as package manager
- **Vercel** static deploy via git push to main

No backend and no login.

## Project structure

```
app/
  components/patchbay/   # View (tabs), Topbar, Bay + Cell (panel), Details (side panel), Devices, Print + Strip
  stores/patchbay.ts     # Pinia store: all state + actions, localStorage save, parseKey()
  types/patchbay.ts      # PatchPoint, Device, StripSettings, PatchRow, PatchBay, PatchbayLayout
  pages/index.vue        # Intro, the editor, about section
  assets/css/            # main.css (Tailwind utilities) + patchbay.css (--pb-* colours)
public/default-layout.json  # Example layout (Allan's own studio, approved for public use)
scripts/og-image.py      # Draws og.png and apple-touch-icon.png
scripts/typecheck.mjs    # nuxt typecheck, ignoring errors inside @grundtone/vue sources
```

## Key concepts

- **Device**: a piece of equipment (name, short name, type, colour). Points link to it with deviceId, port and dir (in/out)
- **PatchPoint**: one jack (shorthand = strip text, label, signal type, normal type, notes)
- **PatchRow**: up to 48 points
- **Normal**: belongs to the column, stored on the top point, stays put when jacks are swapped
- **StripSettings**: label strip measurements in mm, saved with the layout
- **Views**: panel, #udstyr, #print (hash in the URL)
- **PatchBay**: always 2 rows (top/bottom)
- **Selection key**: `"bay-row-point"` indexes, parse with `parseKey()`
- **Signal types**: mic, line, inst, cv, none. **Normal types**: full, half, free

## Commands

```bash
bun run dev
bun run generate
bun run lint
bun run typecheck
```

## Conventions

- All state mutations go through the Pinia store
- Colours are `--pb-*` custom properties in patchbay.css, Lab palette: bg `#0a0a09`, ink `#f2ede0`, accent `#6b99ff`
- Fonts: Staatliches for headings, Alata for text
- Visible copy goes through `t()` in both Danish and English; faceplate labels (TOP, BTM, SPARE) stay as printed hardware text
- Scoped SFC styles use `/* */` comments. No `any`, no `withDefaults`
