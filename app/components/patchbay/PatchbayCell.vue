<script setup lang="ts">
import type { PatchPoint, SelectionKey } from '~/types/patchbay'
import { isSpare, parseKey, posLabel } from '~/stores/patchbay'

const props = defineProps<{
  point: PatchPoint
  pointKey: SelectionKey
}>()

const store = usePatchbayStore()
const dragOver = ref(false)

const device = computed(() => props.point.deviceId ? store.deviceById.get(props.point.deviceId) : undefined)
const spare = computed(() => isSpare(props.point))
const selected = computed(() => store.selectedKey === props.pointKey)

/* The jack in the other row of the same column, which the normal connects to */
const isPartner = computed(() => {
  const sel = store.selection
  if (!sel) return false
  const [bi, ri, pi] = parseKey(props.pointKey)
  return sel.bi === bi && sel.pi === pi && sel.ri !== ri
})

const dimmed = computed(() => {
  if (store.searchHits !== null && !store.searchHits.has(props.pointKey)) return true
  return store.focusDevice !== null && props.point.deviceId !== store.focusDevice
})

const title = computed(() => {
  const [bi, ri, pi] = parseKey(props.pointKey)
  const dir = props.point.dir === 'out' ? 'udgang' : props.point.dir === 'in' ? 'indgang' : ''
  const name = device.value ? [`${device.value.name} ${props.point.port ?? ''}`.trim(), dir].filter(Boolean).join(', ') : props.point.label
  return [posLabel(bi, ri, pi), props.point.shorthand, name].filter(Boolean).join('\n')
})

function onClick() {
  store.select(selected.value ? null : props.pointKey)
}

function onDragStart(e: DragEvent) {
  store.dragKey = props.pointKey
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', props.pointKey)
  }
}

function onDrop() {
  dragOver.value = false
  const from = store.dragKey
  store.dragKey = null
  if (!from || from === props.pointKey) return
  store.swapPoints(from, props.pointKey)
  store.select(props.pointKey)
}
</script>

<template>
  <button
    type="button"
    class="cell"
    :class="{
      'cell--spare': spare,
      'cell--selected': selected,
      'cell--partner': isPartner,
      'cell--dim': dimmed,
      'cell--over': dragOver,
    }"
    :style="{ '--dev': device?.color ?? 'var(--pb-faceplate)' }"
    :title="title"
    :aria-label="title.replace(/\n/g, ', ')"
    :aria-pressed="selected"
    :draggable="!spare"
    @click="onClick"
    @dragstart="onDragStart"
    @dragend="store.dragKey = null"
    @dragover.prevent="dragOver = true"
    @dragleave="dragOver = false"
    @drop.prevent="onDrop"
  >
    <span class="cell__text">{{ spare ? '' : point.shorthand }}</span>
    <PatchbayDirMark v-if="point.dir && !spare" :dir="point.dir" class="cell__dir" />
    <span
      v-if="point.sig !== 'none'"
      class="cell__sig"
      :style="{ background: `var(--pb-${point.sig}-dot)` }"
    />
  </button>
</template>

<style scoped>
.cell {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  min-width: 0;
  height: 108px;
  padding: 4px 0;
  /* The device colour tints the whole label, like coloured tape on the strip */
  background: color-mix(in srgb, var(--dev) 55%, var(--pb-faceplate));
  border: 0;
  border-top: 4px solid var(--dev);
  outline: 0 solid transparent;
  color: var(--pb-label);
  font: inherit;
  cursor: pointer;
  overflow: hidden;
}

.cell:hover {
  background: color-mix(in srgb, var(--dev) 40%, #fff);
}

.cell:focus-visible {
  outline: 2px solid var(--pb-accent);
  outline-offset: 1px;
  z-index: 1;
}

.cell__text {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.1;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.cell__dir {
  margin-top: 4px;
  color: var(--pb-label);
}

.cell__sig {
  flex: none;
  width: 6px;
  height: 6px;
  margin-top: 4px;
  border-radius: 50%;
}

.cell--spare {
  background: #2a2a25;
  border-top-color: transparent;
}

.cell--spare:hover {
  background: #34342e;
}

.cell--selected {
  outline: 2px solid var(--pb-accent);
  outline-offset: 1px;
  z-index: 1;
}

.cell--partner {
  outline: 2px dashed var(--pb-text-mid);
  outline-offset: 1px;
}

.cell--dim {
  opacity: 0.2;
}

.cell--over {
  outline: 2px solid var(--pb-accent);
}
</style>
