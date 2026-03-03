<script setup lang="ts">
import type { PatchBay } from '~/types/patchbay'

const props = defineProps<{
  bay: PatchBay
  bi: number
}>()

const nCols = computed(() => Math.max(...props.bay.rows.map(r => r.points.length)))
</script>

<template>
  <div class="flex flex-col overflow-x-auto">
    <template v-for="(row, ri) in bay.rows" :key="row.id">
      <PatchbayRowDivider v-if="ri > 0" />
      <PatchbayNormSvg
        v-if="ri > 0 && bay.rows.length >= 2"
        :points="bay.rows[0].points"
        :n-cols="nCols"
        :bi="bi"
      />
      <PatchbayRow
        :row="row"
        :bi="bi"
        :ri="ri"
      />
    </template>
  </div>
</template>
