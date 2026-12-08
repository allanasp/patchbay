<script setup lang="ts">
interface OverflowMenuItem { label: string, value?: string, danger?: boolean }

const store = usePatchbayStore()

const fileInputRef = ref<HTMLInputElement | null>(null)
const confirmReset = ref(false)
const importError = ref(false)

function onNameInput(e: Event) {
  store.updateLayoutName((e.target as HTMLInputElement).value)
}

async function handleImport(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    await store.importJson(file)
    importError.value = false
  }
  catch {
    importError.value = true
  }
  input.value = ''
}

const menuItems: OverflowMenuItem[] = [
  { label: 'Eksportér som JSON', value: 'export' },
  { label: 'Importér JSON', value: 'import' },
  { label: 'Start forfra med eksemplet', value: 'reset', danger: true },
]

function onMenuSelect(item: OverflowMenuItem) {
  if (item.value === 'export') store.exportJson()
  else if (item.value === 'import') fileInputRef.value?.click()
  else if (item.value === 'reset') confirmReset.value = true
}

async function doReset() {
  confirmReset.value = false
  await store.resetToDefault()
}

const saveStatus = computed(() => {
  if (store.saveError) return 'Kunne ikke gemme i browseren'
  if (store.saving || store.dirty) return 'Gemmer …'
  return 'Gemt i din browser'
})
</script>

<template>
  <div class="topbar">
    <div class="topbar__name">
      <label for="layout-name" class="sr-only">Navn på studiet</label>
      <input
        id="layout-name"
        :value="store.layout?.name ?? ''"
        type="text"
        class="topbar__name-input"
        spellcheck="false"
        @input="onNameInput"
      >
      <span class="topbar__count">{{ store.totalPoints }} stik</span>
    </div>

    <div class="topbar__search">
      <label for="jack-search" class="sr-only">Søg i stik</label>
      <input
        id="jack-search"
        v-model="store.searchQuery"
        type="search"
        placeholder="Søg i stik …"
        class="topbar__search-input"
      >
    </div>

    <div class="topbar__actions">
      <span
        class="topbar__status"
        :class="{ 'topbar__status--error': store.saveError }"
        aria-live="polite"
      >
        {{ saveStatus }}
      </span>
      <GTButton variant="outlined" size="sm" @click="store.addBay">
        + Bay
      </GTButton>
      <GTOverflowMenu :items="menuItems" aria-label="Filer og nulstilling" @select="onMenuSelect" />
    </div>

    <input
      ref="fileInputRef"
      type="file"
      accept=".json,application/json"
      class="hidden"
      @change="handleImport"
    >

    <p v-if="importError" class="topbar__error" role="alert">
      Filen kunne ikke læses som et patchbay-layout.
    </p>

    <GTModal :open="confirmReset" title="Start forfra?" @update:open="(v: boolean) => (confirmReset = v)">
      <p>Dine ændringer bliver erstattet af eksempel-studiet. Eksportér først, hvis du vil gemme dem.</p>
      <template #footer>
        <GTButton variant="outlined" size="sm" @click="confirmReset = false">
          Fortryd
        </GTButton>
        <GTButton variant="negative" size="sm" @click="doReset">
          Start forfra
        </GTButton>
      </template>
    </GTModal>
  </div>
</template>

<style scoped>
.topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
  padding-bottom: 14px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--pb-border);
}

.topbar__name {
  display: flex;
  align-items: baseline;
  gap: 12px;
  min-width: 0;
}

.topbar__name-input {
  min-width: 0;
  width: 12ch;
  background: transparent;
  border: 0;
  border-bottom: 1px solid transparent;
  color: var(--pb-full);
  font-family: 'Staatliches', sans-serif;
  font-size: 28px;
  letter-spacing: 0.06em;
  line-height: 1;
  outline: none;
}

.topbar__name-input:hover,
.topbar__name-input:focus {
  border-bottom-color: var(--pb-full);
}

.topbar__count {
  color: var(--pb-text-dim);
  font-size: 13px;
  white-space: nowrap;
}

.topbar__search {
  flex: 1 1 200px;
  max-width: 320px;
}

.topbar__search-input {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  background: transparent;
  border: 1px solid var(--pb-border);
  color: var(--pb-text);
  font: inherit;
  font-size: 14px;
  outline: none;
}

.topbar__search-input:focus {
  border-color: var(--pb-full);
}

.topbar__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}

.topbar__status {
  color: var(--pb-text-dim);
  font-size: 13px;
  white-space: nowrap;
}

.topbar__status--error,
.topbar__error {
  color: var(--pb-red);
}

.topbar__error {
  flex-basis: 100%;
  margin: 0;
  font-size: 14px;
}

@media (max-width: 640px) {
  .topbar__search {
    flex-basis: 100%;
    max-width: none;
    order: 3;
  }

  .topbar__status {
    display: none;
  }
}
</style>
