<script setup lang="ts">
const store = usePatchbayStore()
const { t, locale } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const { public: { siteUrl } } = useRuntimeConfig()

/* lang on <html>, hreflang alternates, canonical and og:locale for each language */
const localeHead = useLocaleHead()

const ogImage = `${siteUrl}/og.png`
const pageUrl = computed(() => locale.value === 'da' ? siteUrl : `${siteUrl}/${locale.value}`)

useHead(() => ({
  htmlAttrs: localeHead.value.htmlAttrs,
  link: localeHead.value.link,
  meta: localeHead.value.meta,
}))

useSeoMeta({
  title: () => t('seo.title'),
  description: () => t('seo.description'),
  ogType: 'website',
  ogSiteName: 'Patchbay',
  ogTitle: () => t('seo.title'),
  ogDescription: () => t('seo.description'),
  ogUrl: () => pageUrl.value,
  ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: () => t('seo.imageAlt'),
  twitterCard: 'summary_large_image',
  twitterTitle: () => t('seo.title'),
  twitterDescription: () => t('seo.description'),
  twitterImage: ogImage,
})

useHead(() => ({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': ['WebApplication', 'LearningResource'],
        'name': 'Patchbay',
        'url': pageUrl.value,
        'description': t('seo.description'),
        'image': ogImage,
        'applicationCategory': 'MultimediaApplication',
        'operatingSystem': 'Web',
        'browserRequirements': 'Requires JavaScript',
        'inLanguage': locale.value === 'da' ? 'da-DK' : 'en-US',
        'isAccessibleForFree': true,
        'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'DKK' },
        'learningResourceType': t('seo.learningType'),
        'teaches': t('seo.teaches'),
        'license': 'https://opensource.org/licenses/MIT',
        'codeRepository': 'https://github.com/allanasp/patchbay',
        'author': { '@type': 'Person', 'name': 'Allan Asp', 'url': 'https://allanasp.dk' },
        'isPartOf': { '@type': 'WebSite', 'name': 'Allan Asp Lab', 'url': 'https://allanasp.dk/lab' },
      }),
    },
  ],
}))

const features = ['devices', 'overview', 'signal', 'move', 'search', 'print', 'share'] as const
const checks = ['normal', 'direction', 'power', 'jack'] as const

onMounted(() => {
  store.loadLayout()
})
</script>

<template>
  <main class="page">
    <header class="intro no-print">
      <p class="intro__kicker">
        <span><a href="https://allanasp.dk/lab">Lab</a> · allanasp.dk</span>
        <NuxtLink
          class="intro__lang"
          :to="switchLocalePath(locale === 'da' ? 'en' : 'da')"
          :lang="locale === 'da' ? 'en' : 'da'"
          :hreflang="locale === 'da' ? 'en' : 'da'"
        >
          {{ t('page.otherLanguage') }}
        </NuxtLink>
      </p>
      <h1 class="intro__title">Patchbay</h1>
      <p class="intro__text">{{ t('page.intro') }}</p>
    </header>

    <ClientOnly>
      <PatchbayView />
      <template #fallback>
        <p class="loading">{{ t('view.loading') }}</p>
      </template>
    </ClientOnly>

    <section class="about no-print" aria-labelledby="about-title">
      <h2 id="about-title" class="about__title">{{ t('page.about.title') }}</h2>
      <div class="about__cols">
        <div class="about__text">
          <p>{{ t('page.about.p1') }}</p>
          <p>{{ t('page.about.p2') }}</p>
          <h3 class="about__sub">{{ t('page.about.featuresTitle') }}</h3>
          <ul class="about__list">
            <li v-for="f in features" :key="f">{{ t(`page.about.features.${f}`) }}</li>
          </ul>
        </div>

        <div class="about__keys">
          <h3 class="about__sub">{{ t('page.normals.title') }}</h3>
          <dl class="about__dl">
            <dt>Full normal</dt>
            <dd>{{ t('page.normals.full') }}</dd>
            <dt>Half normal</dt>
            <dd>{{ t('page.normals.half') }}</dd>
            <dt>{{ t('page.normals.freeName') }}</dt>
            <dd>{{ t('page.normals.free') }}</dd>
          </dl>
          <h3 class="about__sub">{{ t('page.source.title') }}</h3>
          <i18n-t keypath="page.source.text" tag="p" scope="global">
            <template #github>
              <a href="https://github.com/allanasp/patchbay" rel="noopener">GitHub</a>
            </template>
          </i18n-t>
          <h3 class="about__sub">{{ t('page.feedback.title') }}</h3>
          <i18n-t keypath="page.feedback.text" tag="p" scope="global">
            <template #bug>
              <a href="https://github.com/allanasp/patchbay/issues/new?template=fejl.yml" rel="noopener" target="_blank">{{ t('page.feedback.bug') }}</a>
            </template>
            <template #feature>
              <a href="https://github.com/allanasp/patchbay/issues/new?template=forslag.yml" rel="noopener" target="_blank">{{ t('page.feedback.feature') }}</a>
            </template>
          </i18n-t>
        </div>
      </div>
    </section>

    <section class="about no-print" aria-labelledby="theory-title">
      <h2 id="theory-title" class="about__title">{{ t('page.theory.title') }}</h2>
      <div class="theory">
        <div>
          <h3 class="about__sub">{{ t('page.theory.direction.title') }}</h3>
          <p>{{ t('page.theory.direction.p1') }}</p>
          <p class="theory__marks">
            <span><PatchbayDirMark dir="out" /> {{ t('page.theory.direction.out') }}</span>
            <span><PatchbayDirMark dir="in" /> {{ t('page.theory.direction.in') }}</span>
          </p>
          <p>{{ t('page.theory.direction.p2') }}</p>
        </div>
        <div>
          <h3 class="about__sub">{{ t('page.theory.routing.title') }}</h3>
          <p>{{ t('page.theory.routing.p1') }}</p>
          <p>{{ t('page.theory.routing.p2') }}</p>
        </div>
        <div>
          <h3 class="about__sub">{{ t('page.theory.trouble.title') }}</h3>
          <ol class="about__list">
            <li v-for="c in checks" :key="c">{{ t(`page.theory.trouble.${c}`) }}</li>
          </ol>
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
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 24px;
}

.intro__kicker a {
  color: inherit;
}

.intro__lang:hover,
.intro__lang:focus-visible {
  color: var(--pb-text);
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
  color: var(--pb-text-mid);
  font-size: 18px;
  line-height: 1.55;
}

.about {
  max-width: 1100px;
  margin-top: 72px;
  padding-top: 32px;
  border-top: 1px solid var(--pb-border);
  color: var(--pb-text-mid);
  font-size: 16px;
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
  font-size: 20px;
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

.theory {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 48px;
}

.theory .about__sub {
  margin-top: 0;
}

.theory__marks {
  display: flex;
  gap: 24px;
  color: var(--pb-text);
}

.theory__marks span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 800px) {
  .about__cols,
  .theory {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .theory > div + div {
    margin-top: 24px;
  }
}
</style>
