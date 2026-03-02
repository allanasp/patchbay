<script setup lang="ts">
const store = usePatchbayStore()

const visible = computed(() => store.selectionCount > 0)
</script>

<template>
  <div
    v-show="visible"
    class="fixed bottom-[18px] left-1/2 z-[200] flex -translate-x-1/2 items-center gap-2 border px-3 py-1.5 shadow-xl"
    :style="{
      background: '#222',
      borderColor: '#444',
      color: 'var(--pb-text-dim)',
      fontSize: '9px',
      letterSpacing: '0.1em',
    }"
  >
    <span>{{ store.selectionCount }} selected</span>
    <UButton
      variant="outline"
      size="xs"
      class="uppercase tracking-wider"
      @click="store.moveSelectionLeft"
    >
      ◀ MOVE
    </UButton>
    <UButton
      variant="outline"
      size="xs"
      class="uppercase tracking-wider"
      @click="store.moveSelectionRight"
    >
      MOVE ▶
    </UButton>
    <UButton
      variant="outline"
      size="xs"
      color="red"
      class="uppercase tracking-wider"
      @click="store.clearSelection"
    >
      CLEAR
    </UButton>
  </div>
</template>
