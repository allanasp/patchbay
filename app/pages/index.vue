<script setup lang="ts">
definePageMeta({
  layout: 'default',
  middleware: 'auth',
})

const store = usePatchbayStore()

onMounted(() => {
  store.loadLayout()
})
</script>

<template>
  <div>
    <PatchbayView />
  </div>
</template>
