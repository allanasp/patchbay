# Patchbay

Et kort over et studies patchbays, bygget op om udstyret. Hver preamp, båndmaskine og synth har sine ind- og udgange på faste stik, og du kan se med det samme, hvilke stik der er normalt forbundne. Bagefter kan du printe mærkestrimler til panelet og en oversigt til væggen.

Prøv den på **[patchbay.allanasp.dk](https://patchbay.allanasp.dk)** (dansk) eller **[patchbay.allanasp.dk/en](https://patchbay.allanasp.dk/en)** (engelsk). Den starter med mit eget studie som eksempel, og alt du ændrer, bliver gemt i din egen browser.

Et projekt fra [allanasp.dk/lab](https://allanasp.dk/lab). Lavet i samarbejde med og på foranledning af [Isak Rags](https://www.instagram.com/isak.asp/).

*[English below](#english)*

## Det kan den

Appen har tre visninger: **Panel**, **Udstyr** og **Print**.

- **Panel:** Hver bay har to rækker med op til 48 stik. Vælg et stik for at knytte det til et stykke udstyr, en port og en retning (ind eller ud), og for at sætte signaltype (mic, line, inst, CV) og normal for kolonnen (fuld, halv eller ingen). Stikket, det er normalt forbundet med, lyser op.
- **Flyt stik** med træk og slip, piletasterne eller knapperne. På en telefon holder du fingeren på stikket et øjeblik og trækker det så.
- **Udstyr:** Alt udstyret med de stik, det bruger. Klik på et stik for at finde det på panelet.
- **Print:** Mærkestrimler til panelet i din bays mål, en teststrimmel med lineal, og ark med oversigt, udstyrsliste, normaler og noter.
- **Søg** efter stik, udstyr eller noter.
- **Gem som fil** og åbn den igen, så resten af studiet kan få det samme layout.

Strimlernes mål (afstand mellem stik, højde, margen og skriftstørrelse) kan rettes i printvisningen og bliver gemt med layoutet. Standardmålene er et gæt, så print teststrimlen og tilpas dem til din egen bay.

## Kom i gang

Kræver [Bun](https://bun.sh).

```bash
bun install
bun run dev        # http://localhost:3000
bun run generate   # statisk build i .output/public
bun run lint
bun run typecheck
```

## Teknik

- [Nuxt 4](https://nuxt.com) som ren klient-app (`ssr: false`), bygget statisk med `nuxt generate`
- [Pinia](https://pinia.vuejs.org) til al tilstand, gemt i localStorage under nøglen `patchbay-layout`
- [Grundtone](https://grundtone.com) til knapper, felter, modaler og tema
- Tailwind-utilities til selve panelet
- [@nuxtjs/i18n](https://i18n.nuxtjs.org): dansk på `/`, engelsk på `/en`, tekster i `i18n/locales/{da,en}/`
- Staatliches og Alata via Fontsource

Layoutets format står i [`app/types/patchbay.ts`](app/types/patchbay.ts), og eksemplet ligger i [`public/default-layout.json`](public/default-layout.json). Delebilledet og ikonet tegnes af `python3 scripts/og-image.py`.

Der er ingen backend og intet login. Besøg på patchbay.allanasp.dk tælles med Matomo uden cookies, og Do Not Track bliver respekteret. Lokalt og på preview-adresser tælles der ikke.

## Fejl og idéer

Fandt du en fejl eller har du en idé? [Opret et issue](https://github.com/allanasp/patchbay/issues).

## Licens

[MIT](LICENSE)

---

## English

A map of a studio's patchbays, built around the gear. Every preamp, tape machine and synth has its inputs and outputs on fixed jacks, and you can see at a glance which jacks are normalled. Then print label strips for the panel and an overview for the wall.

Try it at **[patchbay.allanasp.dk/en](https://patchbay.allanasp.dk/en)**. It starts with my own studio as an example, and everything you change is saved in your own browser.

A project from [allanasp.dk/lab](https://allanasp.dk/lab). Made in collaboration with, and at the suggestion of, [Isak Rags](https://www.instagram.com/isak.asp/).

### What it does

The app has three views: **Panel**, **Devices** and **Print**.

- **Panel:** Each bay has two rows of up to 48 jacks. Pick a jack to link it to a device, a port and a direction (in or out), and to set its signal type (mic, line, inst, CV) and the normal for its column (full, half or none). The jack it is normalled to lights up.
- **Move jacks** with drag and drop, the arrow keys or the buttons. On a phone, hold your finger on a jack for a moment and then drag it.
- **Devices:** All the gear with the jacks it uses. Click a jack to find it on the panel.
- **Print:** Label strips sized to your bay, a test strip with a ruler, and sheets with an overview, a device list, normals and notes.
- **Search** jacks, devices or notes.
- **Save as a file** and open it again, so the rest of the studio can share the same layout.

The strip measurements (jack spacing, height, margin and font size) can be adjusted in the print view and are saved with the layout. The defaults are a guess, so print the test strip and fit them to your own bay.

### Getting started

Requires [Bun](https://bun.sh). The commands are the same as above: `bun install`, then `bun run dev`.

No backend and no login. Visits to patchbay.allanasp.dk are counted with cookieless Matomo, and Do Not Track is respected. Nothing is counted locally or on preview URLs.

Found a bug or have an idea? [Open an issue](https://github.com/allanasp/patchbay/issues).

### License

[MIT](LICENSE)
