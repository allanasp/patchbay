<script setup lang="ts">
const store = usePatchbayStore()
const { onMouseUp } = usePatchbaySelection()

onMounted(() => {
  if (store.theme && typeof document !== 'undefined') {
    document.body.className = store.theme
  }
})

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('mouseup', handleMouseUp)
    document.removeEventListener('keydown', handleKeyDown)
  }
})

function handleMouseUp() {
  onMouseUp()
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (store.editModalOpen) {
      store.editModalOpen = false
      store.editTarget = null
    }
    else {
      store.clearSelection()
    }
  }
  if (e.key === 'Enter' && store.editModalOpen && (e.target as HTMLElement)?.tagName !== 'TEXTAREA') {
    e.preventDefault()
    document.dispatchEvent(new CustomEvent('patchbay-modal-save'))
  }
}

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('mouseup', handleMouseUp)
    document.addEventListener('keydown', handleKeyDown)
  }
})

function onBaysMousedown(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (!target.closest('.jack-unit') && !target.closest('input') && !target.closest('button')) {
    store.clearSelection()
  }
}
</script>

<template>
  <div v-if="store.loading" class="flex items-center justify-center py-20">
    <span :style="{ color: 'var(--pb-text-dim)' }">Loading...</span>
  </div>
  <template v-else-if="store.layout">
    <PatchbayTopbar />
    <PatchbayLegend />
    <div class="flex flex-col gap-2" @mousedown="onBaysMousedown">
      <PatchbayBay
        v-for="(bay, bi) in store.layout.bays"
        :key="bay.id"
        :bay="bay"
        :bi="bi"
      />
    </div>
    <PatchbaySelectionBar />
    <PatchbayHoverCard />
    <PatchbayEditModal />
  </template>
</template>
