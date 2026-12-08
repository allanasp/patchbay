import type { PatchPoint, PatchGroup, PatchbayLayout, PatchBay, PatchRow, SelectionKey, DragSource } from '~/types/patchbay'
import { MID_DIVIDER, GROUP_PALETTE } from '~/types/patchbay'

let _uid = 0
function uid() {
  return 'u' + (++_uid) + '_' + Math.random().toString(36).slice(2, 5)
}

function sparePoint(): PatchPoint {
  return { id: uid(), label: '', shorthand: 'SPARE', sig: 'none', norm: 'free', notes: '' }
}

/* Selection keys are "bay-row-point" indexes */
export function parseKey(key: SelectionKey): [number, number, number] {
  const [bi = 0, ri = 0, pi = 0] = key.split('-').map(Number)
  return [bi, ri, pi]
}

function sparePoints(n: number): PatchPoint[] {
  return Array.from({ length: n }, () => sparePoint())
}

export const usePatchbayStore = defineStore('patchbay', () => {
  const layout = ref<PatchbayLayout | null>(null)
  const loading = ref(false)
  const saving = ref(false)
  const dirty = ref(false)
  const selected = ref<Set<SelectionKey>>(new Set())
  const brushing = ref(false)
  const dragSource = ref<DragSource | null>(null)
  const editTarget = ref<{ bi: number; ri: number; pi: number } | null>(null)
  const editModalOpen = ref(false)

  // Hover state (task 1: highlight mapping)
  const hoveredJack = ref<string | null>(null)

  function setHoveredJack(key: string | null) {
    hoveredJack.value = key
  }

  const hoveredPartnerKey = computed(() => {
    if (!hoveredJack.value || !layout.value) return null
    const [bi, ri, pi] = parseKey(hoveredJack.value)
    const partnerRi = ri === 0 ? 1 : 0
    if (!layout.value.bays[bi]?.rows[partnerRi]?.points[pi]) return null
    return `${bi}-${partnerRi}-${pi}`
  })

  // Search/filter (task 4)
  const searchQuery = ref('')

  let saveDebounce: ReturnType<typeof setTimeout> | null = null
  const SAVE_DELAY = 500
  const STORAGE_KEY = 'patchbay-layout'
  const saveError = ref(false)
  const LAYOUT_VERSION = 20

  const totalPoints = computed(() => {
    if (!layout.value) return 0
    return layout.value.bays.reduce((sum, bay) => {
      return sum + bay.rows.reduce((s, row) => s + row.points.length, 0)
    }, 0)
  })

  const selectionCount = computed(() => selected.value.size)

  async function fetchDefaultLayout(): Promise<PatchbayLayout> {
    const res = await fetch('/default-layout.json')
    const l = (await res.json()) as PatchbayLayout
    migrateLayout(l)
    return l
  }

  function readStoredLayout(): PatchbayLayout | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw) as PatchbayLayout
      if (!Array.isArray(parsed.bays)) return null
      migrateLayout(parsed)
      return parsed
    }
    catch {
      return null
    }
  }

  async function loadLayout() {
    loading.value = true
    try {
      layout.value = readStoredLayout() ?? await fetchDefaultLayout()
    }
    finally {
      loading.value = false
    }
  }

  function scheduleSave() {
    dirty.value = true
    if (saveDebounce) clearTimeout(saveDebounce)
    saveDebounce = setTimeout(() => {
      saveLayout()
      saveDebounce = null
    }, SAVE_DELAY)
  }

  function saveLayout() {
    if (!layout.value) return
    saving.value = true
    dirty.value = false
    try {
      layout.value._v = LAYOUT_VERSION
      localStorage.setItem(STORAGE_KEY, JSON.stringify(layout.value))
      saveError.value = false
    }
    catch {
      /* Quota exceeded or storage disabled (private mode) */
      saveError.value = true
    }
    finally {
      saving.value = false
    }
  }

  function updateLayoutName(name: string) {
    if (!layout.value) return
    layout.value.name = name
    scheduleSave()
  }

  function getRow(bi: number, ri: number): PatchRow | undefined {
    return layout.value?.bays[bi]?.rows[ri]
  }

  function updateBayName(bi: number, name: string) {
    const bay = layout.value?.bays[bi]
    if (!bay) return
    bay.name = name
    scheduleSave()
  }

  function updateRowSection(bi: number, ri: number, patch: { sec1?: string, sec2?: string }) {
    const row = getRow(bi, ri)
    if (!row) return
    if (patch.sec1 !== undefined) row.sec1 = patch.sec1
    if (patch.sec2 !== undefined) row.sec2 = patch.sec2
    scheduleSave()
  }

  function updatePoint(bi: number, ri: number, pi: number, patch: Partial<PatchPoint>) {
    const pt = getRow(bi, ri)?.points[pi]
    if (!pt) return
    Object.assign(pt, patch)
    if (patch.shorthand !== undefined && !patch.shorthand) pt.shorthand = 'SPARE'
    scheduleSave()
  }

  function swapPoints(
    abi: number, ari: number, api: number,
    dbi: number, dri: number, dpi: number,
  ) {
    const s = getRow(abi, ari)?.points
    const d = getRow(dbi, dri)?.points
    const a = s?.[api]
    const b = d?.[dpi]
    if (!s || !d || !a || !b) return
    s[api] = b
    d[dpi] = a
    scheduleSave()
  }

  function compareKeys(a: SelectionKey, b: SelectionKey) {
    const [ab, ar, ap] = parseKey(a)
    const [bb, br, bp] = parseKey(b)
    return ab !== bb ? ab - bb : ar !== br ? ar - br : ap - bp
  }

  function swapSelectionTo(dbi: number, dri: number, dpi: number) {
    const dstRow = getRow(dbi, dri)?.points
    if (!dstRow) return
    const selItems = Array.from(selected.value).sort(compareKeys).flatMap((k) => {
      const [bi, ri, pi] = parseKey(k)
      const pt = getRow(bi, ri)?.points[pi]
      return pt ? [{ bi, ri, pi, pt }] : []
    })
    const dstItems: { bi: number, ri: number, pi: number, pt: PatchPoint }[] = []
    for (let i = 0; i < selItems.length; i++) {
      const dp = dpi + i
      const pt = dstRow[dp]
      if (pt) dstItems.push({ bi: dbi, ri: dri, pi: dp, pt })
    }
    const selPts = selItems.map(x => x.pt)
    const dstPts = dstItems.map(x => x.pt)
    selItems.forEach((loc, i) => {
      const row = getRow(loc.bi, loc.ri)
      if (row) row.points[loc.pi] = dstPts[i] ?? sparePoint()
    })
    dstItems.forEach((loc, i) => {
      const row = getRow(loc.bi, loc.ri)
      const pt = selPts[i]
      if (row && pt) row.points[loc.pi] = pt
    })
    selected.value = new Set()
    scheduleSave()
  }

  /* Move every selected jack one column, and keep it selected at its new place */
  function moveSelection(step: -1 | 1) {
    if (!layout.value) return
    const keys = Array.from(selected.value)
      .sort((a, b) => step * (parseKey(b)[2] - parseKey(a)[2]))
    const next = new Set<SelectionKey>()
    keys.forEach((k) => {
      const [bi, ri, pi] = parseKey(k)
      const r = getRow(bi, ri)?.points
      const to = pi + step
      const a = r?.[pi]
      const b = r?.[to]
      if (r && a && b && !next.has(`${bi}-${ri}-${to}`)) {
        r[pi] = b
        r[to] = a
        next.add(`${bi}-${ri}-${to}`)
      }
      else {
        next.add(k)
      }
    })
    selected.value = next
    scheduleSave()
  }

  function moveSelectionLeft() {
    moveSelection(-1)
  }

  function moveSelectionRight() {
    moveSelection(1)
  }

  function addBay() {
    if (!layout.value) return
    const newBay: PatchBay = {
      id: uid(),
      name: 'NEW BAY',
      rows: [
        { id: uid(), desc: 'TOP ROW', points: sparePoints(24) },
        { id: uid(), desc: 'BOTTOM ROW', points: sparePoints(24) },
      ],
    }
    layout.value.bays.push(newBay)
    scheduleSave()
  }

  function removeBay(bi: number) {
    if (!layout.value) return
    layout.value.bays.splice(bi, 1)
    scheduleSave()
  }

  function clearSelection() {
    selected.value = new Set()
  }

  function addSelection(key: SelectionKey) {
    selected.value = new Set([...selected.value, key])
  }

  function toggleSelection(key: SelectionKey) {
    const s = new Set(selected.value)
    if (s.has(key)) s.delete(key)
    else s.add(key)
    selected.value = s
  }

  function isSelected(key: SelectionKey) {
    return selected.value.has(key)
  }

  function exportJson() {
    if (!layout.value) return
    const blob = new Blob([JSON.stringify(layout.value, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'patchbay_layout.json'
    a.click()
  }

  async function importJson(file: File) {
    const parsed = JSON.parse(await file.text()) as PatchbayLayout
    if (!parsed.bays || !Array.isArray(parsed.bays)) throw new Error('Invalid structure')
    migrateLayout(parsed)
    layout.value = parsed
    clearSelection()
    scheduleSave()
  }

  async function resetToDefault() {
    layout.value = await fetchDefaultLayout()
    clearSelection()
    scheduleSave()
  }

  // Migrate old sec1/sec2 to groups
  function migrateRowGroups(row: PatchRow) {
    if (row.groups && row.groups.length > 0) return
    row.groups = []
    const mid = Math.min(MID_DIVIDER, row.points.length)
    if (row.sec1) {
      row.groups.push({ id: uid(), from: 0, to: mid - 1, label: row.sec1, color: GROUP_PALETTE[0] ?? '#6b99ff' })
    }
    if (row.sec2 && row.points.length > mid) {
      row.groups.push({ id: uid(), from: mid, to: row.points.length - 1, label: row.sec2, color: GROUP_PALETTE[1] ?? '#e0820a' })
    }
  }

  function migrateLayout(l: PatchbayLayout) {
    l.bays.forEach(bay => {
      bay.rows.forEach(row => {
        // Migrate label → shorthand for v19 data
        row.points.forEach((pt: Partial<PatchPoint>) => {
          if (!pt.shorthand) {
            pt.shorthand = pt.label || 'SPARE'
            if (!pt.label || pt.label === pt.shorthand) pt.label = ''
          }
        })
        migrateRowGroups(row)
      })
    })
  }

  // Group management
  function addGroup(bi: number, ri: number, group: Omit<PatchGroup, 'id'>) {
    const row = getRow(bi, ri)
    if (!row) return
    if (!row.groups) row.groups = []
    row.groups.push({ ...group, id: uid() })
    row.groups.sort((a, b) => a.from - b.from)
    scheduleSave()
  }

  function updateGroup(bi: number, ri: number, groupId: string, patch: Partial<Omit<PatchGroup, 'id'>>) {
    const row = getRow(bi, ri)
    if (!row) return
    const g = row.groups?.find(g => g.id === groupId)
    if (!g) return
    Object.assign(g, patch)
    row.groups?.sort((a, b) => a.from - b.from)
    scheduleSave()
  }

  function removeGroup(bi: number, ri: number, groupId: string) {
    const row = getRow(bi, ri)
    if (!row) return
    if (!row.groups) return
    row.groups = row.groups.filter(g => g.id !== groupId)
    scheduleSave()
  }

  // Get the single selected point (for inline edit / trace)
  const singleSelectedPoint = computed(() => {
    if (selected.value.size !== 1 || !layout.value) return null
    const key = Array.from(selected.value)[0]
    if (!key) return null
    const [bi, ri, pi] = parseKey(key)
    const bay = layout.value.bays[bi]
    const point = bay?.rows[ri]?.points[pi]
    if (!bay || !point) return null
    const partnerRi = ri === 0 ? 1 : 0
    const partner = bay.rows[partnerRi]?.points[pi] ?? null
    return { bi, ri, pi, point, partner, partnerRi, bayName: bay.name }
  })

  return {
    layout,
    loading,
    saving,
    saveError,
    dirty,
    selected,
    brushing,
    dragSource,
    editTarget,
    editModalOpen,
    hoveredJack,
    hoveredPartnerKey,
    searchQuery,
    totalPoints,
    selectionCount,
    singleSelectedPoint,
    loadLayout,
    saveLayout,
    setHoveredJack,
    updateLayoutName,
    updateBayName,
    updateRowSection,
    addGroup,
    updateGroup,
    removeGroup,
    updatePoint,
    swapPoints,
    swapSelectionTo,
    moveSelectionLeft,
    moveSelectionRight,
    addBay,
    removeBay,
    clearSelection,
    addSelection,
    toggleSelection,
    isSelected,
    exportJson,
    importJson,
    resetToDefault,
    sparePoint,
    uid,
  }
})
