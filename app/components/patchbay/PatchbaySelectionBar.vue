<script setup lang="ts">
import type { SignalType, NormalType } from '~/types/patchbay'

const store = usePatchbayStore()

const visible = computed(() => store.selectionCount > 0)
const isSingle = computed(() => store.selectionCount === 1)
const sp = computed(() => store.singleSelectedPoint)

const sigOptions: { value: SignalType; label: string }[] = [
  { value: 'mic', label: 'MIC' },
  { value: 'line', label: 'LINE' },
  { value: 'inst', label: 'INST' },
  { value: 'cv', label: 'CV' },
  { value: 'none', label: '—' },
]

const normOptions: { value: NormalType; label: string }[] = [
  { value: 'full', label: 'FULL' },
  { value: 'half', label: 'HALF' },
  { value: 'free', label: 'FREE' },
]

function setSig(sig: SignalType) {
  if (!sp.value) return
  store.updatePoint(sp.value.bi, sp.value.ri, sp.value.pi, { sig })
}

function setNorm(norm: NormalType) {
  if (!sp.value) return
  store.updatePoint(sp.value.bi, sp.value.ri, sp.value.pi, { norm })
}

function onShorthandInput(e: Event) {
  if (!sp.value) return
  const val = (e.target as HTMLInputElement).value.toUpperCase()
  store.updatePoint(sp.value.bi, sp.value.ri, sp.value.pi, { shorthand: val || 'SPARE' })
}

function onLabelInput(e: Event) {
  if (!sp.value) return
  const val = (e.target as HTMLInputElement).value
  store.updatePoint(sp.value.bi, sp.value.ri, sp.value.pi, { label: val })
}

function openNotesModal() {
  if (!sp.value) return
  store.editTarget = { bi: sp.value.bi, ri: sp.value.ri, pi: sp.value.pi }
  store.editModalOpen = true
}

function sigColor(sig: SignalType) {
  if (sig === 'none') return 'var(--pb-text-dim)'
  return `var(--pb-${sig}-dot)`
}

const posLabel = computed(() => {
  if (!sp.value) return ''
  return `B${sp.value.bi + 1} · ${sp.value.ri === 0 ? 'TOP' : 'BTM'} · #${sp.value.pi + 1}`
})

const traceLabel = computed(() => {
  if (!sp.value || !sp.value.partner) return null
  if (sp.value.point.norm === 'free') return null
  const normText = sp.value.point.norm === 'full' ? 'full normal' : 'half normal'
  const partnerName = sp.value.partner.label || sp.value.partner.shorthand
  return `→ ${partnerName} (${sp.value.partnerRi === 0 ? 'TOP' : 'BTM'} · ${normText})`
})
</script>

<template>
  <Transition name="selbar">
    <div
      v-show="visible"
      class="fixed bottom-3 left-1/2 z-[200] -translate-x-1/2 rounded border shadow-2xl"
      :style="{
        background: '#1a1a1a',
        borderColor: '#333',
      }"
    >
      <!-- Single selection: inline edit + trace -->
      <template v-if="isSingle && sp">
        <div class="flex items-center gap-2 px-3 py-1.5">
          <!-- Position label -->
          <span
            class="whitespace-nowrap text-[8px] tracking-[0.15em]"
            :style="{ color: 'var(--pb-text-dim)' }"
          >
            {{ posLabel }}
          </span>

          <div class="mx-1 h-4 w-px" style="background: #333" />

          <!-- Shorthand input -->
          <input
            :value="sp.point.shorthand"
            type="text"
            maxlength="8"
            placeholder="SHORT"
            class="h-5 w-18 rounded border bg-transparent px-1.5 text-[9px] font-bold uppercase tracking-wider outline-none focus:border-[var(--pb-full)]"
            :style="{ borderColor: '#444', color: 'var(--pb-text)' }"
            @input="onShorthandInput"
            @mousedown.stop
          >

          <!-- Label (full name) input -->
          <input
            :value="sp.point.label"
            type="text"
            placeholder="Full name..."
            class="h-5 w-36 rounded border bg-transparent px-1.5 text-[9px] tracking-wider outline-none placeholder:text-gray-600 focus:border-[var(--pb-full)]"
            :style="{ borderColor: '#333', color: 'var(--pb-text-dim)' }"
            @input="onLabelInput"
            @mousedown.stop
          >

          <div class="mx-0.5 h-4 w-px" style="background: #333" />

          <!-- Signal type buttons -->
          <div class="flex gap-px">
            <button
              v-for="s in sigOptions"
              :key="s.value"
              class="h-5 px-1.5 text-[7px] font-bold uppercase tracking-wider transition-all"
              :class="sp.point.sig === s.value ? 'rounded' : 'opacity-40 hover:opacity-70'"
              :style="{
                color: sp.point.sig === s.value ? sigColor(s.value) : 'var(--pb-text-dim)',
                background: sp.point.sig === s.value ? 'rgba(255,255,255,0.08)' : 'transparent',
              }"
              @click="setSig(s.value)"
              @mousedown.stop
            >
              {{ s.label }}
            </button>
          </div>

          <div class="mx-0.5 h-4 w-px" style="background: #333" />

          <!-- Normal type buttons -->
          <div class="flex gap-px">
            <button
              v-for="n in normOptions"
              :key="n.value"
              class="h-5 px-1.5 text-[7px] font-bold uppercase tracking-wider transition-all"
              :class="sp.point.norm === n.value ? 'rounded' : 'opacity-40 hover:opacity-70'"
              :style="{
                color: sp.point.norm === n.value
                  ? (n.value === 'full' ? 'var(--pb-full)' : n.value === 'half' ? 'var(--pb-half)' : 'var(--pb-text)')
                  : 'var(--pb-text-dim)',
                background: sp.point.norm === n.value ? 'rgba(255,255,255,0.08)' : 'transparent',
              }"
              @click="setNorm(n.value)"
              @mousedown.stop
            >
              {{ n.label }}
            </button>
          </div>

          <div class="mx-0.5 h-4 w-px" style="background: #333" />

          <!-- Notes button -->
          <button
            class="flex h-5 items-center gap-1 rounded px-1.5 text-[7px] uppercase tracking-wider transition-colors hover:bg-white/10"
            :style="{ color: sp.point.notes ? 'var(--pb-full)' : 'var(--pb-text-dim)' }"
            @click="openNotesModal"
            @mousedown.stop
          >
            {{ sp.point.notes ? '✎ NOTES' : '+ NOTES' }}
          </button>

          <div class="mx-0.5 h-4 w-px" style="background: #333" />

          <!-- Move + Clear -->
          <button
            class="h-5 px-1 text-[8px] text-gray-400 transition-colors hover:text-white"
            @click="store.moveSelectionLeft"
          >
            ◀
          </button>
          <button
            class="h-5 px-1 text-[8px] text-gray-400 transition-colors hover:text-white"
            @click="store.moveSelectionRight"
          >
            ▶
          </button>
          <button
            class="h-5 px-1.5 text-[7px] uppercase tracking-wider text-gray-500 transition-colors hover:text-red-400"
            @click="store.clearSelection"
          >
            ✕
          </button>
        </div>

        <!-- Trace line (task 6) -->
        <div
          v-if="traceLabel"
          class="border-t px-3 py-1 text-[8px] tracking-wider"
          :style="{ borderColor: '#333', color: 'var(--pb-half)' }"
        >
          {{ traceLabel }}
        </div>
      </template>

      <!-- Multi selection: move/clear -->
      <template v-else>
        <div class="flex items-center gap-2 px-3 py-1.5">
          <span
            class="text-[9px] tracking-[0.1em]"
            :style="{ color: 'var(--pb-text-dim)' }"
          >
            {{ store.selectionCount }} selected
          </span>
          <UButton
            variant="outline"
            size="xs"
            class="uppercase tracking-wider"
            @click="store.moveSelectionLeft"
          >
            ◀ MOVE
          </UButton>
          <UButton
            variant="outline"
            size="xs"
            class="uppercase tracking-wider"
            @click="store.moveSelectionRight"
          >
            MOVE ▶
          </UButton>
          <UButton
            variant="outline"
            size="xs"
            color="error"
            class="uppercase tracking-wider"
            @click="store.clearSelection"
          >
            CLEAR
          </UButton>
        </div>
      </template>
    </div>
  </Transition>
</template>

<style scoped>
.selbar-enter-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.selbar-leave-active { transition: opacity 0.1s ease; }
.selbar-enter-from { opacity: 0; transform: translate(-50%, 8px); }
.selbar-leave-to { opacity: 0; }
</style>
