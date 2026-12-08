<script setup lang="ts">
import type { Device } from '~/types/patchbay'
import type { PointLoc } from '~/stores/patchbay'
import { posLabel } from '~/stores/patchbay'

const store = usePatchbayStore()
const editing = ref<string | null>(null)
const confirmRemove = ref<Device | null>(null)

/* The search box in the top bar filters this list too */
const devices = computed(() => {
  const q = store.searchQuery.trim().toLowerCase()
  return [...(store.layout?.devices ?? [])]
    .filter(d => !q || [d.name, d.short, d.kind, d.notes].join(' ').toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name, 'da'))
})

function ports(id: string) {
  const all = store.devicePoints.get(id) ?? []
  const byPort = (a: PointLoc, b: PointLoc) => (a.point.port ?? '').localeCompare(b.point.port ?? '', 'da', { numeric: true })
  return {
    ins: all.filter(l => l.point.dir === 'in').sort(byPort),
    outs: all.filter(l => l.point.dir === 'out').sort(byPort),
    other: all.filter(l => !l.point.dir).sort(byPort),
  }
}

function portCols(id: string) {
  const p = ports(id)
  return [
    { title: 'Udgange', list: p.outs },
    { title: 'Indgange', list: p.ins },
    { title: 'Uden retning', list: p.other },
  ].filter(c => c.list.length)
}

const unassigned = computed(() =>
  store.allPoints.filter(l => !l.point.deviceId && l.point.shorthand && l.point.shorthand !== 'SPARE'),
)

function addDevice() {
  const d = store.addDevice()
  if (d) editing.value = d.id
}

function field(d: Device, key: 'name' | 'short' | 'kind' | 'notes' | 'color', e: Event) {
  const value = (e.target as HTMLInputElement).value
  store.updateDevice(d.id, { [key]: key === 'short' ? value.toUpperCase() : value })
}

function doRemove() {
  if (confirmRemove.value) store.removeDevice(confirmRemove.value.id)
  confirmRemove.value = null
}
</script>

<template>
  <div class="devs">
    <div class="devs__bar">
      <p class="devs__intro">
        Alt udstyr i studiet med de ind- og udgange, der sidder i patchbayen. Klik på et stik for at finde det på panelet.
      </p>
      <GTButton size="sm" @click="addDevice">
        + Nyt udstyr
      </GTButton>
    </div>

    <p v-if="!devices.length" class="devs__none">
      {{ store.searchQuery ? 'Intet udstyr passer til søgningen' : 'Intet udstyr endnu' }}
    </p>

    <ul class="devs__list">
      <li v-for="d in devices" :key="d.id" class="dev" :style="{ '--dev': d.color }">
        <header class="dev__head">
          <div class="dev__titles">
            <h3 class="dev__name">{{ d.name }}</h3>
            <p class="dev__meta">
              <span class="pb-tag">{{ d.short }}</span>
              <span v-if="d.kind">{{ d.kind }}</span>
            </p>
          </div>
          <button
            type="button"
            class="dev__edit"
            :aria-expanded="editing === d.id"
            @click="editing = editing === d.id ? null : d.id"
          >
            {{ editing === d.id ? 'Luk' : 'Redigér' }}
          </button>
        </header>

        <div v-if="editing === d.id" class="dev__form">
          <div class="dev__grid">
            <div>
              <label class="pb-label" :for="`dn-${d.id}`">Navn</label>
              <input :id="`dn-${d.id}`" class="pb-field" :value="d.name" @input="(e) => field(d, 'name', e)">
            </div>
            <div>
              <label class="pb-label" :for="`ds-${d.id}`">Kort navn</label>
              <input :id="`ds-${d.id}`" class="pb-field dev__upper" :value="d.short" maxlength="8" @input="(e) => field(d, 'short', e)">
            </div>
            <div>
              <label class="pb-label" :for="`dk-${d.id}`">Type</label>
              <input :id="`dk-${d.id}`" class="pb-field" :value="d.kind" placeholder="Fx preamp" @input="(e) => field(d, 'kind', e)">
            </div>
          </div>
          <div>
            <span class="pb-label">Farve</span>
            <PatchbayColorPicker
              :model-value="d.color"
              :label="`Farve for ${d.name}`"
              @update:model-value="(c: string) => store.updateDevice(d.id, { color: c })"
            />
          </div>
          <div>
            <label class="pb-label" :for="`dt-${d.id}`">Noter</label>
            <textarea :id="`dt-${d.id}`" class="pb-field" rows="2" :value="d.notes" @input="(e) => field(d, 'notes', e)" />
          </div>
          <p class="dev__hint">
            Ind- og udgange lægger du på panelet: vælg et stik og vælg {{ d.name }} som udstyr.
            <button type="button" class="dev__remove" @click="confirmRemove = d">Slet udstyr</button>
          </p>
        </div>
        <p v-else-if="d.notes" class="dev__notes">{{ d.notes }}</p>

        <div class="dev__ports">
          <div v-for="col in portCols(d.id)" :key="col.title">
            <h4 class="dev__ptitle">{{ col.title }}</h4>
            <ul class="dev__plist">
              <li v-for="l in col.list" :key="l.key">
                <button type="button" class="dev__port" @click="store.showPoint(l.key)">
                  <span class="dev__pname"><PatchbayDirMark v-if="l.point.dir" :dir="l.point.dir" /> {{ l.point.port || l.point.shorthand }}</span>
                  <span class="dev__ppos">{{ posLabel(l.bi, l.ri, l.pi) }}</span>
                </button>
              </li>
            </ul>
          </div>
          <p v-if="!store.devicePoints.get(d.id)?.length" class="dev__empty">
            Ikke koblet til nogen stik endnu
          </p>
        </div>
      </li>
    </ul>

    <section v-if="unassigned.length && !store.searchQuery" class="devs__loose">
      <h3 class="devs__ltitle">Stik uden udstyr</h3>
      <ul class="dev__plist dev__plist--wrap">
        <li v-for="l in unassigned" :key="l.key">
          <button type="button" class="dev__port" @click="store.showPoint(l.key)">
            <span class="dev__pname">{{ l.point.shorthand }}</span>
            <span class="dev__ppos">{{ posLabel(l.bi, l.ri, l.pi) }}</span>
          </button>
        </li>
      </ul>
    </section>

    <GTModal :open="!!confirmRemove" :title="`Slet ${confirmRemove?.name ?? ''}?`" @update:open="(v: boolean) => { if (!v) confirmRemove = null }">
      <p>Stikkene beholder deres tekst, men er ikke længere koblet til udstyret.</p>
      <template #footer>
        <GTButton variant="outlined" size="sm" @click="confirmRemove = null">Fortryd</GTButton>
        <GTButton variant="negative" size="sm" @click="doRemove">Slet</GTButton>
      </template>
    </GTModal>
  </div>
</template>

<style scoped>
.devs__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  margin-bottom: 20px;
}

.devs__intro {
  max-width: 640px;
  margin: 0;
  color: var(--pb-text-mid);
  font-size: 15px;
  line-height: 1.5;
}

.devs__none {
  color: var(--pb-text-dim);
}

.devs__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.dev {
  padding: 16px;
  background: var(--pb-panel);
  border: 1px solid var(--pb-border);
  border-top: 4px solid var(--dev);
}

.dev__head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.dev__titles {
  flex: 1;
  min-width: 0;
}

.dev__name {
  margin: 0;
  font-family: 'Alata', sans-serif;
  font-size: 18px;
  font-weight: 400;
  line-height: 1.25;
}

.dev__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 4px 0 0;
  color: var(--pb-text-dim);
  font-size: 13px;
}

.dev__edit {
  min-height: 32px;
  padding: 0 12px;
  background: transparent;
  border: 1px solid var(--pb-border-strong);
  color: var(--pb-text-dim);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.dev__edit:hover,
.dev__edit:focus-visible {
  color: var(--pb-text);
}

.dev__form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.dev__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.dev__upper {
  text-transform: uppercase;
}

.dev__hint,
.dev__notes {
  margin: 0;
  color: var(--pb-text-dim);
  font-size: 13px;
  line-height: 1.5;
}

.dev__notes {
  margin-top: 8px;
}

.dev__remove {
  margin-left: 8px;
  padding: 0;
  background: none;
  border: 0;
  color: var(--pb-red);
  font: inherit;
  cursor: pointer;
}

.dev__ports {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-top: 16px;
}

.dev__ptitle {
  margin: 0 0 8px;
  font-family: 'Alata', sans-serif;
  color: var(--pb-text-dim);
  font-size: 13px;
  font-weight: 400;
}

.dev__plist {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.dev__plist--wrap {
  flex-flow: row wrap;
  gap: 8px;
}

.dev__port {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 4px 8px;
  background: transparent;
  border: 1px solid transparent;
  border-left: 2px solid var(--dev, var(--pb-border-strong));
  color: var(--pb-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.dev__port:hover,
.dev__port:focus-visible {
  background: var(--pb-chassis);
}

.dev__pname {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.dev__ppos {
  color: var(--pb-text-dim);
  font-size: 12px;
  white-space: nowrap;
}

.dev__empty {
  margin: 0;
  color: var(--pb-text-dim);
  font-size: 13px;
}

.devs__loose {
  margin-top: 28px;
}

.devs__ltitle {
  margin: 0 0 12px;
  font-family: 'Staatliches', sans-serif;
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 0.04em;
}

@media (max-width: 480px) {
  .devs__list {
    grid-template-columns: 1fr;
  }
}
</style>
