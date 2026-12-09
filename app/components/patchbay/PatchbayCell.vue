<script setup lang="ts">
import type { PatchPoint, SelectionKey } from '~/types/patchbay'
import { SIG_LETTER } from '~/types/patchbay'
import { isSpare, parseKey } from '~/stores/patchbay'

const props = defineProps<{
  point: PatchPoint
  pointKey: SelectionKey
  /* First jack of a new device next to another device: marked with a dark edge, so groups never rest on colour alone */
  groupStart: boolean
}>()

const { t } = useI18n()
const store = usePatchbayStore()
const dragOver = ref(false)

const device = computed(() => props.point.deviceId ? store.deviceById.get(props.point.deviceId) : undefined)
const spare = computed(() => isSpare(props.point))
const tint = computed(() => deviceTint(device.value?.color))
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
  const sig = props.point.sig === 'none' ? '' : t(`devices.cell.sig.${props.point.sig}`)
  const dir = props.point.dir ? t(`devices.cell.${props.point.dir}`) : ''
  const pos = t('devices.pos', { bay: bi + 1, row: t(ri === 0 ? 'devices.cell.top' : 'devices.cell.bottom'), n: pi + 1 })
  const name = device.value ? [`${device.value.name} ${props.point.port ?? ''}`.trim(), dir].filter(Boolean).join(', ') : props.point.label
  return [pos, props.point.shorthand, name, sig].filter(Boolean).join('\n')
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
      'cell--start': groupStart,
    }"
    :style="{ '--dev': device?.color ?? 'var(--pb-faceplate)', '--tint': tint.bg, '--ink': tint.ink }"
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
    <span v-if="point.sig !== 'none' && !spare" class="cell__sig" aria-hidden="true">{{ SIG_LETTER[point.sig] }}</span>
  </button>
</template>

<style scoped>
/* Contrast (WCAG 2.2 AA): dark ink on the tint is 6.8:1 or more for the palette and at least 4.5:1
   for any custom colour (see deviceTint). Marks and the signal letter use the same ink. Dimmed jacks keep 4.7:1 */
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
  background: var(--tint);
  border: 0;
  border-top: 4px solid var(--dev);
  outline: 0 solid transparent;
  color: var(--ink);
  font: inherit;
  cursor: pointer;
  overflow: hidden;
}

.cell:hover {
  outline: 1px solid var(--pb-text-mid);
  outline-offset: 1px;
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
  color: var(--ink);
}

.cell__sig {
  flex: none;
  margin-top: 4px;
  font-size: 9px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0;
}

.cell--start {
  box-shadow: inset 3px 0 0 var(--ink);
}

/* An empty jack: an outline on the chassis, edge at 3:1 so it still reads as a button, with no fill to compete with the jacks in use */
.cell--spare {
  background: var(--pb-chassis);
  border-top-color: transparent;
  box-shadow: inset 0 0 0 1px #6e6b62;
}

.cell--spare:hover {
  background: var(--pb-border);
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

/* Faded by search or the colour key: neutral and darker, but the text stays at 4.7:1 */
.cell--dim {
  background: var(--pb-border);
  border-top-color: var(--pb-border-strong);
  box-shadow: none;
  color: var(--pb-text-dim);
}

.cell--dim .cell__dir {
  color: var(--pb-text-dim);
}

.cell--over {
  outline: 2px solid var(--pb-accent);
}
</style>
