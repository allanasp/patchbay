<script setup lang="ts">
const props = defineProps<{
  sec1: string
  sec2: string
  bi: number
  ri: number
}>()

const store = usePatchbayStore()

function onSec1(e: Event) {
  const v = (e.target as HTMLInputElement).value
  store.updateRowSection(props.bi, props.ri, { sec1: v })
}

function onSec2(e: Event) {
  const v = (e.target as HTMLInputElement).value
  store.updateRowSection(props.bi, props.ri, { sec2: v })
}
</script>

<template>
  <div class="mb-0.5 flex shrink-0 gap-0">
    <input
      :value="sec1"
      :data-bi="bi"
      :data-ri="ri"
      type="text"
      maxlength="48"
      placeholder="SECTION 1"
      class="shrink-0 border-b border-black/10 bg-black/5 px-1.5 py-0.5 text-center text-[8px] font-semibold uppercase tracking-[0.2em] outline-none focus:bg-black/10 focus:border-[var(--pb-label-dim)]"
      :style="{ color: 'var(--pb-label)' }"
      @mousedown.stop
      @input="onSec1"
    >
    <div class="w-2.5 shrink-0" />
    <input
      :value="sec2"
      type="text"
      maxlength="48"
      placeholder="SECTION 2"
      class="shrink-0 border-b border-black/10 bg-black/5 px-1.5 py-0.5 text-center text-[8px] font-semibold uppercase tracking-[0.2em] outline-none focus:bg-black/10 focus:border-[var(--pb-label-dim)]"
      :style="{ color: 'var(--pb-label)' }"
      @mousedown.stop
      @input="onSec2"
    >
  </div>
</template>
