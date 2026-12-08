# Patchbay

Et kort over et studies patchbays. Hver bay har to rækker med op til 48 stik, og hvert stik har et kortnavn, et fuldt navn, en signaltype (mic, line, inst, CV) og en normaling til stikket ovenover eller nedenunder (full, half eller ingen).

Prøv den på **[patchbay.allanasp.dk](https://patchbay.allanasp.dk)**. Den starter med mit eget studie som eksempel, og alt du ændrer bliver gemt i din egen browser (localStorage). Du kan eksportere og importere layoutet som JSON.

Et projekt fra [allanasp.dk/lab](https://allanasp.dk/lab).

## Det kan den

- Omdøbe studiet, hver bay og hvert stik, og skrive noter til signalvejen
- Vise signaltype og normaling, med animerede linjer mellem de normalt forbundne stik
- Vise det modsatte stik, når du holder musen over et stik
- Gruppere stik i navngivne, farvede sektioner (dobbeltklik på bjælken over stikkene)
- Vælge flere stik med shift-klik eller ved at trække, og flytte dem med træk og slip eller pilene
- Søge efter et stik på navn eller note
- Gemme og hente layoutet som JSON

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
- [Pinia](https://pinia.vuejs.org) til al tilstand, gemt i localStorage
- [Grundtone](https://grundtone.com) til knapper, felter, modaler og tema
- Tailwind-utilities til selve panelet
- Staatliches og Alata via Fontsource

Layoutets format står i [`app/types/patchbay.ts`](app/types/patchbay.ts), og eksemplet ligger i [`public/default-layout.json`](public/default-layout.json). Delebilledet og ikonet tegnes af `python3 scripts/og-image.py`.

## Licens

[MIT](LICENSE)
