<script setup lang="ts">
import type { SignalType, NormalType } from '~/types/patchbay'

const store = usePatchbayStore()

const label = ref('')
const shorthand = ref('')
const sig = ref<SignalType>('none')
const norm = ref<NormalType>('free')
const notes = ref('')

watch(
  () => store.editTarget,
  (t) => {
    if (!t || !store.layout) return
    const pt = store.layout.bays[t.bi]?.rows[t.ri]?.points[t.pi]
    if (!pt) return
    label.value = pt.label
    shorthand.value = pt.shorthand
    sig.value = pt.sig
    norm.value = pt.norm
    notes.value = pt.notes ?? ''
  },
  { immediate: true },
)

function close() {
  store.editModalOpen = false
  store.editTarget = null
}

function save() {
  const t = store.editTarget
  if (!t) return
  store.updatePoint(t.bi, t.ri, t.pi, {
    label: label.value,
    shorthand: shorthand.value.toUpperCase().trim() || 'SPARE',
    sig: sig.value,
    norm: norm.value,
    notes: notes.value,
  })
  close()
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && (e.target as HTMLElement)?.tagName !== 'TEXTAREA') {
    e.preventDefault()
    save()
  }
}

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

const modalTitle = computed(() => {
  const t = store.editTarget
  if (!t) return 'Redigér stik'
  return `Bay ${t.bi + 1} · ${t.ri === 0 ? 'top' : 'bund'} · stik ${t.pi + 1}`
})
</script>

<template>
  <GTModal
    :open="store.editModalOpen"
    :title="modalTitle"
    @update:open="(v: boolean) => { if (!v) close() }"
  >
    <div class="edit" @keydown="onKeydown">
      <GTInput
        v-model="shorthand"
        label="Kortnavn"
        help-text="Står på stikket. Højst 8 tegn."
        :maxlength="8"
        placeholder="STGBX 01"
        block
      />
      <GTInput
        v-model="label"
        label="Fulde navn"
        placeholder="Stagebox kanal 1"
        block
      />

      <fieldset class="edit__group">
        <legend>Signal</legend>
        <div class="edit__chips">
          <button
            v-for="s in sigOptions"
            :key="s.value"
            type="button"
            class="edit__chip"
            :aria-pressed="sig === s.value"
            @click="sig = s.value"
          >
            <span
              v-if="s.value !== 'none'"
              class="edit__dot"
              :style="{ background: `var(--pb-${s.value}-dot)` }"
            />
            {{ s.label }}
          </button>
        </div>
      </fieldset>

      <fieldset class="edit__group">
        <legend>Normaling til stikket ovenover/nedenunder</legend>
        <div class="edit__chips">
          <button
            v-for="n in normOptions"
            :key="n.value"
            type="button"
            class="edit__chip"
            :aria-pressed="norm === n.value"
            @click="norm = n.value"
          >
            {{ n.label }}
          </button>
        </div>
      </fieldset>

      <GTTextarea
        v-model="notes"
        label="Noter"
        placeholder="Hvor kommer signalet fra, og hvor skal det hen?"
        :rows="3"
        block
      />
    </div>

    <template #footer>
      <GTButton variant="outlined" size="sm" @click="close">
        Fortryd
      </GTButton>
      <GTButton variant="primary" size="sm" @click="save">
        Gem
      </GTButton>
    </template>
  </GTModal>
</template>

<style scoped>
.edit {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.edit__group {
  margin: 0;
  padding: 0;
  border: 0;
}

.edit__group legend {
  margin-bottom: 6px;
  font-size: 15px;
}

.edit__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.edit__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
  background: transparent;
  border: 1px solid var(--gt-color-border-medium, #3a3a33);
  color: inherit;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.edit__chip[aria-pressed='true'] {
  border-color: var(--pb-full);
  background: rgba(107, 153, 255, 0.14);
}

.edit__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
</style>
