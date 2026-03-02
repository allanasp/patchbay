// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: false,

  modules: [
    '@nuxt/ui',
    '@nuxtjs/supabase',
    '@pinia/nuxt',
    '@nuxtjs/google-fonts',
  ],

  supabase: {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_KEY,
    redirectOptions: {
      login: '/login',
      callback: '/auth/callback',
      exclude: ['/login', '/auth/callback'],
    },
  },

  googleFonts: {
    families: {
      'IBM Plex Mono': [300, 400, 500, 600],
    },
    display: 'swap',
    preload: true,
  },

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Patchbay',
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      ],
    },
  },

  // pb-* colors are defined in patchbay.css; use bg-[var(--pb-chassis)] etc in templates
})
