<script setup lang="ts">
import type { PortDir } from '~/types/patchbay'

/* Out points up, away from the device into the bay; in points down into the device */
defineProps<{
  dir: PortDir
}>()
</script>

<template>
  <svg class="dir" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path v-if="dir === 'out'" d="M5 1 9.5 8.5h-9z" fill="currentColor" />
    <path v-else d="M5 9 .5 1.5h9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
  </svg>
</template>

<style scoped>
.dir {
  flex: none;
}
</style>
