<script setup lang="ts">
import type { NormalType, PatchPoint, StripSettings } from '~/types/patchbay'
import { MID_DIVIDER } from '~/types/patchbay'
import type { PointLoc } from '~/stores/patchbay'
import { isSpare } from '~/stores/patchbay'

const store = usePatchbayStore()
const { t, locale } = useI18n()
const s = computed(() => store.strip)

/* What goes on paper. Kept for the visit only; the strip measurements are saved with the layout */
const show = reactive({
  calibration: false,
  strips: true,
  overview: true,
  devices: true,
  normals: true,
  notes: true,
})
const colors = ref(true)
const bays = ref<number[]>((store.layout?.bays ?? []).map((_, i) => i))

const sheetOptions = computed<{ key: keyof typeof show, label: string }[]>(() =>
  (['strips', 'calibration', 'overview', 'devices', 'normals', 'notes'] as const)
    .map(key => ({ key, label: t(`print.options.${key}`) })),
)

const numberFields = computed<{ key: keyof Omit<StripSettings, 'split'>, label: string, step: number, unit: string }[]>(() => [
  { key: 'pitch', label: t('print.fields.pitch'), step: 0.05, unit: 'mm' },
  { key: 'height', label: t('print.fields.height'), step: 0.5, unit: 'mm' },
  { key: 'offset', label: t('print.fields.offset'), step: 0.5, unit: 'mm' },
  { key: 'midGap', label: t('print.fields.midGap'), step: 0.5, unit: 'mm' },
  { key: 'fontSize', label: t('print.fields.fontSize'), step: 0.5, unit: 'pt' },
])

function setNumber(key: keyof Omit<StripSettings, 'split'>, e: Event) {
  const value = Number((e.target as HTMLInputElement).value)
  if (Number.isFinite(value) && value >= 0) store.updateStrip({ [key]: value })
}

const chosenBays = computed(() =>
  (store.layout?.bays ?? []).map((bay, bi) => ({ bay, bi })).filter(({ bi }) => bays.value.includes(bi)),
)

function halves(points: PatchPoint[]) {
  if (!s.value.split || points.length <= MID_DIVIDER) return [{ start: 0, points }]
  return [
    { start: 0, points: points.slice(0, MID_DIVIDER) },
    { start: MID_DIVIDER, points: points.slice(MID_DIVIDER) },
  ]
}

const stripLength = computed(() => {
  const n = s.value.split ? MID_DIVIDER : 48
  const gap = s.value.split ? 0 : s.value.midGap
  return Math.round((2 * s.value.offset + n * s.value.pitch + gap) * 10) / 10
})

/* Strips wider than an A4 page in landscape (277 mm inside the margins) would be cut off */
const tooLong = computed(() => stripLength.value > 277)

const now = new Date()
const today = computed(() => now.toLocaleDateString(locale.value, { day: 'numeric', month: 'long', year: 'numeric' }))

function shortPos(l: { bi: number, ri: number, pi: number }) {
  return `${l.bi + 1}${l.ri === 0 ? 'T' : 'B'}${l.pi + 1}`
}

function deviceName(pt: PatchPoint) {
  const d = pt.deviceId ? store.deviceById.get(pt.deviceId) : undefined
  return d ? d.name : ''
}

/* Signal abbreviations are the same in every language */
const sigShort: Record<string, string> = { mic: 'Mic', line: 'Line', inst: 'Inst', cv: 'CV', none: '' }
const normName = computed<Record<NormalType, string>>(() => ({
  full: t('print.norm.full'),
  half: t('print.norm.half'),
  free: '',
}))

const deviceRows = computed(() =>
  [...(store.layout?.devices ?? [])]
    .sort((a, b) => a.name.localeCompare(b.name, locale.value))
    .map((d) => {
      const list = (store.devicePoints.get(d.id) ?? []).filter(l => bays.value.includes(l.bi))
      const fmt = (ls: PointLoc[]) => ls
        .sort((a, b) => (a.point.port ?? '').localeCompare(b.point.port ?? '', locale.value, { numeric: true }))
        .map(l => `${l.point.port || l.point.shorthand} (${shortPos(l)})`)
      return {
        d,
        outs: fmt(list.filter(l => l.point.dir === 'out')),
        ins: fmt(list.filter(l => l.point.dir !== 'out')),
      }
    })
    .filter(r => r.outs.length || r.ins.length),
)

const normalRows = computed(() => chosenBays.value.flatMap(({ bay, bi }) =>
  bay.rows[0].points.flatMap((top, pi) => {
    if (top.norm === 'free') return []
    const bottom = bay.rows[1].points[pi]
    return [{ bi, pi, top, bottom, norm: top.norm }]
  }),
))

const noteRows = computed(() =>
  store.allPoints.filter(l => bays.value.includes(l.bi) && l.point.notes.trim()),
)

function label(pt: PatchPoint | undefined) {
  return !pt || isSpare(pt) ? '–' : pt.shorthand
}

function print() {
  window.print()
}
</script>

<template>
  <div class="print">
    <form class="print__settings no-print" @submit.prevent="print">
      <fieldset class="print__group">
        <legend class="print__legend">{{ t('print.settings.include') }}</legend>
        <label v-for="o in sheetOptions" :key="o.key" class="print__check">
          <input v-model="show[o.key]" type="checkbox"> {{ o.label }}
        </label>
      </fieldset>

      <fieldset class="print__group">
        <legend class="print__legend">{{ t('print.settings.bays') }}</legend>
        <label v-for="(bay, bi) in store.layout?.bays ?? []" :key="bay.id" class="print__check">
          <input v-model="bays" type="checkbox" :value="bi"> {{ t('print.bay', { n: bi + 1 }) }}
        </label>
      </fieldset>

      <fieldset class="print__group">
        <legend class="print__legend">{{ t('print.settings.measures') }}</legend>
        <div class="print__nums">
          <label v-for="f in numberFields" :key="f.key" class="print__num">
            <span class="pb-label">{{ f.label }} ({{ f.unit }})</span>
            <input
              class="pb-field"
              type="number"
              min="0"
              :step="f.step"
              :value="s[f.key]"
              @change="(e) => setNumber(f.key, e)"
            >
          </label>
        </div>
        <label class="print__check">
          <input type="checkbox" :checked="s.split" @change="store.updateStrip({ split: !s.split })">
          {{ t('print.settings.split') }}
        </label>
        <label class="print__check">
          <input v-model="colors" type="checkbox"> {{ t('print.settings.colors') }}
        </label>
        <p class="print__info" :class="{ 'print__info--warn': tooLong }">
          {{ t('print.settings.length', { length: stripLength }) }}
          <template v-if="tooLong">{{ t('print.settings.tooLong') }}</template>
        </p>
        <p class="print__info">
          {{ t('print.settings.guess') }}
        </p>
      </fieldset>

      <div class="print__go">
        <GTButton type="submit">
          {{ t('print.settings.button') }}
        </GTButton>
        <p class="print__info">
          {{ t('print.settings.scaleHint') }}
        </p>
      </div>
    </form>

    <div class="print__sheets">
      <section v-if="show.calibration" class="sheet sheet--wide">
        <h2 class="sheet__title">{{ t('print.calibration.title') }}</h2>
        <p class="sheet__text">
          {{ t('print.calibration.text') }}
        </p>
        <div class="ruler">
          <span v-for="mm in 101" :key="mm" class="ruler__tick" :class="{ 'ruler__tick--cm': (mm - 1) % 10 === 0, 'ruler__tick--half': (mm - 1) % 5 === 0 }" :style="{ left: `${mm - 1}mm` }" />
          <span v-for="cm in 11" :key="`n${cm}`" class="ruler__num" :style="{ left: `${(cm - 1) * 10}mm` }">{{ (cm - 1) * 10 }}</span>
        </div>
        <PatchbayStrip
          v-if="store.layout?.bays[0]"
          :points="store.layout.bays[0].rows[0].points.slice(0, s.split ? MID_DIVIDER : 48)"
          :start="0"
          :settings="s"
          numbers
        />
      </section>

      <section v-if="show.strips" class="sheet sheet--wide">
        <h2 class="sheet__title">{{ t('print.strips.title') }}</h2>
        <p class="sheet__text">{{ t('print.strips.text', { name: store.layout?.name ?? '', date: today }) }}</p>
        <div v-for="{ bay, bi } in chosenBays" :key="bay.id" class="sheet__strips">
          <template v-for="(row, ri) in bay.rows" :key="row.id">
            <div v-for="h in halves(row.points)" :key="h.start" class="sheet__strip">
              <p class="sheet__cap">
                {{ t('print.strips.caption', { bay: bi + 1, row: ri === 0 ? t('print.strips.top') : t('print.strips.bottom'), from: h.start + 1, to: h.start + h.points.length }) }}
              </p>
              <PatchbayStrip :points="h.points" :start="h.start" :settings="s" :colors="colors" />
            </div>
          </template>
        </div>
      </section>

      <template v-if="show.overview">
        <section v-for="{ bay, bi } in chosenBays" :key="bay.id" class="sheet">
          <h2 class="sheet__title">{{ t('print.bay', { n: bi + 1 }) }}</h2>
          <p class="sheet__text">{{ bay.name }}</p>
          <table class="sheet__table">
            <thead>
              <tr>
                <th class="sheet__n">#</th>
                <th>{{ t('print.overview.top') }}</th>
                <th>{{ t('print.overview.device') }}</th>
                <th>{{ t('print.overview.sig') }}</th>
                <th>{{ t('print.overview.normal') }}</th>
                <th>{{ t('print.overview.bottom') }}</th>
                <th>{{ t('print.overview.device') }}</th>
                <th>{{ t('print.overview.sig') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(top, pi) in bay.rows[0].points" :key="top.id" :class="{ 'sheet__zebra': Math.floor(pi / 4) % 2 === 1 }">
                <td class="sheet__n">{{ pi + 1 }}</td>
                <td class="sheet__strong">{{ label(top) }}</td>
                <td>{{ deviceName(top) }}</td>
                <td>{{ sigShort[top.sig] }}</td>
                <td>{{ normName[top.norm] }}</td>
                <td class="sheet__strong">{{ label(bay.rows[1].points[pi]) }}</td>
                <td>{{ bay.rows[1].points[pi] ? deviceName(bay.rows[1].points[pi]!) : '' }}</td>
                <td>{{ sigShort[bay.rows[1].points[pi]?.sig ?? 'none'] }}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </template>

      <section v-if="show.devices && deviceRows.length" class="sheet">
        <h2 class="sheet__title">{{ t('print.devices.title') }}</h2>
        <p class="sheet__text">{{ t('print.devices.text') }}</p>
        <table class="sheet__table sheet__table--loose">
          <thead>
            <tr>
              <th>{{ t('print.devices.device') }}</th>
              <th>{{ t('print.devices.outs') }}</th>
              <th>{{ t('print.devices.ins') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in deviceRows" :key="r.d.id">
              <td>
                <span class="sheet__strong">{{ r.d.name }}</span><br>
                <span class="sheet__dim">{{ r.d.short }}<template v-if="r.d.kind"> · {{ r.d.kind }}</template></span>
              </td>
              <td>{{ r.outs.join(', ') }}</td>
              <td>{{ r.ins.join(', ') }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section v-if="show.normals" class="sheet">
        <h2 class="sheet__title">{{ t('print.normals.title') }}</h2>
        <p class="sheet__text">
          {{ t('print.normals.text') }}
        </p>
        <p v-if="!normalRows.length" class="sheet__text">{{ t('print.normals.none') }}</p>
        <table v-else class="sheet__table sheet__table--loose">
          <thead>
            <tr>
              <th>{{ t('print.normals.jack') }}</th>
              <th>{{ t('print.normals.from') }}</th>
              <th />
              <th>{{ t('print.normals.to') }}</th>
              <th>{{ t('print.normals.normal') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in normalRows" :key="`${r.bi}-${r.pi}`">
              <td>{{ r.bi + 1 }}·{{ r.pi + 1 }}</td>
              <td><span class="sheet__strong">{{ label(r.top) }}</span> <span class="sheet__dim">{{ deviceName(r.top) }}</span></td>
              <td>→</td>
              <td><span class="sheet__strong">{{ label(r.bottom) }}</span> <span class="sheet__dim">{{ r.bottom ? deviceName(r.bottom) : '' }}</span></td>
              <td>{{ normName[r.norm] }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section v-if="show.notes && noteRows.length" class="sheet">
        <h2 class="sheet__title">{{ t('print.notes.title') }}</h2>
        <table class="sheet__table sheet__table--loose">
          <thead>
            <tr>
              <th>{{ t('print.notes.jack') }}</th>
              <th>{{ t('print.notes.text') }}</th>
              <th>{{ t('print.notes.note') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="l in noteRows" :key="l.key">
              <td>{{ shortPos(l) }}</td>
              <td class="sheet__strong">{{ label(l.point) }}</td>
              <td>{{ l.point.notes }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>

<style scoped>
.print {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.print__settings {
  position: sticky;
  top: 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.print__group {
  margin: 0;
  padding: 0;
  border: 0;
}

.print__legend {
  margin-bottom: 8px;
  padding: 0;
  font-family: 'Staatliches', sans-serif;
  font-size: 20px;
  letter-spacing: 0.04em;
}

.print__check {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 8px 0;
  color: var(--pb-text-mid);
  font-size: 15px;
  line-height: 1.4;
  cursor: pointer;
}

.print__check input {
  margin-top: 4px;
  accent-color: var(--pb-accent);
}

.print__nums {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 8px;
}

.print__info {
  margin: 8px 0 0;
  color: var(--pb-text-dim);
  font-size: 13px;
  line-height: 1.5;
}

.print__info--warn {
  color: var(--pb-half);
}

.print__sheets {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
  overflow-x: auto;
}

/* On screen the sheets look like paper. In print the page margins take over */
.sheet {
  box-sizing: border-box;
  width: 210mm;
  max-width: none;
  padding: 12mm;
  background: #fff;
  color: #000;
  font-family: Helvetica, Arial, sans-serif;
  font-size: 9pt;
  line-height: 1.35;
}

.sheet--wide {
  width: 297mm;
  page: strips;
}

.sheet__title {
  margin: 0 0 2mm;
  font-family: 'Staatliches', sans-serif;
  font-size: 18pt;
  font-weight: 400;
  letter-spacing: 0.03em;
}

.sheet__text {
  margin: 0 0 5mm;
  color: #333;
}

.sheet__strips {
  break-inside: avoid;
  margin-bottom: 4mm;
}

.sheet__strip {
  break-inside: avoid;
  margin-bottom: 3mm;
}

.sheet__cap {
  margin: 0 0 1mm;
  color: #555;
  font-size: 7pt;
}

.sheet__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 7.5pt;
  line-height: 1.2;
}

.sheet__table th {
  padding: 1mm 1.5mm;
  border-bottom: 0.4mm solid #000;
  font-weight: 600;
  text-align: left;
  font-size: 7pt;
}

.sheet__table td {
  padding: 0.45mm 1.5mm;
  border-bottom: 0.1mm solid #ccc;
  vertical-align: top;
}

.sheet__table--loose td {
  padding: 1.2mm 1.5mm;
}

.sheet__table tr {
  break-inside: avoid;
}

.sheet__zebra td {
  background: #f2f2f2;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.sheet__n {
  width: 7mm;
  color: #555;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.sheet__strong {
  font-weight: 600;
}

.sheet__dim {
  color: #666;
}

.ruler {
  position: relative;
  width: 100mm;
  height: 9mm;
  margin-bottom: 6mm;
  border-bottom: 0.2mm solid #000;
}

.ruler__tick {
  position: absolute;
  bottom: 0;
  width: 0;
  height: 1.5mm;
  border-left: 0.15mm solid #000;
}

.ruler__tick--half {
  height: 2.5mm;
}

.ruler__tick--cm {
  height: 4mm;
}

.ruler__num {
  position: absolute;
  top: 0;
  font-size: 6pt;
  transform: translateX(-50%);
}

@media (max-width: 900px) {
  .print {
    grid-template-columns: minmax(0, 1fr);
  }

  .print__settings {
    position: static;
  }
}

@media print {
  .print {
    display: block;
  }

  .print__sheets {
    display: block;
    overflow: visible;
  }

  .sheet {
    width: auto;
    padding: 0;
    break-after: page;
  }

  .sheet:last-child {
    break-after: auto;
  }
}
</style>
