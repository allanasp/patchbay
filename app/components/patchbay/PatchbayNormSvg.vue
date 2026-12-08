<script setup lang="ts">
import { parseKey } from '~/stores/patchbay'
import type { PatchPoint } from '~/types/patchbay'
import { JACK_STRIDE, JACK_WIDTH, MID_DIV_W } from '~/types/patchbay'

const props = defineProps<{
  points: PatchPoint[]
  nCols: number
  bi: number
}>()

const store = usePatchbayStore()

const SVG_H = 24

function colX(i: number) {
  return i * JACK_STRIDE + JACK_WIDTH / 2 + (i >= 24 ? MID_DIV_W : 0)
}

const hoveredCol = computed(() => {
  if (!store.hoveredJack) return -1
  const [bi, , pi] = parseKey(store.hoveredJack)
  return bi === props.bi ? pi : -1
})

const paths = computed(() => {
  return props.points
    .map((pt, i) => {
      if (!pt.norm || pt.norm === 'free') return null
      const x = colX(i)
      return { x, norm: pt.norm, col: i }
    })
    .filter(Boolean) as { x: number; norm: string; col: number }[]
})

const width = computed(() => props.nCols * JACK_STRIDE + (props.nCols > 24 ? MID_DIV_W : 0))
</script>

<template>
  <svg
    :width="width"
    :height="SVG_H"
    aria-hidden="true"
    class="block shrink-0"
  >
    <path
      v-for="(p, i) in paths"
      :key="i"
      :d="`M${p.x},0 C${p.x},${SVG_H / 2} ${p.x},${SVG_H / 2} ${p.x},${SVG_H}`"
      :class="[
        p.col === hoveredCol ? 'norm-path-highlight' : (p.norm === 'full' ? 'norm-full' : 'norm-half'),
      ]"
      fill="none"
    />
  </svg>
</template>
