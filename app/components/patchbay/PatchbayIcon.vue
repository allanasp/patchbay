<script setup lang="ts">
/* A few line icons, drawn here so the project needs no icon package. 16 px, 1.5 stroke */
defineProps<{
  name: 'chevron-left' | 'chevron-right' | 'x'
}>()
</script>

<template>
  <svg
    class="pb-icon"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-if="name === 'chevron-left'" d="M10 3.5 5.5 8l4.5 4.5" />
    <path v-else-if="name === 'chevron-right'" d="M6 3.5 10.5 8 6 12.5" />
    <path v-else d="M4 4l8 8M12 4l-8 8" />
  </svg>
</template>
