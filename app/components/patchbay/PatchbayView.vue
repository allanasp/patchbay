<script setup lang="ts">
import type { ViewMode } from '~/types/patchbay'
import { parseKey, pointKey } from '~/stores/patchbay'

const store = usePatchbayStore()
const { t, locale } = useI18n()

const tabs = computed<{ value: ViewMode, label: string }[]>(() => [
  { value: 'panel', label: t('view.panel') },
  { value: 'devices', label: t('view.devices') },
  { value: 'print', label: t('view.print') },
])

/* Below this width each bay is drawn as two halves of 24, and the details become a sheet from the bottom */
const narrow = ref(false)
let mq: MediaQueryList | null = null

function onMq() {
  narrow.value = mq?.matches ?? false
}

/* Arrow keys walk the panel, Escape lets go */
function onKeyDown(e: KeyboardEvent) {
  if (store.view !== 'panel') return
  const target = e.target as HTMLElement
  if (target.closest('input, textarea, select, [role="dialog"]')) return
  if (e.key === 'Escape') {
    store.select(null)
    return
  }
  const key = store.selectedKey
  if (!key || !store.layout) return
  const [bi, ri, pi] = parseKey(key)
  const moves: Record<string, [number, number, number]> = {
    ArrowLeft: [bi, ri, pi - 1],
    ArrowRight: [bi, ri, pi + 1],
    ArrowUp: ri === 1 ? [bi, 0, pi] : [bi - 1, 1, pi],
    ArrowDown: ri === 0 ? [bi, 1, pi] : [bi + 1, 0, pi],
  }
  const next = moves[e.key]
  if (!next) return
  const [nb, nr, np] = next
  if (!store.layout.bays[nb]?.rows[nr]?.points[np]) return
  e.preventDefault()
  store.select(pointKey(nb, nr, np))
  nextTick(() => {
    document.querySelector<HTMLElement>('.cell[aria-pressed="true"]')?.focus({ preventScroll: false })
  })
}

/* The view lives in the address, so #udstyr (#devices in English) and #print can be linked to and survive a reload */
const hashesByLocale: Record<string, Record<ViewMode, string>> = {
  da: { panel: '', devices: '#udstyr', print: '#print' },
  en: { panel: '', devices: '#devices', print: '#print' },
}
const hashes = computed(() => hashesByLocale[locale.value] ?? hashesByLocale.da!)

const route = useRoute()

/* Either language's hash opens the view, so shared links work across languages */
function viewFromHash(hash: string) {
  const found = Object.values(hashesByLocale)
    .flatMap(map => (Object.keys(map) as ViewMode[]).filter(v => map[v] && map[v] === hash))[0]
  store.view = found ?? 'panel'
}

/* Read through the router: right after a prerendered page loads, location.hash can still be empty */
function onHashChange() {
  viewFromHash(location.hash)
}

watch(() => store.view, (v) => {
  history.replaceState(null, '', hashes.value[v] || location.pathname + location.search)
})

onMounted(() => {
  viewFromHash(route.hash)
  window.addEventListener('hashchange', onHashChange)
  mq = window.matchMedia('(max-width: 900px)')
  onMq()
  mq.addEventListener('change', onMq)
  document.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  mq?.removeEventListener('change', onMq)
  window.removeEventListener('hashchange', onHashChange)
  document.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <div v-if="store.loading" class="view__loading">
    {{ t('view.loading') }}
  </div>
  <div v-else-if="store.layout" class="view">
    <PatchbayTopbar class="no-print" />

    <nav class="view__tabs no-print" role="tablist" :aria-label="t('view.tabs')">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        type="button"
        role="tab"
        class="view__tab"
        :aria-selected="store.view === tab.value"
        @click="store.view = tab.value"
      >
        {{ tab.label }}
        <span v-if="tab.value === 'devices'" class="view__count">{{ store.layout.devices.length }}</span>
      </button>
    </nav>

    <div v-if="store.view === 'panel'" class="view__panel">
      <div class="view__bays">
        <PatchbayKey />
        <PatchbayBay
          v-for="(bay, bi) in store.layout.bays"
          :key="bay.id"
          :bay="bay"
          :bi="bi"
          :narrow="narrow"
        />
        <button type="button" class="view__add no-print" @click="store.addBay(t('view.newBay'))">
          {{ t('view.addBay') }}
        </button>
      </div>
      <div class="view__aside" :class="{ 'view__aside--sheet': narrow, 'view__aside--open': narrow && store.selection }">
        <PatchbayDetails />
      </div>
    </div>

    <PatchbayDevices v-else-if="store.view === 'devices'" />
    <PatchbayPrint v-else />
  </div>
</template>

<style scoped>
.view__loading {
  min-height: 60vh;
  color: var(--pb-text-dim);
}

.view__tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--pb-border);
}

.view__tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 16px;
  margin-bottom: -1px;
  background: transparent;
  border: 0;
  border-bottom: 2px solid transparent;
  color: var(--pb-text-dim);
  font-family: 'Staatliches', sans-serif;
  font-size: 20px;
  letter-spacing: 0.06em;
  cursor: pointer;
}

.view__tab:hover,
.view__tab:focus-visible {
  color: var(--pb-text);
}

.view__tab[aria-selected='true'] {
  color: var(--pb-text);
  border-bottom-color: var(--pb-accent);
}

.view__count {
  color: var(--pb-text-dim);
  font-family: 'Alata', sans-serif;
  font-size: 13px;
  letter-spacing: 0;
}

.view__panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 24px;
  align-items: start;
}

.view__bays {
  display: flex;
  flex-direction: column;
  gap: 28px;
  min-width: 0;
}

.view__add {
  align-self: flex-start;
  min-height: 40px;
  padding: 0 16px;
  background: transparent;
  border: 1px dashed var(--pb-border-strong);
  color: var(--pb-text-dim);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.view__add:hover,
.view__add:focus-visible {
  color: var(--pb-text);
  border-color: var(--pb-accent);
}

.view__aside {
  position: sticky;
  top: 16px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
}

@media (max-width: 900px) {
  .view__panel {
    grid-template-columns: minmax(0, 1fr);
  }

  /* On a phone the details slide up from the bottom when a jack is chosen */
  .view__aside--sheet {
    position: fixed;
    top: auto;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 200;
    max-height: 62vh;
    border-top: 1px solid var(--pb-border-strong);
    box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.4);
    transform: translateY(105%);
    transition: transform 0.18s ease;
  }

  .view__aside--open {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .view__aside--sheet {
    transition: none;
  }
}
</style>
