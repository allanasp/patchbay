<script setup lang="ts">
import type { PatchRow } from '~/types/patchbay'
import { MID_DIVIDER } from '~/types/patchbay'

const props = defineProps<{
  row: PatchRow
  bi: number
  ri: number
}>()
</script>

<template>
  <div class="mb-0">
    <div class="mb-1 flex items-center gap-2">
      <span
        class="whitespace-nowrap text-[7px] font-bold tracking-[0.2em]"
        :style="{ color: 'var(--pb-label-dim)' }"
      >
        {{ ri === 0 ? 'TOP' : 'BTM' }}
      </span>
      <PatchbayCapacityBadge :points="row.points" />
    </div>
    <PatchbayGroupBar
      :groups="row.groups ?? []"
      :point-count="row.points.length"
      :bi="bi"
      :ri="ri"
    />
    <div class="flex min-h-16 flex-nowrap gap-0.5 pb-px">
      <template v-for="(point, pi) in row.points" :key="point.id">
        <PatchbayJack
          :point="point"
          :key-str="`${bi}-${ri}-${pi}`"
          :bi="bi"
          :ri="ri"
          :pi="pi"
        />
        <PatchbayMidDivider v-if="pi === MID_DIVIDER - 1" />
      </template>
    </div>
  </div>
</template>
