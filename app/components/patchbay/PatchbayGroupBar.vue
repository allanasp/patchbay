<script setup lang="ts">
import type { PatchGroup } from '~/types/patchbay'
import { JACK_STRIDE, JACK_WIDTH, MID_DIVIDER, MID_DIV_W, GROUP_PALETTE } from '~/types/patchbay'

const props = defineProps<{
  groups: PatchGroup[]
  pointCount: number
  bi: number
  ri: number
}>()

const store = usePatchbayStore()

const editingGroup = ref<string | null>(null)
const editLabel = ref('')
const editFrom = ref(0)
const editTo = ref(0)
const editColor = ref('')

function pinLeft(i: number) {
  return i * JACK_STRIDE + (i >= MID_DIVIDER ? MID_DIV_W : 0)
}

function groupStyle(g: PatchGroup) {
  const left = pinLeft(g.from)
  const right = pinLeft(g.to) + JACK_WIDTH
  return {
    left: left + 'px',
    width: (right - left) + 'px',
    background: g.color + '20',
    borderBottom: `2px solid ${g.color}`,
    borderLeft: `1px solid ${g.color}40`,
    borderRight: `1px solid ${g.color}40`,
  }
}

function totalWidth() {
  return props.pointCount * JACK_STRIDE + (props.pointCount > MID_DIVIDER ? MID_DIV_W : 0)
}

function startEdit(g: PatchGroup) {
  editingGroup.value = g.id
  editLabel.value = g.label
  editFrom.value = g.from
  editTo.value = g.to
  editColor.value = g.color
}

function saveEdit() {
  if (!editingGroup.value) return
  store.updateGroup(props.bi, props.ri, editingGroup.value, {
    label: editLabel.value,
    from: editFrom.value,
    to: editTo.value,
    color: editColor.value,
  })
  editingGroup.value = null
}

function cancelEdit() {
  editingGroup.value = null
}

function deleteGroup(id: string) {
  store.removeGroup(props.bi, props.ri, id)
  editingGroup.value = null
}

function addGroupAtGap(e: MouseEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const x = e.clientX - rect.left
  // Find which pin was clicked
  let pin = 0
  for (let i = 0; i < props.pointCount; i++) {
    if (pinLeft(i) + JACK_WIDTH / 2 > x) break
    pin = i
  }
  // Check if already in a group
  const inGroup = props.groups.some(g => pin >= g.from && pin <= g.to)
  if (inGroup) return

  // Find the gap boundaries
  let gapFrom = 0
  let gapTo = props.pointCount - 1
  for (const g of props.groups) {
    if (g.to < pin && g.to + 1 > gapFrom) gapFrom = g.to + 1
    if (g.from > pin && g.from - 1 < gapTo) gapTo = g.from - 1
  }

  const usedColors = new Set(props.groups.map(g => g.color))
  const nextColor = GROUP_PALETTE.find(c => !usedColors.has(c)) ?? GROUP_PALETTE[props.groups.length % GROUP_PALETTE.length] ?? '#6b99ff'

  store.addGroup(props.bi, props.ri, {
    from: gapFrom,
    to: gapTo,
    label: 'NY GRUPPE',
    color: nextColor,
  })
}

function onLabelKey(e: KeyboardEvent) {
  if (e.key === 'Enter') saveEdit()
  if (e.key === 'Escape') cancelEdit()
}
</script>

<template>
  <div
    class="relative mb-0.5 shrink-0 cursor-pointer"
    :style="{ width: totalWidth() + 'px', height: '18px' }"
    @dblclick="addGroupAtGap"
  >
    <!-- Group bars -->
    <div
      v-for="g in groups"
      :key="g.id"
      class="group absolute top-0 flex h-full items-center justify-center overflow-hidden rounded-t-sm transition-all hover:brightness-125"
      :style="groupStyle(g)"
      @click.stop="startEdit(g)"
    >
      <span
        class="truncate px-1 text-[7px] font-semibold uppercase tracking-[0.15em]"
        :style="{ color: g.color }"
      >
        {{ g.label }}
      </span>
    </div>

    <!-- Inline edit popover -->
    <Teleport to="body">
      <div
        v-if="editingGroup"
        class="fixed inset-0 z-[250]"
        @click="cancelEdit"
      />
      <div
        v-if="editingGroup"
        class="fixed z-[260] rounded border p-2 shadow-xl"
        :style="{
          background: '#1a1a1a',
          borderColor: '#444',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }"
      >
        <div class="flex flex-col gap-2">
          <!-- Label -->
          <input
            v-model="editLabel"
            type="text"
            maxlength="48"
            class="h-8 w-64 rounded border bg-transparent px-2 text-[13px] font-semibold uppercase tracking-wider outline-none focus:border-[var(--pb-full)]"
            :style="{ borderColor: '#444', color: 'var(--pb-text)' }"
            @keydown="onLabelKey"
          >

          <!-- Range -->
          <div class="flex items-center gap-2">
            <span class="text-[12px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">Stik</span>
            <input
              v-model.number="editFrom"
              type="number"
              :min="0"
              :max="pointCount - 1"
              class="h-7 w-14 rounded border bg-transparent px-1 text-center text-[12px] outline-none focus:border-[var(--pb-full)]"
              :style="{ borderColor: '#444', color: 'var(--pb-text)' }"
            >
            <span class="text-[8px]" :style="{ color: 'var(--pb-text-dim)' }">–</span>
            <input
              v-model.number="editTo"
              type="number"
              :min="0"
              :max="pointCount - 1"
              class="h-7 w-14 rounded border bg-transparent px-1 text-center text-[12px] outline-none focus:border-[var(--pb-full)]"
              :style="{ borderColor: '#444', color: 'var(--pb-text)' }"
            >
            <span class="text-[8px]" :style="{ color: 'var(--pb-text-dim)' }">({{ editTo - editFrom + 1 }} stik)</span>
          </div>

          <!-- Colors -->
          <div class="flex items-center gap-1.5">
            <span class="text-[12px] uppercase tracking-wider" :style="{ color: 'var(--pb-text-dim)' }">Farve</span>
            <button
              v-for="c in GROUP_PALETTE"
              :key="c"
              class="h-6 w-6 rounded-full border-2 transition-transform hover:scale-110"
              :style="{
                background: c,
                borderColor: editColor === c ? 'white' : 'transparent',
              }"
              @click="editColor = c"
            />
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-1.5">
            <button
              class="rounded px-2 py-0.5 text-[12px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white/10"
              :style="{ background: editColor || 'var(--pb-full)' }"
              @click="saveEdit"
            >
              Gem
            </button>
            <button
              class="rounded px-2 py-0.5 text-[8px] uppercase tracking-wider transition-colors hover:bg-white/10"
              :style="{ color: 'var(--pb-text-dim)' }"
              @click="cancelEdit"
            >
              Fortryd
            </button>
            <div class="ml-auto">
              <button
                class="rounded px-2 py-0.5 text-[12px] uppercase tracking-wider text-red-400 transition-colors hover:bg-red-400/10"
                @click="deleteGroup(editingGroup!)"
              >
                Slet gruppe
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
