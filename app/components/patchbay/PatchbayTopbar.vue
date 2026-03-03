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

const menuItems = computed(() => [
  [
    { label: 'Export JSON', icon: 'i-heroicons-arrow-down-tray', click: () => store.exportJson() },
    { label: 'Import JSON', icon: 'i-heroicons-arrow-up-tray', click: openImport },
  ],
  [
    { label: 'Reset to default', icon: 'i-heroicons-arrow-path', color: 'error' as const, click: () => store.resetToDefault() },
  ],
])
</script>

<template>
  <div
    class="mb-4 flex items-center gap-3 border-b pb-3"
    :style="{ borderColor: 'var(--pb-border)' }"
  >
    <!-- Layout name -->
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

    <!-- Point count -->
    <span
      class="text-[9px] tracking-[0.12em]"
      :style="{ color: 'var(--pb-text-dim)' }"
    >
      {{ store.totalPoints }} POINTS
    </span>

    <!-- Search (task 4) -->
    <div class="relative ml-2">
      <input
        v-model="store.searchQuery"
        type="text"
        placeholder="Search..."
        class="h-6 w-36 rounded border bg-transparent px-2 text-[9px] uppercase tracking-wider outline-none transition-all placeholder:normal-case placeholder:tracking-normal focus:w-48 focus:border-[var(--pb-full)]"
        :style="{ borderColor: 'var(--pb-border)', color: 'var(--pb-text)' }"
      >
      <button
        v-if="store.searchQuery"
        class="absolute right-1 top-1/2 -translate-y-1/2 text-[9px] opacity-50 hover:opacity-100"
        :style="{ color: 'var(--pb-text)' }"
        @click="store.searchQuery = ''"
      >
        &times;
      </button>
    </div>

    <!-- Spacer -->
    <div class="ml-auto flex items-center gap-1.5">
      <PatchbayThemeSwitcher />
    </div>

    <!-- Add bay -->
    <UButton
      variant="outline"
      size="xs"
      class="uppercase tracking-wider"
      @click="store.addBay"
    >
      + BAY
    </UButton>

    <!-- Overflow menu -->
    <UDropdownMenu :items="menuItems">
      <UButton
        variant="outline"
        size="xs"
        icon="i-heroicons-ellipsis-horizontal"
      />
    </UDropdownMenu>

    <!-- Hidden file input for import -->
    <input
      ref="fileInputRef"
      type="file"
      accept=".json"
      class="hidden"
      @change="handleImport"
    >

    <!-- Save status -->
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
