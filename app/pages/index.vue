<script setup lang="ts">
const store = usePatchbayStore()
const { public: { siteUrl } } = useRuntimeConfig()

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        'name': 'Patchbay',
        'url': siteUrl,
        'applicationCategory': 'MultimediaApplication',
        'operatingSystem': 'Web',
        'inLanguage': 'da',
        'author': { '@type': 'Person', 'name': 'Allan Asp', 'url': 'https://allanasp.dk' },
      }),
    },
  ],
})

onMounted(() => {
  store.loadLayout()
})
</script>

<template>
  <main class="page">
    <header class="intro no-print">
      <p class="intro__kicker">
        <a href="https://allanasp.dk/lab">Lab</a> · allanasp.dk
      </p>
      <h1 class="intro__title">Patchbay</h1>
      <p class="intro__text">
        Et kort over studiets patchbays, bygget op om udstyret: hver preamp, båndmaskine og synth har sine
        ind- og udgange på bestemte stik. Ret det til, så det passer til jeres egen bay, og print strimler
        til panelet og en oversigt til væggen. Alt bliver gemt i din egen browser.
      </p>
    </header>

    <ClientOnly>
      <PatchbayView />
      <template #fallback>
        <p class="loading">Henter patchbay …</p>
      </template>
    </ClientOnly>

    <section class="about no-print" aria-labelledby="about-title">
      <h2 id="about-title" class="about__title">Hvorfor tegne en patchbay?</h2>
      <div class="about__cols">
        <div class="about__text">
          <p>
            En patchbay samler alle ind- og udgange i studiet ét sted. Hver kolonne har et stik foroven og et
            forneden, og bag panelet er de ofte forbundet, så signalet løber videre uden et kabel. Det kaldes
            normaling. Det er smart, indtil man har glemt hvad der sidder hvor.
          </p>
          <p>
            Her kan du se hele signalvejen i mit studie: preamps, båndmaskiner, synths og effekter, og hvilke
            stik der er normalt forbundne. Vælg et stik, så bliver det stik, det er forbundet med, markeret.
          </p>
          <h3 class="about__sub">Det kan du</h3>
          <ul class="about__list">
            <li>Oprette udstyr og lægge dets ind- og udgange på stikkene</li>
            <li>Se alt udstyr med de stik, det bruger, og hoppe direkte til et stik</li>
            <li>Markere signaltypen og vælge full, half eller ingen normaling for hver kolonne</li>
            <li>Flytte stik med træk og slip, pilene eller knapperne</li>
            <li>Søge efter stik, udstyr eller noter</li>
            <li>Printe strimler i de mål, jeres bay har, og ark med oversigt, udstyr, normaler og noter</li>
            <li>Gemme det hele som en fil og dele den med resten af studiet</li>
          </ul>
        </div>

        <div class="about__keys">
          <h3 class="about__sub">Normaling</h3>
          <dl class="about__dl">
            <dt>Full normal</dt>
            <dd>Signalet går fra top til bund. Et kabel i enten top eller bund bryder forbindelsen.</dd>
            <dt>Half normal</dt>
            <dd>Et kabel i toppen tager en kopi af signalet. Kun et kabel i bunden bryder forbindelsen.</dd>
            <dt>Ingen</dt>
            <dd>De to stik har intet med hinanden at gøre.</dd>
          </dl>
          <h3 class="about__sub">Kildekode</h3>
          <p>
            Nuxt, Pinia og designsystemet Grundtone. Koden ligger åbent på
            <a href="https://github.com/allanasp/patchbay" rel="noopener">GitHub</a>.
          </p>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.page {
  max-width: 1600px;
  margin: 0 auto;
}

.loading {
  min-height: 60vh;
  color: var(--pb-text-dim);
}

.intro {
  max-width: 760px;
  margin-bottom: 32px;
}

.intro__kicker {
  margin: 0 0 8px;
  color: var(--pb-text-dim);
  font-size: 14px;
}

.intro__kicker a {
  color: inherit;
}

.intro__title {
  margin: 0;
  font-family: 'Staatliches', sans-serif;
  font-size: clamp(48px, 8vw, 96px);
  font-weight: 400;
  line-height: 0.95;
  letter-spacing: 0.02em;
}

.intro__text {
  margin: 16px 0 0;
  color: #c9c3b4;
  font-size: 18px;
  line-height: 1.55;
}

.about {
  max-width: 1100px;
  margin-top: 72px;
  padding-top: 32px;
  border-top: 1px solid var(--pb-border);
  color: #c9c3b4;
  font-size: 17px;
  line-height: 1.6;
}

.about__title {
  margin: 0 0 20px;
  color: var(--pb-text);
  font-family: 'Staatliches', sans-serif;
  font-size: 36px;
  font-weight: 400;
}

.about__cols {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 48px;
}

.about__sub {
  margin: 32px 0 12px;
  color: var(--pb-text);
  font-family: 'Staatliches', sans-serif;
  font-size: 22px;
  font-weight: 400;
  letter-spacing: 0.04em;
}

.about__keys .about__sub:first-child {
  margin-top: 0;
}

.about p {
  margin: 0 0 16px;
}

.about a {
  color: var(--pb-accent);
}

.about__list {
  margin: 0;
  padding-left: 20px;
}

.about__dl {
  margin: 0;
}

.about__dl dt {
  color: var(--pb-text);
}

.about__dl dd {
  margin: 0 0 12px;
}

@media (max-width: 800px) {
  .about__cols {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}
</style>
