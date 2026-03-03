<script setup lang="ts">
import { MAX_POINTS } from '~/types/patchbay'

const props = defineProps<{
  points: { shorthand?: string }[]
}>()

const badgeState = computed(() => {
  const real = props.points.filter(pt => pt.shorthand && pt.shorthand !== 'SPARE').length
  const total = props.points.length
  if (total > MAX_POINTS) {
    return { cls: 'over', label: `${total}/${MAX_POINTS} ▲ OVER`, color: 'var(--pb-red)' }
  }
  if (real === MAX_POINTS) {
    return { cls: 'ok', label: `${real}/${MAX_POINTS} ✓`, color: 'var(--pb-ok)' }
  }
  return { cls: 'warn', label: `${real}/${MAX_POINTS} · ${total - real} SPARE`, color: 'var(--pb-warn)' }
})
</script>

<template>
  <span
    class="whitespace-nowrap rounded-full border px-1.5 py-px text-[7px] font-semibold tracking-wide"
    :style="{
      color: badgeState.color,
      borderColor: badgeState.color,
      backgroundColor: `color-mix(in srgb, ${badgeState.color} 12%, transparent)`,
    }"
  >
    {{ badgeState.label }}
  </span>
</template>
