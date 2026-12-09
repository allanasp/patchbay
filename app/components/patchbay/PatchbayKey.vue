<script setup lang="ts">
/* The colour key above the panel: one chip per device in the order they sit on the bays.
   Clicking one lights its jacks and fades the rest */
const store = usePatchbayStore()
const { t } = useI18n()

const devices = computed(() => {
  const seen = new Set<string>()
  const list: { id: string, short: string, name: string, color: string, tint: string, ins: number, outs: number }[] = []
  store.allPoints.forEach(({ point }) => {
    const id = point.deviceId
    if (!id || seen.has(id)) return
    const d = store.deviceById.get(id)
    if (!d) return
    seen.add(id)
    const pts = store.devicePoints.get(id) ?? []
    list.push({
      id,
      short: d.short,
      name: d.name,
      color: d.color,
      tint: deviceTint(d.color).bg,
      ins: pts.filter(l => l.point.dir === 'in').length,
      outs: pts.filter(l => l.point.dir === 'out').length,
    })
  })
  return list
})

function toggle(id: string) {
  store.focusDevice = store.focusDevice === id ? null : id
}
</script>

<template>
  <div class="key">
    <ul class="key__list" :aria-label="t('details.key.aria')">
      <li v-for="d in devices" :key="d.id">
        <button
          type="button"
          class="key__chip"
          :class="{ 'key__chip--off': store.focusDevice && store.focusDevice !== d.id }"
          :style="{ '--dev': d.color, '--tint': d.tint }"
          :aria-pressed="store.focusDevice === d.id"
          :title="t('details.key.chipTitle', { name: d.name, outs: d.outs, ins: d.ins })"
          @click="toggle(d.id)"
        >
          {{ d.short }}
        </button>
      </li>
    </ul>
    <p class="key__dirs">
      <span><PatchbayDirMark dir="out" /> {{ t('details.dir.out') }}</span>
      <span><PatchbayDirMark dir="in" /> {{ t('details.dir.in') }}</span>
      <button v-if="store.focusDevice" type="button" class="pb-link" @click="store.focusDevice = null">
        {{ t('details.key.showAll') }}
      </button>
    </p>
  </div>
</template>

<style scoped>
.key {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
}

.key__list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.key__list li {
  display: flex;
}

.key__chip {
  min-height: 28px;
  padding: 0 8px;
  /* Same tint and dark ink as the jacks: 6.8:1 or more */
  background: var(--tint);
  border: 0;
  border-top: 4px solid var(--dev);
  color: var(--pb-label);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
}

.key__chip:hover {
  outline: 1px solid var(--pb-text-mid);
  outline-offset: 1px;
}

.key__chip:focus-visible,
.key__chip[aria-pressed='true'] {
  outline: 2px solid var(--pb-accent);
  outline-offset: 1px;
}

/* Faded like the jacks: neutral, text still 4.7:1 */
.key__chip--off {
  background: var(--pb-border);
  border-top-color: var(--pb-border-strong);
  color: var(--pb-text-dim);
}

.key__dirs {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 0;
  color: var(--pb-text-dim);
  font-size: 13px;
}

.key__dirs span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
