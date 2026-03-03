<script setup lang="ts">
import type { SignalType, NormalType } from '~/types/patchbay'

const store = usePatchbayStore()

const target = computed(() => {
  const t = store.editTarget
  if (!t || !store.layout) return null
  return { ...t, point: store.layout.bays[t.bi].rows[t.ri].points[t.pi] }
})

const label = ref('')
const shorthand = ref('')
const sig = ref<SignalType>('none')
const norm = ref<NormalType>('free')
const notes = ref('')

watch(
  () => store.editTarget,
  (t) => {
    if (!t || !store.layout) return
    const pt = store.layout.bays[t.bi].rows[t.ri].points[t.pi]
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
    shorthand: shorthand.value.toUpperCase() || 'SPARE',
    sig: sig.value,
    norm: norm.value,
    notes: notes.value,
  })
  close()
}

onMounted(() => {
  document.addEventListener('patchbay-modal-save', save)
})
onUnmounted(() => {
  document.removeEventListener('patchbay-modal-save', save)
})

const sigOptions: SignalType[] = ['mic', 'line', 'inst', 'cv', 'none']
const normOptions: NormalType[] = ['full', 'half', 'free']

const modalTitle = computed(() => {
  if (!target.value) return 'EDIT POINT'
  const { bi, ri, pi, point } = target.value
  return `B${bi + 1} · ${ri === 0 ? 'TOP' : 'BTM'} · COL ${pi + 1} — ${point.shorthand}`
})
</script>

<template>
  <UModal :open="store.editModalOpen" @update:open="(v: boolean) => { if (!v) close() }">
    <template #content>
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <span class="text-[8px] uppercase tracking-[0.18em]" :style="{ color: 'var(--pb-text-dim)' }">
              {{ modalTitle }}
            </span>
            <UButton variant="ghost" size="xs" icon="i-heroicons-x-mark" @click="close" />
          </div>
        </template>

        <div class="flex flex-col gap-3">
          <UFormField label="Label (full name)">
            <UInput
              v-model="label"
              placeholder="e.g. Stagebox Channel 01"
            />
          </UFormField>
          <UFormField label="Shorthand (max 8 chars)">
            <UInput
              v-model="shorthand"
              maxlength="8"
              class="uppercase"
              placeholder="e.g. STGBX 01"
            />
          </UFormField>
          <UFormField label="Signal Type">
            <div class="flex flex-wrap gap-1">
              <UButton
                v-for="s in sigOptions"
                :key="s"
                :variant="sig === s ? 'solid' : 'outline'"
                size="xs"
                class="uppercase"
                :class="sig === s ? `on-${s}` : ''"
                @click="sig = s"
              >
                {{ s === 'none' ? '—' : s.toUpperCase() }}
              </UButton>
            </div>
          </UFormField>
          <UFormField label="Normal">
            <div class="flex flex-wrap gap-1">
              <UButton
                v-for="n in normOptions"
                :key="n"
                :variant="norm === n ? 'solid' : 'outline'"
                size="xs"
                class="uppercase"
                @click="norm = n"
              >
                {{ n.toUpperCase() }}
              </UButton>
            </div>
          </UFormField>
          <UFormField label="Notes">
            <UTextarea
              v-model="notes"
              placeholder="signal path notes..."
              :rows="3"
            />
          </UFormField>
        </div>

        <template #footer>
          <div class="flex justify-end gap-1">
            <UButton variant="outline" size="sm" @click="close">
              CANCEL
            </UButton>
            <UButton size="sm" @click="save">
              SAVE
            </UButton>
          </div>
        </template>
      </UCard>
    </template>
  </UModal>
</template>
