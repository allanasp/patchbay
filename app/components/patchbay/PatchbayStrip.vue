<script setup lang="ts">
import type { PatchPoint, StripSettings } from '~/types/patchbay'
import { MID_DIVIDER } from '~/types/patchbay'
import { isSpare } from '~/stores/patchbay'

/* One label strip at true size in millimetres. Cut along the outer line */
const props = defineProps<{
  points: PatchPoint[]
  start: number            // Index of the first jack, for the mid gap
  settings: StripSettings
  colors?: boolean
  numbers?: boolean        // Print jack numbers instead of names (test strip)
}>()

const store = usePatchbayStore()

const cells = computed(() => props.points.map((pt, i) => {
  const index = props.start + i
  const device = pt.deviceId ? store.deviceById.get(pt.deviceId) : undefined
  let lines: string[] = []
  if (props.numbers) lines = [String(index + 1)]
  else if (!isSpare(pt)) {
    /* Two lines at the first space: "JOE 1 IN" becomes JOE over 1 IN */
    const text = pt.shorthand.trim()
    const cut = text.indexOf(' ')
    lines = cut > 0 ? [text.slice(0, cut), text.slice(cut + 1)] : [text]
  }
  /* Shrink a cell whose longest line would not fit. A character is roughly 0.55 em wide */
  const longest = Math.max(1, ...lines.map(l => l.length))
  const fits = props.settings.pitch * 0.92 / (props.settings.fontSize * 0.3528 * 0.55)
  const scale = Math.min(1, fits / longest)
  return { key: pt.id, lines, scale, color: device?.color, gapBefore: index === MID_DIVIDER && i > 0 }
}))

const length = computed(() => {
  const s = props.settings
  const gap = cells.value.some(c => c.gapBefore) ? s.midGap : 0
  return 2 * s.offset + props.points.length * s.pitch + gap
})
</script>

<template>
  <div
    class="strip"
    :style="{
      width: `${length}mm`,
      height: `${settings.height}mm`,
      paddingLeft: `${settings.offset}mm`,
      paddingRight: `${settings.offset}mm`,
      fontSize: `${settings.fontSize}pt`,
    }"
  >
    <template v-for="c in cells" :key="c.key">
      <span v-if="c.gapBefore && settings.midGap > 0" class="strip__gap" :style="{ width: `${settings.midGap}mm` }" />
      <span
        class="strip__cell"
        :style="{
          width: `${settings.pitch}mm`,
          fontSize: c.scale < 1 ? `${(settings.fontSize * c.scale).toFixed(2)}pt` : undefined,
          borderTopColor: colors && c.color ? c.color : 'transparent',
          background: colors && c.color ? `color-mix(in srgb, ${c.color} 40%, #fff)` : undefined,
        }"
      >
        <span v-for="(line, li) in c.lines" :key="li" class="strip__line">{{ line }}</span>
      </span>
    </template>
  </div>
</template>

<style scoped>
.strip {
  display: flex;
  box-sizing: border-box;
  border: 0.2mm solid #000;
  background: #fff;
  color: #000;
  font-family: Helvetica, Arial, sans-serif;
  line-height: 1.05;
  overflow: hidden;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.strip__cell {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: 100%;
  border-top: 1mm solid transparent;
  border-right: 0.1mm solid #999;
  overflow: hidden;
  text-align: center;
}

.strip__cell:last-child {
  border-right: 0;
}

.strip__line {
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  letter-spacing: -0.01em;
}

.strip__gap {
  flex: none;
  border-right: 0.1mm solid #999;
}
</style>
