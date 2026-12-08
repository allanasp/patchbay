import tailwindcss from '@tailwindcss/vite'
import { createTheme } from '@grundtone/core'

const siteUrl = 'https://patchbay.allanasp.dk'

/* Same night, ink and one blue as the other Lab projects. Always dark, so light gets the same tokens */
const labTokens = {
  typography: {
    fontFamily: {
      base: '\'Alata\', system-ui, sans-serif',
      heading: '\'Staatliches\', sans-serif',
      mono: '\'Alata\', system-ui, sans-serif',
    },
  },
  radius: {
    none: '0', xs: '0', sm: '0', md: '0', lg: '0',
    xl: '0', '2xl': '0', '3xl': '0', full: '9999px',
  },
  colors: {
    primary: '#6b99ff',
    primaryLight: '#93b5ff',
    primaryDark: '#4a78e0',
    onPrimary: '#0a0a09',
    secondary: '#c9c3b4',
    secondaryLight: '#f2ede0',
    secondaryDark: '#9a9486',
    background: '#0a0a09',
    backgroundAlt: '#121210',
    surface: '#141412',
    surfaceAlt: '#1b1b18',
    surfaceRaised: '#20201d',
    text: '#f2ede0',
    textSecondary: '#c9c3b4',
    textTertiary: '#9a9486',
    borderLight: '#24241f',
    borderMedium: '#3a3a33',
    focus: '#6b99ff',
    focusRing: 'rgba(107, 153, 255, 0.35)',
  },
}

const labTheme = createTheme({ light: labTokens, dark: labTokens })

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  /* Static prerender of the page; the editor itself renders on the client (ClientOnly) */
  nitro: { prerender: { routes: ['/', '/en'] } },

  modules: ['@grundtone/nuxt', '@pinia/nuxt', '@nuxt/eslint', '@nuxtjs/i18n'],

  /* Danish at /, English at /en. Each component has its own message file per language */
  i18n: {
    baseUrl: siteUrl,
    defaultLocale: 'da',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    langDir: 'locales/',
    locales: [
      { code: 'da', language: 'da-DK', name: 'Dansk', files: ['da/common.json', 'da/details.json', 'da/devices.json', 'da/print.json'] },
      { code: 'en', language: 'en-US', name: 'English', files: ['en/common.json', 'en/details.json', 'en/devices.json', 'en/print.json'] },
    ],
  },

  grundtone: {
    /* Spread into plain objects to match the module's option type */
    theme: { light: { ...labTheme.light }, dark: { ...labTheme.dark } },
  },

  css: [
    '@fontsource/alata/400.css',
    '@fontsource/staatliches/400.css',
    '~/assets/css/main.css',
  ],

  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: { public: { siteUrl } },

  app: {
    head: {
      /* Title, description, canonical, hreflang and Open Graph are set per language in pages/index.vue */
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0a0a09' },
        { name: 'color-scheme', content: 'dark' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
    },
  },

  eslint: {
    config: { stylistic: false },
  },
})
