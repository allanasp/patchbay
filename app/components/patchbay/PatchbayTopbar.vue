<script setup lang="ts">
const store = usePatchbayStore()

const isEditing = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

function startEdit() {
  isEditing.value = true
}

function commitEdit() {
  isEditing.value = false
  if (store.layout) store.updateLayoutName(store.layout.name)
}

function openImport() {
  fileInputRef.value?.click()
}

async function handleImport(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    await store.importJson(file)
  }
  catch {
    alert('Invalid JSON.')
  }
  input.value = ''
}
</script>

<template>
  <div
    class="mb-4 flex items-center gap-3.5 border-b pb-3"
    :style="{ borderColor: 'var(--pb-border)' }"
  >
    <div
      v-if="!isEditing"
      class="cursor-pointer text-sm font-semibold uppercase tracking-[0.18em] hover:opacity-75"
      :style="{ color: 'var(--pb-full)' }"
      @click="startEdit"
    >
      {{ store.layout?.name ?? 'STUDIO' }}
    </div>
    <input
      v-else
      v-model="store.layout!.name"
      type="text"
      class="bg-transparent text-sm font-semibold uppercase tracking-[0.18em] outline-none"
      :style="{ color: 'var(--pb-full)' }"
      @blur="commitEdit"
      @keydown.enter="commitEdit"
    >
    <span
      class="text-[9px] tracking-[0.12em]"
      :style="{ color: 'var(--pb-text-dim)' }"
    >
      {{ store.totalPoints }} POINTS
    </span>
    <div class="ml-auto flex items-center gap-1">
      <PatchbayThemeSwitcher />
    </div>
    <UButton
      variant="outline"
      size="xs"
      class="uppercase tracking-wider"
      @click="store.addBay"
    >
      + BAY
    </UButton>
    <UButton
      variant="outline"
      size="xs"
      class="uppercase tracking-wider"
      @click="store.exportJson"
    >
      EXPORT JSON
    </UButton>
    <input
      ref="fileInputRef"
      type="file"
      accept=".json"
      class="hidden"
      @change="handleImport"
    >
    <UButton
      variant="outline"
      size="xs"
      class="uppercase tracking-wider"
      @click="openImport"
    >
      IMPORT JSON
    </UButton>
    <UButton
      variant="outline"
      size="xs"
      color="red"
      class="uppercase tracking-wider"
      @click="store.resetToDefault"
    >
      RESET
    </UButton>
    <span
      v-if="store.saving"
      class="text-[9px]"
      :style="{ color: 'var(--pb-text-dim)' }"
    >
      Saving...
    </span>
    <span
      v-else-if="store.dirty"
      class="text-[9px]"
      :style="{ color: 'var(--pb-text-dim)' }"
    >
      Unsaved
    </span>
    <span
      v-else-if="store.layout"
      class="text-[9px]"
      :style="{ color: 'var(--pb-ok)' }"
    >
      Saved
    </span>
  </div>
</template>
