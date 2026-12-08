<script setup lang="ts">
import { parseKey } from '~/stores/patchbay'

const store = usePatchbayStore()

const visible = ref(false)
const pos = ref({ x: 0, y: 0 })
let showTimeout: ReturnType<typeof setTimeout> | null = null

const hoveredPoint = computed(() => {
  if (!store.hoveredJack || !store.layout) return null
  const [bi, ri, pi] = parseKey(store.hoveredJack)
  const bay = store.layout.bays[bi]
  if (!bay) return null
  const point = bay.rows[ri]?.points[pi]
  if (!point || (!point.shorthand && !point.label) || point.shorthand === 'SPARE') return null
  const partnerRi = ri === 0 ? 1 : 0
  const partner = bay.rows[partnerRi]?.points[pi] ?? null
  return { bi, ri, pi, point, partner, partnerRi, bayName: bay.name, norm: point.norm }
})

watch(
  () => store.hoveredJack,
  (key) => {
    if (showTimeout) { clearTimeout(showTimeout); showTimeout = null }
    if (!key) {
      visible.value = false
      return
    }
    showTimeout = setTimeout(() => {
      if (store.hoveredJack !== key) return
      const [bi, ri, pi] = parseKey(key)
      const el = document.querySelector(`[data-bi="${bi}"][data-ri="${ri}"][data-pi="${pi}"]`) as HTMLElement
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vw = window.innerWidth
      const above = rect.top > 200

      // Clamp X so the card (max 260px wide) stays within viewport
      const cardHalf = 130
      let x = rect.left + rect.width / 2
      x = Math.max(cardHalf + 8, Math.min(vw - cardHalf - 8, x))

      pos.value = {
        x,
        y: above ? rect.top - 8 : rect.bottom + 8,
      }
      visible.value = true
    }, 200)
  },
)

const normLabel = computed(() => {
  if (!hoveredPoint.value) return ''
  const n = hoveredPoint.value.norm
  return n === 'full' ? 'Full normal' : n === 'half' ? 'Half normal' : 'Ingen normaling'
})

const sigColor = computed(() => {
  if (!hoveredPoint.value) return ''
  const s = hoveredPoint.value.point.sig
  if (s === 'none') return ''
  return `var(--pb-${s}-dot)`
})

const cardAbove = computed(() => {
  if (!hoveredPoint.value) return true
  const [bi, ri, pi] = [hoveredPoint.value.bi, hoveredPoint.value.ri, hoveredPoint.value.pi]
  const el = document.querySelector(`[data-bi="${bi}"][data-ri="${ri}"][data-pi="${pi}"]`)
  return el ? el.getBoundingClientRect().top > 200 : true
})
</script>

<template>
  <Teleport to="body">
    <Transition name="hovercard">
      <div
        v-if="visible && hoveredPoint"
        class="pointer-events-none fixed z-[300] min-w-[180px] max-w-[320px] rounded border px-2.5 py-2 shadow-xl"
        :style="{
          left: pos.x + 'px',
          top: pos.y + 'px',
          transform: `translate(-50%, ${cardAbove ? '-100%' : '0'})`,
          background: 'var(--pb-chassis)',
          borderColor: 'var(--pb-border)',
          color: 'var(--pb-text)',
        }"
      >
        <!-- Full label (primary) -->
        <div
          v-if="hoveredPoint.point.label"
          class="mb-0.5 text-[14px] font-semibold leading-snug"
        >
          {{ hoveredPoint.point.label }}
        </div>

        <!-- Shorthand (secondary) -->
        <div
          class="mb-1 text-[12px] font-bold uppercase tracking-wider"
          :style="{ color: hoveredPoint.point.label ? 'var(--pb-text-dim)' : 'var(--pb-text)' }"
        >
          {{ hoveredPoint.point.shorthand }}
        </div>

        <!-- Signal + Normal -->
        <div class="mb-1 flex items-center gap-2 text-[12px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">
          <span v-if="hoveredPoint.point.sig !== 'none'" class="flex items-center gap-1">
            <span class="inline-block h-1.5 w-1.5 rounded-full" :style="{ background: sigColor }" />
            {{ hoveredPoint.point.sig }}
          </span>
          <span>{{ normLabel }}</span>
        </div>

        <!-- Partner mapping -->
        <div
          v-if="hoveredPoint.partner && hoveredPoint.norm !== 'free'"
          class="mb-1 flex items-center gap-1 text-[12px]"
          :style="{ color: 'var(--pb-half)' }"
        >
          <span>&darr;</span>
          <span class="uppercase">
            {{ hoveredPoint.partnerRi === 0 ? 'TOP' : 'BTM' }} #{{ hoveredPoint.pi + 1 }}:
            {{ hoveredPoint.partner.label || hoveredPoint.partner.shorthand }}
          </span>
        </div>

        <!-- Notes -->
        <div
          v-if="hoveredPoint.point.notes"
          class="border-t pt-1 text-[12px] italic"
          :style="{ borderColor: 'var(--pb-border)', color: 'var(--pb-text-dim)' }"
        >
          {{ hoveredPoint.point.notes }}
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.hovercard-enter-active { transition: opacity 0.12s ease, transform 0.12s ease; }
.hovercard-leave-active { transition: opacity 0.08s ease; }
.hovercard-enter-from { opacity: 0; }
.hovercard-leave-to { opacity: 0; }
</style>
