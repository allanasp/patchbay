---
name: Patchbay Nuxt Migration
overview: Port af den eksisterende single-file patchbay.html (693 linjer) til et Nuxt 4-projekt med Supabase-persistens, @nuxt/ui, Pinia og Vercel-deployment. Migrationen følger den specificerede 10-fase plan og bevarer al eksisterende funktionalitet (288 jackpoints, 5 temaer, drag-drop, brush-select, export/import).
todos: []
isProject: false
---

# Patchbay → Nuxt/Supabase/Vercel Migration

## Nuværende tilstand

- [patchbay.html](patchbay.html) — 693 linjer, zero-dependency, localStorage-persistens
- [patchbay_layout.json](patchbay_layout.json) — 70KB seed data, 3 bays, 288 jackpoints
- Eksisterende [.env.example](.env.example) har allerede `SUPABASE_URL` og `SUPABASE_KEY` (Supabase anvender `SUPABASE_KEY` for anon/publishable key)

## Arkitektur-overblik

```mermaid
flowchart TB
    subgraph client [Client - ssr false]
        PatchbayView
        PiniaStore[patchbay store]
        Composables[useSelection, useDragDrop, useTheme]
    end
    
    subgraph supabase [Supabase]
        Auth[Auth - Email/Password]
        DB[(layouts JSONB)]
    end
    
    Auth -->|redirect| LoginPage
    PatchbayView --> PiniaStore
    PiniaStore -->|loadLayout saveLayout| DB
    PiniaStore --> Composables
```



---

## Fase 1: Projekt-scaffolding

**1.1 Nuxt-init**

Kør `bunx nuxi@latest init .` i `/Users/allan/repos/projects/patchbay/` (init i eksisterende mappe). Dette opretter Nuxt 4 struktur med `app/` som default srcDir. Eksisterende filer (`patchbay.html`, `patchbay_layout.json`) forbliver – vi bruger dem som reference og kopierer JSON til `public/default-layout.json`.

**1.2 Dependencies**

```bash
bun add @nuxt/ui @nuxtjs/supabase @pinia/nuxt @nuxtjs/google-fonts
```

**1.3 nuxt.config.ts**

- `ssr: false`
- `modules: ['@nuxt/ui', '@nuxtjs/supabase', '@pinia/nuxt', '@nuxtjs/google-fonts']`
- Supabase: `redirectOptions: { login: '/login', callback: '/auth/callback', exclude: ['/login', '/auth/callback'] }` — exclude er nødvendig så uautentificerede kan nå login og callback
- Google Fonts: IBM Plex Mono (300, 400, 500, 600) som i originalen

**1.4 vercel.json**

Reference fra [klanghaus/vercel.json](klanghaus/vercel.json): `buildCommand: "bun run build"`, `installCommand: "bun install"`, `framework: "nuxtjs"`, `regions: ["cdg1"]`. Env vars: `SUPABASE_URL`, `SUPABASE_KEY` (Vercel secrets).

**1.5 .env.example**

Opdater til at matche @nuxtjs/supabase: `SUPABASE_URL`, `SUPABASE_KEY` (anon key). Behold eksisterende struktur.

---

## Fase 2: TypeScript interfaces

**Fil:** `app/types/patchbay.ts`

Direkte mapping fra [patchbay.html](patchbay.html) linje 363–368 og JSON-struktur:

```ts
export type SignalType = 'mic' | 'line' | 'inst' | 'cv' | 'none'
export type NormalType = 'full' | 'half' | 'free'
export type PatchbayTheme = '' | 't-green' | 't-blue' | 't-tape' | 't-paper'

export interface PatchPoint { id: string; label: string; sig: SignalType; norm: NormalType; notes: string }
export interface PatchRow { id: string; desc?: string; sec1?: string; sec2?: string; points: PatchPoint[] }
export interface PatchBay { id: string; name: string; name2?: string; rows: [PatchRow, PatchRow] }
export interface PatchbayLayout { _v: number; name: string; bays: PatchBay[] }

export type SelectionKey = string  // "bi-ri-pi"
export interface DragSource { bi: number; ri: number; pi: number }
export interface LayoutRow { id: string; user_id: string; name: string; version: number; data: PatchbayLayout; theme: PatchbayTheme; ... }

export const MAX_POINTS = 48
export const MID_DIVIDER = 24
export const JACK_WIDTH = 48
export const JACK_STRIDE = 50  // from patchbay.html: JACK_W + JACK_GAP
```

---

## Fase 3: Supabase

**3.1 Migration:** `supabase/migrations/001_initial_schema.sql`

```sql
CREATE TABLE layouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'STUDIO',
  version INT NOT NULL DEFAULT 19,
  data JSONB NOT NULL,
  theme TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER layouts_updated_at BEFORE UPDATE ON layouts FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE layouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own layout"
  ON layouts FOR ALL USING (auth.uid() = user_id);
```

**3.2 Seed**

Efter migration: manuel insert med `patchbay_layout.json` indhold i `data` kolonne, eller seed-script som kører ved første login (store opretter layout hvis ingen findes).

---

## Fase 4: Auth

**4.1 Middleware:** `app/middleware/auth.ts`

Tilpas [ae-slaeng/middleware/auth.ts](ae-slaeng/middleware/auth.ts): redirect til `/login` (ikke `/auth/login`). Fjern email-verifikationstjek (planen specificerer kun "login krævet"). Brug `defineNuxtRouteMiddleware` + `useSupabaseUser()`.

**4.2 Login:** `app/pages/login.vue`

UCard med UFormField, UInput (email, password), UButton. Brug `useSupabaseClient().auth.signInWithPassword()`. Ved success: `navigateTo(redirect query param eller '/')`.

**4.3 Callback:** `app/pages/auth/callback.vue`

Exchange token fra URL (Supabase sender bruger hertil efter OAuth/email confirm). Brug `useSupabaseClient().auth.exchangeCodeForSession()` hvis PKCE, eller bare vent på session. Redirect til `/`.

**4.4 Layouts**

- `app/layouts/default.vue` — NuxtPage wrapper med patchbay-styling
- `app/layouts/auth.vue` — centreret login-layout for login/callback

---

## Fase 5: Tailwind + temaer

**5.1** `assets/css/patchbay.css`

Port alle 5 temaer fra [patchbay.html](patchbay.html) linje 10–124. Brug `--pb-`* prefix: `--pb-bg`, `--pb-chassis`, `--pb-faceplate`, `--pb-jack-bg`, `--pb-jack-hole`, `--pb-jack-ring`, `--pb-border`, `--pb-text`, `--pb-text-dim`, `--pb-label`, `--pb-label-dim`, `--pb-full`, `--pb-half`, `--pb-mic-dot`, `--pb-line-dot`, `--pb-inst-dot`, `--pb-cv-dot`, `--pb-red`, `--pb-ok`, `--pb-warn`.

Body-klasser: `body.t-green`, `body.t-blue`, `body.t-tape`, `body.t-paper` (default = ingen klasse).

**5.2 Tailwind extend**

I nuxt.config eller tailwind.config: `theme.extend.colors` med CSS vars som `pb-chassis: 'var(--pb-chassis)'` etc., så `bg-pb-chassis`, `text-pb-label` fungerer.

**5.3 Jack skeuomorf**

Scoped CSS i `PatchbayJack.vue`: `box-shadow: inset 0 2px 5px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.18)` — direkte fra patchbay.html linje 233.

**5.4 Marching ants**

`@keyframes march-full`, `@keyframes march-half` i patchbay.css — fra linje 251–262.

---

## Fase 6: Pinia Store

**Fil:** `app/stores/patchbay.ts` (setup-store)

**State:** `layout`, `layoutId`, `theme`, `loading`, `saving`, `dirty`, `selected` (Set), `brushing`, `dragSource`, `editTarget`, `editModalOpen`

**Getters:** `totalPoints`, `selectionCount`

**Actions:** 

- `loadLayout()` — fetch fra Supabase, upsert ved ingen række
- `saveLayout()` — debounce 500ms, upsert `layouts`
- `updatePoint(bi,ri,pi, patch)`, `swapPoints()`, `swapSelectionTo()`, `moveSelectionLeft/Right()`
- `addBay()`, `removeBay(bi)`, `clearSelection()`, `exportJson()`, `importJson()`, `resetToDefault()` (fetch `/default-layout.json` og save)

**Helpers:** `uid()`, `sparePoint()` — port fra patchbay.html linje 363–366.

---

## Fase 7: Komponent-rendering (kerne)


| Komponent             | Ansvar                                         | Kilde                    |
| --------------------- | ---------------------------------------------- | ------------------------ |
| PatchbayView          | loadLayout, keyboard/mouseup, wrap bays        | render() + doc listeners |
| PatchbayTopbar        | studio-navn, pt-count, theme-switcher, knapper | topbar HTML              |
| PatchbayLegend        | MIC/LINE/INST/CV + FULL/HALF + badges + hints  | legend HTML              |
| PatchbayBay           | header (UInput navn, remove), Faceplate        | bay + faceplate          |
| PatchbayFaceplate     | scroll-x, rows + dividers + NormSvg            | faceplate-scroll         |
| PatchbayRow           | flex af Jack + MidDivider efter col 24         | jack-strip               |
| PatchbayJack          | jack-hole, sig-dot, norm-bar, label            | jack-unit                |
| PatchbayMidDivider    | 6px vertikal                                   | jack-mid-divider         |
| PatchbayNormSvg       | SVG paths colX(i), norm-full/half              | buildNormSVG             |
| PatchbayRowDivider    | TOP · BOTTOM separator                         | row-divider              |
| PatchbaySectionLabels | sec1/sec2 UInputs                              | section-label-strip      |
| PatchbayCapacityBadge | ok/warn/over UBadge                            | badge()                  |


`colX(i)` fra patchbay.html linje 354–357: `i*JACK_STRIDE + JACK_W/2 + (i>=24 ? MID_DIV_W : 0)`.

---

## Fase 8: Interaktioner

**8.1 usePatchbaySelection.ts**

- `addSel`, `toggleSel`, `clearSel` — kald store actions
- mousedown på jack: shift=toggle, ellers clear+add
- mouseover under mousedown = brush-add
- mouseup på document = stop brushing (som patchbay.html linje 367)

**8.2 usePatchbayDragDrop.ts**

HTML5 dragstart/dragend/dragover/drop. Single swap: `swapPoints`. Multi: `swapSelectionTo`. Clear drag-over classes on dragend.

**8.3 PatchbayEditModal.vue**

UModal, label input, signal pills (MIC/LINE/INST/CV/—), norm pills (FULL/HALF/FREE), notes textarea. Save → `updatePoint`, Cancel → luk modal.

**8.4 PatchbaySelectionBar.vue**

Fixed bottom, move left/right/clear — kalder `moveSelectionLeft/Right`, `clearSelection`.

**8.5 PatchbayThemeSwitcher.vue**

5 cirkler, sæt body class + `store.theme`, persist i localStorage eller Supabase layout.theme.

**8.6 Keyboard**

Escape: luk modal eller clearSelection. Enter (når modal åben, ikke i textarea): save.

---

## Fase 9: Ekstra funktionalitet

- **Export JSON** — Blob, `patchbay_layout.json`, fra `layout`
- **Import JSON** — file input, parse, validate (bays/rows/points struktur), `layout = parsed`, `saveLayout()`
- **Add/Remove bay** — allerede i store
- **Studio name** — inline UInput i topbar, v-model til `layout.name`
- **Reset** — fetch `/default-layout.json`, parse, replace layout, save
- **Auto-save** — topbar viser "Saving..." når `saving`, "Saved" ved success (kort toast eller tekst)

---

## Fase 10: Deploy

- `git init`, initial commit
- Vercel CLI: `vercel link`, env vars
- DNS: `patchbay.klanghaus.dk` CNAME → `cname.vercel-dns.com`

---

## Dataflow: layout ↔ Supabase

```mermaid
sequenceDiagram
    participant U as User
    participant S as Pinia Store
    participant DB as Supabase layouts

    U->>S: load page
    S->>DB: select * where user_id = ?
    alt has row
        DB-->>S: data JSONB
        S->>S: layout = data
    else no row
        S->>S: layout = fetch /default-layout.json
        S->>DB: insert layout
    end
    U->>S: edit (point, swap, add bay...)
    S->>S: dirty = true, debounced saveLayout()
    S->>DB: upsert data, version, theme
```



---

## Verifikationspunkter

1. Login → 3 bays, 288 points
2. Dobbeltklik jack → modal → gem → opdateret
3. Brush-select 5 jacks → selection bar → move right → korrekt
4. Drag jack → swap
5. Tema-skift → farver opdateres
6. Reload → data fra Supabase
7. Export JSON → download
8. Import JSON → erstattet og gemt

---

## Opmærksomhedspunkter

- **Nuxt init:** `nuxi init .` i patchbay-mappen; eksisterende filer forbliver. Overvej at flytte `patchbay.html` til `docs/` eller archive hvis ønsket.
- **Supabase redirect:** `exclude: ['/login', '/auth/callback']` er obligatorisk — ellers redirect-loop.
- **ae-slaeng vs plan:** ae-slaeng bruger `/auth/login`; planen bruger `/login` — følg planen.
- **Database schema:** `LayoutRow` i types matcher `layouts` tabel; `data` kolonne holder hele `PatchbayLayout`.

