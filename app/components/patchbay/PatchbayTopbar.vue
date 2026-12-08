<script setup lang="ts">
interface OverflowMenuItem { label: string, value?: string, danger?: boolean }

const store = usePatchbayStore()
const { t } = useI18n()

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

/* Bug reports and ideas go to GitHub, where the issue forms live */
const issueUrls: Record<string, string> = {
  bug: 'https://github.com/allanasp/patchbay/issues/new?template=fejl.yml',
  feature: 'https://github.com/allanasp/patchbay/issues/new?template=forslag.yml',
}

const menuItems = computed<OverflowMenuItem[]>(() => [
  { label: t('topbar.reportBug'), value: 'bug' },
  { label: t('topbar.suggestFeature'), value: 'feature' },
  { label: t('topbar.reset'), value: 'reset', danger: true },
])

function onMenuSelect(item: OverflowMenuItem) {
  if (item.value === 'reset') {
    confirmReset.value = true
    return
  }
  const url = item.value ? issueUrls[item.value] : undefined
  if (url) window.open(url, '_blank', 'noopener')
}

async function doReset() {
  confirmReset.value = false
  await store.resetToDefault()
}

const saveStatus = computed(() => {
  if (store.saveError) return t('topbar.saveError')
  if (store.saving || store.dirty) return t('topbar.saving')
  return t('topbar.saved')
})
</script>

<template>
  <div class="topbar">
    <div class="topbar__name">
      <label for="layout-name" class="sr-only">{{ t('topbar.nameLabel') }}</label>
      <input
        id="layout-name"
        :value="store.layout?.name ?? ''"
        type="text"
        class="topbar__name-input"
        spellcheck="false"
        @input="onNameInput"
      >
      <span class="topbar__count">{{ t('topbar.count', { used: store.usedPoints, total: store.totalPoints }) }}</span>
    </div>

    <div class="topbar__search">
      <label for="jack-search" class="sr-only">{{ t('topbar.searchLabel') }}</label>
      <input
        id="jack-search"
        v-model="store.searchQuery"
        type="search"
        :placeholder="t('topbar.search')"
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
      <GTButton variant="outlined" size="sm" @click="store.exportJson">
        {{ t('topbar.saveFile') }}
      </GTButton>
      <GTButton variant="outlined" size="sm" @click="fileInputRef?.click()">
        {{ t('topbar.openFile') }}
      </GTButton>
      <GTOverflowMenu :items="menuItems" :aria-label="t('topbar.more')" @select="onMenuSelect" />
    </div>

    <input
      ref="fileInputRef"
      type="file"
      accept=".json,application/json"
      class="hidden"
      @change="handleImport"
    >

    <p v-if="importError" class="topbar__error" role="alert">
      {{ t('topbar.importError') }}
    </p>

    <GTModal :open="confirmReset" :title="t('topbar.resetTitle')" @update:open="(v: boolean) => (confirmReset = v)">
      <p>{{ t('topbar.resetText') }}</p>
      <template #footer>
        <GTButton variant="outlined" size="sm" @click="confirmReset = false">
          {{ t('topbar.cancel') }}
        </GTButton>
        <GTButton variant="negative" size="sm" @click="doReset">
          {{ t('topbar.resetConfirm') }}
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
  padding-bottom: 16px;
  margin-bottom: 16px;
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
  color: var(--pb-text);
  font-family: 'Staatliches', sans-serif;
  font-size: 28px;
  letter-spacing: 0.06em;
  line-height: 1;
  outline: none;
}

.topbar__name-input:hover,
.topbar__name-input:focus {
  border-bottom-color: var(--pb-accent);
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
  height: 36px;
  padding: 0 12px;
  background: transparent;
  border: 1px solid var(--pb-border);
  color: var(--pb-text);
  font: inherit;
  font-size: 14px;
  outline: none;
}

.topbar__search-input:focus {
  border-color: var(--pb-accent);
}

.topbar__actions {
  display: flex;
  align-items: center;
  gap: 12px;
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
