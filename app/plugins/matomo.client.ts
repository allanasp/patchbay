/**
 * Count visits with Matomo on 30blackbirds' own server, the same as allanasp.dk.
 *
 * Tracking is cookieless: no cookies or local storage are set, so no consent
 * banner is needed. Visitors who ask for Do Not Track are not counted. The
 * site is a single-page app after the first load, so each route change (for
 * example switching to /en) is sent as its own page view.
 */
const MATOMO_URL = 'https://matomo.30blackbirds.com/'

/* The same site as allanasp.dk. Titles carry the domain, so pages with the same path on different subdomains stay apart */
const SITE_ID = '3'

/* Only the live site counts: Vercel previews and local production builds stay out of the reports */
const LIVE_HOST = 'patchbay.allanasp.dk'

type MatomoCommand = [string, ...unknown[]]

function titleWithDomain() {
  return `${location.hostname}/ ${document.title}`
}

declare global {
  interface Window {
    _paq?: MatomoCommand[]
  }
}

export default defineNuxtPlugin(() => {
  if (!import.meta.env.PROD || location.hostname !== LIVE_HOST) return

  /* matomo.js swaps window._paq for its own object, so always look it up */
  window._paq = window._paq || []
  const paq = (command: MatomoCommand) => window._paq?.push(command)
  paq(['disableCookies'])
  paq(['setDoNotTrack', true])
  paq(['enableLinkTracking'])
  paq(['setTrackerUrl', `${MATOMO_URL}matomo.php`])
  paq(['setSiteId', SITE_ID])
  paq(['setDocumentTitle', titleWithDomain()])
  paq(['trackPageView'])

  const script = document.createElement('script')
  script.async = true
  script.src = `${MATOMO_URL}matomo.js`
  document.head.appendChild(script)

  /* Send a view once the new page and its title are in place */
  const nuxtApp = useNuxtApp()
  let previous = window.location.href
  nuxtApp.hook('page:finish', () => {
    window.setTimeout(() => {
      const current = window.location.href
      if (current === previous) return
      paq(['setReferrerUrl', previous])
      paq(['setCustomUrl', current])
      paq(['setDocumentTitle', titleWithDomain()])
      paq(['trackPageView'])
      previous = current
    }, 0)
  })
})
