import type { PatchbayTheme } from '~/types/patchbay'

const PB_THEME_KEY = 'pb-theme'

export function useTheme() {
  const store = usePatchbayStore()

  function setTheme(t: PatchbayTheme) {
    store.theme = t
    if (typeof document !== 'undefined') {
      document.body.className = t
      localStorage.setItem(PB_THEME_KEY, t)
    }
  }

  function loadTheme() {
    if (typeof document !== 'undefined') {
      const saved = (localStorage.getItem(PB_THEME_KEY) || '') as PatchbayTheme
      setTheme(saved)
    }
  }

  return { setTheme, loadTheme }
}
