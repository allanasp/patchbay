<script setup lang="ts">
import type { SignalType, NormalType } from '~/types/patchbay'

const store = usePatchbayStore()

const visible = computed(() => store.selectionCount > 0)
const isSingle = computed(() => store.selectionCount === 1)
const sp = computed(() => store.singleSelectedPoint)

const sigOptions: { value: SignalType, label: string }[] = [
  { value: 'mic', label: 'Mic' },
  { value: 'line', label: 'Line' },
  { value: 'inst', label: 'Inst' },
  { value: 'cv', label: 'CV' },
  { value: 'none', label: 'Ingen' },
]

const normOptions: { value: NormalType, label: string }[] = [
  { value: 'full', label: 'Full' },
  { value: 'half', label: 'Half' },
  { value: 'free', label: 'Ingen' },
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

function openEditModal() {
  if (!sp.value) return
  store.editTarget = { bi: sp.value.bi, ri: sp.value.ri, pi: sp.value.pi }
  store.editModalOpen = true
}

const posLabel = computed(() => {
  if (!sp.value) return ''
  return `Bay ${sp.value.bi + 1} · ${sp.value.ri === 0 ? 'top' : 'bund'} · ${sp.value.pi + 1}`
})

const traceLabel = computed(() => {
  if (!sp.value || !sp.value.partner) return null
  if (sp.value.point.norm === 'free') return null
  const normText = sp.value.point.norm === 'full' ? 'full normal' : 'half normal'
  const partnerName = sp.value.partner.label || sp.value.partner.shorthand
  return `Normalt til ${partnerName} (${sp.value.partnerRi === 0 ? 'top' : 'bund'}, ${normText})`
})
</script>

<template>
  <Transition name="selbar">
    <div
      v-show="visible"
      class="selbar"
      role="toolbar"
      aria-label="Valgte stik"
      @mousedown.stop
    >
      <template v-if="isSingle && sp">
        <div class="selbar__row">
          <span class="selbar__pos">{{ posLabel }}</span>

          <label class="sr-only" for="selbar-short">Kortnavn</label>
          <input
            id="selbar-short"
            :value="sp.point.shorthand"
            type="text"
            maxlength="8"
            class="selbar__input"
            spellcheck="false"
            @input="onShorthandInput"
          >

          <div class="selbar__seg" role="group" aria-label="Signal">
            <button
              v-for="s in sigOptions"
              :key="s.value"
              type="button"
              class="selbar__btn"
              :aria-pressed="sp.point.sig === s.value"
              @click="setSig(s.value)"
            >
              <span
                v-if="s.value !== 'none'"
                class="selbar__dot"
                :style="{ background: `var(--pb-${s.value}-dot)` }"
              />
              {{ s.label }}
            </button>
          </div>

          <div class="selbar__seg" role="group" aria-label="Normaling">
            <button
              v-for="n in normOptions"
              :key="n.value"
              type="button"
              class="selbar__btn"
              :aria-pressed="sp.point.norm === n.value"
              @click="setNorm(n.value)"
            >
              {{ n.label }}
            </button>
          </div>

          <div class="selbar__seg">
            <button type="button" class="selbar__btn" @click="openEditModal">
              {{ sp.point.notes ? 'Redigér og noter' : 'Redigér' }}
            </button>
            <button type="button" class="selbar__btn" aria-label="Flyt til venstre" @click="store.moveSelectionLeft">
              ◀
            </button>
            <button type="button" class="selbar__btn" aria-label="Flyt til højre" @click="store.moveSelectionRight">
              ▶
            </button>
            <button type="button" class="selbar__btn" aria-label="Fravælg" @click="store.clearSelection">
              ✕
            </button>
          </div>
        </div>

        <div v-if="traceLabel" class="selbar__trace">
          {{ traceLabel }}
        </div>
      </template>

      <template v-else>
        <div class="selbar__row">
          <span class="selbar__pos">{{ store.selectionCount }} stik valgt</span>
          <div class="selbar__seg">
            <button type="button" class="selbar__btn" @click="store.moveSelectionLeft">
              ◀ Flyt
            </button>
            <button type="button" class="selbar__btn" @click="store.moveSelectionRight">
              Flyt ▶
            </button>
            <button type="button" class="selbar__btn" @click="store.clearSelection">
              Fravælg
            </button>
          </div>
        </div>
      </template>
    </div>
  </Transition>
</template>

<style scoped>
.selbar {
  position: fixed;
  bottom: 12px;
  left: 50%;
  z-index: 200;
  transform: translateX(-50%);
  width: max-content;
  max-width: calc(100vw - 24px);
  background: #141412;
  border: 1px solid #3a3a33;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
  color: var(--pb-text);
  font-size: 14px;
}

.selbar__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  padding: 8px 12px;
}

.selbar__pos {
  color: var(--pb-text-dim);
  white-space: nowrap;
}

.selbar__input {
  width: 10ch;
  height: 34px;
  padding: 0 8px;
  background: transparent;
  border: 1px solid #3a3a33;
  color: var(--pb-text);
  font: inherit;
  text-transform: uppercase;
  outline: none;
}

.selbar__input:focus {
  border-color: var(--pb-full);
}

.selbar__seg {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}

.selbar__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 10px;
  background: transparent;
  border: 1px solid transparent;
  color: var(--pb-text-dim);
  font: inherit;
  cursor: pointer;
}

.selbar__btn:hover,
.selbar__btn:focus-visible {
  color: var(--pb-text);
  border-color: #3a3a33;
}

.selbar__btn[aria-pressed='true'] {
  color: var(--pb-text);
  border-color: var(--pb-full);
  background: rgba(107, 153, 255, 0.14);
}

.selbar__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.selbar__trace {
  padding: 6px 12px;
  border-top: 1px solid #3a3a33;
  color: var(--pb-half);
}

.selbar-enter-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.selbar-leave-active { transition: opacity 0.1s ease; }
.selbar-enter-from { opacity: 0; transform: translate(-50%, 8px); }
.selbar-leave-to { opacity: 0; }
</style>
