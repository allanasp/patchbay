<script setup lang="ts">
import type { PatchPoint } from '~/types/patchbay'

const props = defineProps<{
  point: PatchPoint
  keyStr: string
  bi: number
  ri: number
  pi: number
}>()

const store = usePatchbayStore()
const { addSel, toggleSel, clearSel } = usePatchbaySelection()
const { onDragStart, onDragEnd, onDrop } = usePatchbayDragDrop()

const isSelected = computed(() => store.isSelected(props.keyStr))
const isSpare = computed(() => !props.point.label || props.point.label === 'SPARE')
const normClass = computed(() => {
  if (props.point.norm === 'full') return 'n-full'
  if (props.point.norm === 'half') return 'n-half'
  return 'n-free'
})

function onClick(e: MouseEvent) {
  if (e.button !== 0) return
  if ((e.target as HTMLElement).closest('input')) return
  if (e.shiftKey) {
    toggleSel(props.keyStr)
    store.brushing = true
    e.preventDefault()
  }
  else if (isSelected.value) {
    store.brushing = false
  }
  else {
    clearSel()
    addSel(props.keyStr)
    store.brushing = true
    e.preventDefault()
  }
}

function onDblClick() {
  clearSel()
  store.editTarget = { bi: props.bi, ri: props.ri, pi: props.pi }
  store.editModalOpen = true
}

function onMouseOver(e: MouseEvent) {
  if (!store.brushing || e.buttons !== 1) return
  addSel(props.keyStr)
}

function handleDragStart(e: DragEvent) {
  onDragStart(props.keyStr, e)
  setTimeout(() => (e.target as HTMLElement)?.classList.add('opacity-25', 'outline', 'outline-2', 'outline-dashed'), 0)
}

function handleDragEnd(e: DragEvent) {
  onDragEnd()
  ;(e.target as HTMLElement)?.classList.remove('opacity-25', 'outline', 'outline-2', 'outline-dashed')
  document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'))
}

function handleDragOver(e: DragEvent) {
  e.preventDefault()
  document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'))
  ;(e.currentTarget as HTMLElement)?.classList.add('drag-over')
}

function handleDrop(e: DragEvent) {
  e.preventDefault()
  ;(e.currentTarget as HTMLElement)?.classList.remove('drag-over')
  onDrop(props.bi, props.ri, props.pi)
}

const title = computed(() => props.point.notes ? `${props.point.label} — ${props.point.notes}` : props.point.label)
</script>

<template>
  <div
    :data-bi="bi"
    :data-ri="ri"
    :data-pi="pi"
    draggable="true"
    class="flex cursor-grab flex-col items-center gap-0.5 w-12 shrink-0 rounded-sm p-0.5 transition-colors active:cursor-grabbing"
    :class="[
      isSelected ? 'bg-[color:rgba(224,130,10,0.18)]' : 'hover:bg-black/5',
      isSpare ? 'opacity-60' : '',
    ]"
    :title="title"
    @mousedown="onClick"
    @mouseover="onMouseOver"
    @dblclick="onDblClick"
    @dragstart="handleDragStart"
    @dragend="handleDragEnd"
    @dragover="handleDragOver"
    @drop="handleDrop"
  >
    <div
      class="jack-inner relative flex h-9 w-[46px] items-center justify-center rounded-sm border border-[#111] cursor-pointer"
      :class="normClass"
      :style="{
        background: 'var(--pb-jack-bg)',
        boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.18)',
      }"
    >
      <span class="absolute left-1 top-0.5 text-[6px] font-semibold text-gray-500">
        {{ pi + 1 }}
      </span>
      <div
        v-if="point.sig && point.sig !== 'none'"
        class="absolute right-1 top-0.5 h-1.5 w-1.5 rounded-full"
        :style="{ background: `var(--pb-${point.sig}-dot)` }"
      />
      <div
        class="h-3 w-3 rounded-full border-2"
        :style="{
          background: 'var(--pb-jack-hole)',
          borderColor: 'var(--pb-jack-ring)',
          boxShadow: 'inset 0 2px 4px rgba(0,0,0,1)',
        }"
      />
      <div
        v-if="point.norm !== 'free'"
        class="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-sm"
        :style="{ background: point.norm === 'full' ? 'var(--pb-full)' : 'var(--pb-half)' }"
      />
    </div>
    <div
      class="max-w-12 text-center text-[7px] font-medium uppercase leading-tight break-all"
      :style="{ color: 'var(--pb-label)' }"
    >
      {{ point.label }}
    </div>
  </div>
</template>
