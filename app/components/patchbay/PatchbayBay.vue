<script setup lang="ts">
import type { PatchBay } from '~/types/patchbay'
import { MID_DIVIDER } from '~/types/patchbay'
import { isSpare, pointKey } from '~/stores/patchbay'

const props = defineProps<{
  bay: PatchBay
  bi: number
  narrow: boolean
}>()

const { t } = useI18n()
const store = usePatchbayStore()
const confirmRemove = ref(false)

const nCols = computed(() => Math.max(...props.bay.rows.map(r => r.points.length)))

/* On a wide screen one strip of 48 columns, on a phone two halves of 24 above each other */
const halves = computed(() => {
  const n = nCols.value
  if (!props.narrow || n <= MID_DIVIDER) return [{ from: 0, to: n }]
  return [{ from: 0, to: MID_DIVIDER }, { from: MID_DIVIDER, to: n }]
})

function columns(from: number, to: number) {
  return Array.from({ length: to - from }, (_, i) => from + i)
}

function gridStyle(from: number, to: number) {
  const n = to - from
  const hasGap = from < MID_DIVIDER && to > MID_DIVIDER
  const cols = hasGap
    ? `repeat(${MID_DIVIDER - from}, minmax(0, 1fr)) 8px repeat(${to - MID_DIVIDER}, minmax(0, 1fr))`
    : `repeat(${n}, minmax(0, 1fr))`
  return { gridTemplateColumns: cols }
}

function gridCol(from: number, pi: number) {
  const offset = from < MID_DIVIDER && pi >= MID_DIVIDER ? 2 : 1
  return { gridColumn: String(pi - from + offset) }
}

/* A jack starts a new group when the jack to its left is in use by another device (or by none) */
function groupStart(ri: number, pi: number): boolean {
  const pts = props.bay.rows[ri]?.points
  const cur = pts?.[pi]
  const prev = pts?.[pi - 1]
  if (!cur || !prev || pi === MID_DIVIDER || isSpare(cur) || isSpare(prev)) return false
  return cur.deviceId !== prev.deviceId
}

function removeBay() {
  confirmRemove.value = false
  store.removeBay(props.bi)
}
</script>

<template>
  <section class="bay" :aria-label="t('devices.bay.label', { n: bi + 1 })">
    <div class="bay__head">
      <span class="bay__num">BAY {{ bi + 1 }}</span>
      <label :for="`bay-name-${bay.id}`" class="sr-only">{{ t('devices.bay.nameLabel', { n: bi + 1 }) }}</label>
      <input
        :id="`bay-name-${bay.id}`"
        :value="bay.name"
        type="text"
        class="bay__name"
        spellcheck="false"
        @input="(e) => store.updateBayName(bi, (e.target as HTMLInputElement).value)"
      >
      <button type="button" class="bay__remove" @click="confirmRemove = true">
        {{ t('devices.bay.remove') }}
      </button>
    </div>

    <!-- On a phone the jacks keep a size a finger can hit, and the bay scrolls sideways -->
    <div class="bay__scroll" :class="{ 'bay__scroll--narrow': narrow }">
      <div v-for="half in halves" :key="half.from" class="bay__face">
        <div class="bay__grid bay__nums" :style="gridStyle(half.from, half.to)" aria-hidden="true">
          <span v-for="pi in columns(half.from, half.to)" :key="pi" :style="gridCol(half.from, pi)">{{ pi + 1 }}</span>
        </div>

        <template v-for="(row, ri) in bay.rows" :key="row.id">
          <div class="bay__grid bay__row" :style="gridStyle(half.from, half.to)" role="group" :aria-label="ri === 0 ? t('devices.bay.top') : t('devices.bay.bottom')">
            <template v-for="pi in columns(half.from, half.to)" :key="pi">
              <PatchbayCell
                v-if="row.points[pi]"
                :point="row.points[pi]"
                :point-key="pointKey(bi, ri, pi)"
                :group-start="groupStart(ri, pi)"
                :style="gridCol(half.from, pi)"
              />
            </template>
          </div>

          <div v-if="ri === 0" class="bay__grid bay__norms" :style="gridStyle(half.from, half.to)" aria-hidden="true">
            <span
              v-for="pi in columns(half.from, half.to)"
              :key="pi"
              class="bay__norm"
              :class="`bay__norm--${row.points[pi]?.norm ?? 'free'}`"
              :style="gridCol(half.from, pi)"
            />
          </div>
        </template>
      </div>
    </div>

    <GTModal
      :open="confirmRemove"
      :title="t('devices.bay.confirmTitle', { n: bi + 1 })"
      @update:open="(v: boolean) => (confirmRemove = v)"
    >
      <p>{{ t('devices.bay.confirmText') }}</p>
      <template #footer>
        <GTButton variant="outlined" size="sm" @click="confirmRemove = false">
          {{ t('devices.bay.cancel') }}
        </GTButton>
        <GTButton variant="negative" size="sm" @click="removeBay">
          {{ t('devices.bay.confirm') }}
        </GTButton>
      </template>
    </GTModal>
  </section>
</template>

<style scoped>
.bay {
  min-width: 0;
}

.bay__head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 8px;
}

.bay__num {
  color: var(--pb-text);
  font-family: 'Staatliches', sans-serif;
  font-size: 20px;
  letter-spacing: 0.06em;
  white-space: nowrap;
}

.bay__name {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: 0;
  border-bottom: 1px solid transparent;
  color: var(--pb-text-dim);
  font: inherit;
  font-size: 14px;
  outline: none;
}

.bay__name:hover,
.bay__name:focus {
  color: var(--pb-text);
  border-bottom-color: var(--pb-border);
}

.bay__remove {
  background: transparent;
  border: 0;
  color: var(--pb-text-dim);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.bay__remove:hover,
.bay__remove:focus-visible {
  color: var(--pb-red);
}

.bay__face {
  padding: 8px;
  background: var(--pb-chassis);
  border: 1px solid var(--pb-border);
}

.bay__face + .bay__face {
  margin-top: 8px;
}

.bay__grid {
  display: grid;
  gap: 2px;
}

.bay__nums {
  margin-bottom: 4px;
  color: var(--pb-text-dim);
  font-size: 9px;
  line-height: 1;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.bay__norms {
  height: 16px;
}

/* 24 jacks of 28 px, 2 px apart, plus the face padding: every jack is wider than the 24 px target in WCAG 2.2 */
.bay__scroll--narrow {
  overflow-x: auto;
  overscroll-behavior-x: contain;
}

.bay__scroll--narrow .bay__face {
  min-width: calc(24 * 28px + 23 * 2px + 16px);
}

.bay__norm {
  justify-self: center;
  width: 0;
  height: 100%;
}

.bay__norm--full {
  border-left: 2px solid var(--pb-full);
}

.bay__norm--half {
  border-left: 2px dashed var(--pb-half);
}
</style>
