<script setup lang="ts">
import type { NormalType, PortDir, SignalType } from '~/types/patchbay'
import { SIG_LETTER } from '~/types/patchbay'
import { autoShorthand, isSpare, pointKey } from '~/stores/patchbay'

const store = usePatchbayStore()
const { t, locale } = useI18n()
const sel = computed(() => store.selection)

const SIGNALS: SignalType[] = ['mic', 'line', 'inst', 'cv', 'none']
const NORMALS: NormalType[] = ['full', 'half', 'free']
const DIRS: PortDir[] = ['out', 'in']

const sigOptions = computed(() => SIGNALS.map(value => ({ value, label: t(`details.sig.${value}`) })))
const normOptions = computed(() => NORMALS.map(value => ({ value, label: t(`details.norm.${value}`) })))
const dirOptions = computed(() => DIRS.map(value => ({ value, label: t(`details.dir.${value}`) })))

function posText(bi: number, ri: number, pi: number) {
  return t('details.pos', { bay: bi + 1, row: ri === 0 ? t('details.rowTop') : t('details.rowBottom'), col: pi + 1 })
}

const devices = computed(() =>
  [...(store.layout?.devices ?? [])].sort((a, b) => a.name.localeCompare(b.name, locale.value)),
)

/* New device, typed right here so you do not have to leave the jack */
const creating = ref(false)
const newName = ref('')
const newShort = ref('')

function startCreate() {
  creating.value = true
  newName.value = ''
  newShort.value = ''
}

function suggestShort() {
  if (newShort.value) return
  newShort.value = newName.value.split(/\s+/)[0]?.slice(0, 6).toUpperCase() ?? ''
}

function createDevice() {
  if (!sel.value || !newName.value.trim()) return
  const device = store.addDevice({
    name: newName.value.trim(),
    short: (newShort.value || newName.value).trim().toUpperCase().slice(0, 8),
  })
  if (device) store.updatePoint(sel.value.key, { deviceId: device.id })
  creating.value = false
}

function onDevice(e: Event) {
  if (!sel.value) return
  const value = (e.target as HTMLSelectElement).value
  if (value === '__new') {
    startCreate()
    return
  }
  store.updatePoint(sel.value.key, { deviceId: value || undefined })
}

function update(field: 'port' | 'label' | 'notes' | 'shorthand', e: Event) {
  if (!sel.value) return
  const value = (e.target as HTMLInputElement | HTMLTextAreaElement).value
  store.updatePoint(sel.value.key, { [field]: field === 'shorthand' ? value.toUpperCase() : value })
}

const autoText = computed(() => sel.value ? autoShorthand(sel.value.device, sel.value.point.port) : '')

const partnerText = computed(() => {
  const p = sel.value?.partner
  if (!p || isSpare(p)) return t('details.freeJack')
  return p.shorthand
})

const partnerKey = computed(() => sel.value ? pointKey(sel.value.bi, sel.value.partnerRi, sel.value.pi) : '')

const confirmClear = ref(false)

function clearJack() {
  confirmClear.value = false
  if (sel.value) store.clearPoint(sel.value.key)
}
</script>

<template>
  <aside class="details" :aria-label="t('details.aria')">
    <template v-if="sel">
      <header class="details__head">
        <div>
          <p class="details__pos">{{ posText(sel.bi, sel.ri, sel.pi) }}</p>
          <p v-if="isSpare(sel.point)" class="details__strip">{{ t('details.spare') }}</p>
          <template v-else>
            <span class="pb-tag details__tag">{{ sel.point.shorthand }}</span>
            <p v-if="sel.device" class="details__strip">
              {{ sel.device.name }}<template v-if="sel.point.port"> · {{ sel.point.port }}</template>
            </p>
          </template>
        </div>
        <button type="button" class="details__close" :aria-label="t('details.close')" @click="store.select(null)">
          <PatchbayIcon name="x" />
        </button>
      </header>

      <div class="details__body">
        <div class="details__field">
          <label class="pb-label" for="d-device">{{ t('details.device') }}</label>
          <select
            id="d-device"
            class="pb-field"
            :value="sel.point.deviceId ?? ''"
            @change="onDevice"
          >
            <option value="">{{ t('details.noDevice') }}</option>
            <option v-for="d in devices" :key="d.id" :value="d.id">
              {{ d.name }} ({{ d.short }})
            </option>
            <option value="__new">{{ t('details.newDeviceOption') }}</option>
          </select>
        </div>

        <form v-if="creating" class="details__new" @submit.prevent="createDevice">
          <div class="details__field">
            <label class="pb-label" for="d-new-name">{{ t('details.newName') }}</label>
            <input id="d-new-name" v-model="newName" class="pb-field" :placeholder="t('details.newNamePlaceholder')" @blur="suggestShort">
          </div>
          <div class="details__field">
            <label class="pb-label" for="d-new-short">{{ t('details.newShort') }}</label>
            <input id="d-new-short" v-model="newShort" class="pb-field" maxlength="8" :placeholder="t('details.newShortPlaceholder')">
          </div>
          <div class="details__row">
            <GTButton type="submit" size="sm">{{ t('details.add') }}</GTButton>
            <GTButton variant="outlined" size="sm" @click="creating = false">{{ t('details.cancel') }}</GTButton>
          </div>
        </form>

        <template v-if="sel.device">
          <div class="details__field">
            <span class="pb-label">{{ t('details.colorFor', { name: sel.device.name }) }}</span>
            <PatchbayColorPicker
              :model-value="sel.device.color"
              :label="t('details.colorFor', { name: sel.device.name })"
              @update:model-value="(c: string) => sel && sel.device && store.updateDevice(sel.device.id, { color: c })"
            />
          </div>
          <div class="details__pair">
            <div class="details__field">
              <label class="pb-label" for="d-port">{{ t('details.port') }}</label>
              <input
                id="d-port"
                class="pb-field"
                :value="sel.point.port ?? ''"
                :placeholder="t('details.portPlaceholder')"
                spellcheck="false"
                @input="(e) => update('port', e)"
              >
            </div>
            <div class="details__field">
              <span class="pb-label">{{ t('details.direction') }}</span>
              <div class="pb-seg" role="group" :aria-label="t('details.direction')">
                <button
                  v-for="d in dirOptions"
                  :key="d.value"
                  type="button"
                  :aria-pressed="sel.point.dir === d.value"
                  @click="store.updatePoint(sel.key, { dir: sel.point.dir === d.value ? undefined : d.value })"
                >
                  {{ d.label }}
                </button>
              </div>
            </div>
          </div>
        </template>

        <div class="details__field">
          <label class="pb-label" for="d-short">{{ t('details.stripText') }}</label>
          <input
            id="d-short"
            class="pb-field details__mono"
            :value="isSpare(sel.point) ? '' : sel.point.shorthand"
            placeholder="SPARE"
            maxlength="14"
            spellcheck="false"
            @input="(e) => update('shorthand', e)"
          >
          <p v-if="sel.device && sel.point.shorthand !== autoText" class="details__hint">
            {{ t('details.handWritten') }}
            <button type="button" class="pb-link" @click="store.updatePoint(sel.key, { shorthand: autoText })">
              {{ t('details.useAuto', { text: autoText }) }}
            </button>
          </p>
        </div>

        <div class="details__field">
          <label class="pb-label" for="d-label">{{ t('details.label') }}</label>
          <input
            id="d-label"
            class="pb-field"
            :value="sel.point.label"
            :placeholder="t('details.optional')"
            @input="(e) => update('label', e)"
          >
        </div>

        <div class="details__field">
          <span class="pb-label">{{ t('details.signal') }}</span>
          <div class="pb-seg" role="group" :aria-label="t('details.signal')">
            <button
              v-for="s in sigOptions"
              :key="s.value"
              type="button"
              :aria-pressed="sel.point.sig === s.value"
              @click="store.updatePoint(sel.key, { sig: s.value })"
            >
              <span v-if="s.value !== 'none'" class="details__sig" aria-hidden="true">{{ SIG_LETTER[s.value] }}</span>
              {{ s.label }}
            </button>
          </div>
        </div>

        <div class="details__field">
          <span class="pb-label">{{ t('details.normalIn', { col: sel.pi + 1 }) }}</span>
          <div class="pb-seg" role="group" :aria-label="t('details.normal')">
            <button
              v-for="n in normOptions"
              :key="n.value"
              type="button"
              :aria-pressed="sel.norm === n.value"
              @click="store.setNormal(sel.bi, sel.pi, n.value)"
            >
              {{ n.label }}
            </button>
          </div>
          <p class="details__hint">
            {{ t(`details.normHelp.${sel.norm}`) }}
            <template v-if="sel.norm !== 'free'">
              {{ sel.ri === 0 ? t('details.goesTo') : t('details.comesFrom') }}
              <button type="button" class="pb-link" @click="store.select(partnerKey)">{{ partnerText }}</button>.
            </template>
          </p>
        </div>

        <div class="details__field">
          <label class="pb-label" for="d-notes">{{ t('details.notes') }}</label>
          <textarea
            id="d-notes"
            class="pb-field"
            :value="sel.point.notes"
            rows="3"
            @input="(e) => update('notes', e)"
          />
        </div>

        <div class="details__actions">
          <div class="pb-seg" role="group" :aria-label="t('details.moveJack')">
            <button type="button" :disabled="sel.pi === 0" @click="store.moveSelected(-1)">
              <PatchbayIcon name="chevron-left" /> {{ t('details.move') }}
            </button>
            <button type="button" @click="store.moveSelected(1)">
              {{ t('details.move') }} <PatchbayIcon name="chevron-right" />
            </button>
          </div>
          <button
            v-if="!isSpare(sel.point)"
            type="button"
            class="details__clear"
            @click="confirmClear = true"
          >
            {{ t('details.clearJack') }}
          </button>
        </div>
      </div>

      <GTModal :open="confirmClear" :title="t('details.clearTitle')" @update:open="(v: boolean) => (confirmClear = v)">
        <p>{{ t('details.clearBody', { name: sel.point.shorthand }) }}</p>
        <template #footer>
          <GTButton variant="outlined" size="sm" @click="confirmClear = false">{{ t('details.cancel') }}</GTButton>
          <GTButton variant="negative" size="sm" @click="clearJack">{{ t('details.clear') }}</GTButton>
        </template>
      </GTModal>
    </template>

    <div v-else class="details__empty">
      <p class="details__title">{{ t('details.empty.title') }}</p>
      <p>{{ t('details.empty.body') }}</p>
      <ul class="details__legend" :aria-label="t('details.empty.signalTypes')">
        <li v-for="s in sigOptions.slice(0, 4)" :key="s.value">
          <span class="details__sig">{{ SIG_LETTER[s.value] }}</span> {{ s.label }}
        </li>
      </ul>
      <ul class="details__legend" :aria-label="t('details.normal')">
        <li><span class="details__line" /> {{ t('details.empty.fullNormal') }}</li>
        <li><span class="details__line details__line--half" /> {{ t('details.empty.halfNormal') }}</li>
      </ul>
      <p class="details__stats">
        {{ t('details.empty.stats', { used: store.usedPoints, total: store.totalPoints, count: store.layout?.devices.length ?? 0 }, store.layout?.devices.length ?? 0) }}
      </p>
    </div>
  </aside>
</template>

<style scoped>
.details {
  background: var(--pb-panel);
  border: 1px solid var(--pb-border-strong);
  color: var(--pb-text);
  font-size: 15px;
}

.details__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--pb-border);
}

.details__pos {
  margin: 0 0 4px;
  color: var(--pb-text-dim);
  font-size: 13px;
}

.details__tag {
  font-size: 16px;
  line-height: 24px;
  padding: 0 8px;
}

.details__strip {
  margin: 8px 0 0;
  font-size: 16px;
  line-height: 1.3;
}

.details__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  min-height: 36px;
  background: transparent;
  border: 1px solid var(--pb-border-strong);
  color: var(--pb-text-dim);
  cursor: pointer;
}

.details__close:hover,
.details__close:focus-visible {
  color: var(--pb-text);
}

.details__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
}

.details__pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px;
}

.details__new {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border: 1px dashed var(--pb-border-strong);
}

.details__row {
  display: flex;
  gap: 8px;
}

.details__mono {
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.details__hint {
  margin: 8px 0 0;
  color: var(--pb-text-dim);
  font-size: 13px;
  line-height: 1.45;
}

.details__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 4px;
}

.details__actions button:disabled {
  opacity: 0.4;
  cursor: default;
}

.details__clear {
  background: transparent;
  border: 0;
  color: var(--pb-text-dim);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.details__clear:hover,
.details__clear:focus-visible {
  color: var(--pb-red);
}

.details__empty {
  padding: 16px;
  color: var(--pb-text-mid);
  font-size: 14px;
  line-height: 1.55;
}

.details__empty p {
  margin: 0 0 12px;
}

.details__title {
  color: var(--pb-text);
  font-family: 'Staatliches', sans-serif;
  font-size: 22px;
  letter-spacing: 0.04em;
}

.details__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin: 0 0 12px;
  padding: 0;
  list-style: none;
}

.details__legend li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.details__line {
  width: 0;
  height: 16px;
  border-left: 2px solid var(--pb-full);
}

.details__line--half {
  border-left: 2px dashed var(--pb-half);
}

.details__sig {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 18px;
  padding: 0 4px;
  background: var(--pb-faceplate);
  color: var(--pb-label);
  font-size: 11px;
  font-weight: 600;
}

.details__stats {
  color: var(--pb-text-dim);
}
</style>
