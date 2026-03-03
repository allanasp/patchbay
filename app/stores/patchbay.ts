import type { PatchPoint, PatchGroup, PatchbayLayout, PatchBay, SelectionKey, DragSource } from '~/types/patchbay'
import { MAX_POINTS, MID_DIVIDER, GROUP_PALETTE } from '~/types/patchbay'

let _uid = 0
function uid() {
  return 'u' + (++_uid) + '_' + Math.random().toString(36).slice(2, 5)
}

function sparePoint(): PatchPoint {
  return { id: uid(), label: '', shorthand: 'SPARE', sig: 'none', norm: 'free', notes: '' }
}

function sparePoints(n: number): PatchPoint[] {
  return Array.from({ length: n }, () => sparePoint())
}

export const usePatchbayStore = defineStore('patchbay', () => {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()

  const layout = ref<PatchbayLayout | null>(null)
  const layoutId = ref<string | null>(null)
  const theme = ref<string>('')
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
    const [bi, ri, pi] = hoveredJack.value.split('-').map(Number)
    const partnerRi = ri === 0 ? 1 : 0
    const bay = layout.value.bays[bi]
    if (!bay || !bay.rows[partnerRi] || !bay.rows[partnerRi].points[pi]) return null
    return `${bi}-${partnerRi}-${pi}`
  })

  // Search/filter (task 4)
  const searchQuery = ref('')

  let saveDebounce: ReturnType<typeof setTimeout> | null = null
  const SAVE_DELAY = 500
  const LAYOUT_VERSION = 20

  const totalPoints = computed(() => {
    if (!layout.value) return 0
    return layout.value.bays.reduce((sum, bay) => {
      return sum + bay.rows.reduce((s, row) => s + row.points.length, 0)
    }, 0)
  })

  const selectionCount = computed(() => selected.value.size)

  async function loadLayout() {
    if (!user.value) return
    loading.value = true
    try {
      const { data, error } = await supabase
        .from('layouts')
        .select('*')
        .eq('user_id', user.value.id)
        .single()

      if (error && error.code !== 'PGRST116') throw error

      if (data) {
        layout.value = data.data as PatchbayLayout
        migrateLayout(layout.value)
        layoutId.value = data.id
        theme.value = data.theme || ''
        if (data.theme) {
          if (typeof document !== 'undefined') document.body.className = data.theme
        }
      }
      else {
        const res = await fetch('/default-layout.json')
        const defaultLayout = (await res.json()) as PatchbayLayout
        layout.value = defaultLayout
        migrateLayout(layout.value)
        const { data: inserted, error: insertErr } = await supabase
          .from('layouts')
          .insert({
            user_id: user.value.id,
            name: defaultLayout.name,
            version: defaultLayout._v,
            data: defaultLayout,
            theme: '',
          })
          .select('id')
          .single()

        if (insertErr) throw insertErr
        layoutId.value = inserted?.id ?? null
      }
    }
    catch (e) {
      console.error('loadLayout error:', e)
      const res = await fetch('/default-layout.json')
      layout.value = (await res.json()) as PatchbayLayout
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

  async function saveLayout() {
    if (!layout.value || !user.value) return
    saving.value = true
    dirty.value = false
    try {
      layout.value._v = LAYOUT_VERSION
      const payload = {
        user_id: user.value.id,
        name: layout.value.name,
        version: layout.value._v,
        data: layout.value,
        theme: theme.value,
      }

      if (layoutId.value) {
        await supabase.from('layouts').update(payload).eq('id', layoutId.value)
      }
      else {
        const { data } = await supabase.from('layouts').insert(payload).select('id').single()
        layoutId.value = data?.id ?? null
      }
    }
    catch (e) {
      console.error('saveLayout error:', e)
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

  function updateBayName(bi: number, name: string) {
    if (!layout.value) return
    layout.value.bays[bi].name = name
    scheduleSave()
  }

  function updateRowSection(bi: number, ri: number, patch: { sec1?: string; sec2?: string }) {
    if (!layout.value) return
    const row = layout.value.bays[bi].rows[ri]
    if (patch.sec1 !== undefined) row.sec1 = patch.sec1
    if (patch.sec2 !== undefined) row.sec2 = patch.sec2
    scheduleSave()
  }

  function updatePoint(bi: number, ri: number, pi: number, patch: Partial<PatchPoint>) {
    if (!layout.value) return
    const pt = layout.value.bays[bi].rows[ri].points[pi]
    if (!pt) return
    Object.assign(pt, patch)
    if (patch.shorthand !== undefined && !patch.shorthand) pt.shorthand = 'SPARE'
    scheduleSave()
  }

  function swapPoints(
    abi: number, ari: number, api: number,
    dbi: number, dri: number, dpi: number,
  ) {
    if (!layout.value) return
    const s = layout.value.bays[abi].rows[ari].points
    const d = layout.value.bays[dbi].rows[dri].points
    ;[s[api], d[dpi]] = [d[dpi], s[api]]
    scheduleSave()
  }

  function swapSelectionTo(dbi: number, dri: number, dpi: number) {
    if (!layout.value) return
    const keys = Array.from(selected.value).sort((a, b) => {
      const [ab, ar, ap] = a.split('-').map(Number)
      const [bb, br, bp] = b.split('-').map(Number)
      return ab !== bb ? ab - bb : ar !== br ? ar - br : ap - bp
    })
    const selItems = keys.map(k => {
      const [bi, ri, pi] = k.split('-').map(Number)
      return { bi, ri, pi, pt: layout.value!.bays[bi].rows[ri].points[pi] }
    })
    const dstRow = layout.value.bays[dbi].rows[dri].points
    const dstItems: { bi: number; ri: number; pi: number; pt: PatchPoint }[] = []
    for (let i = 0; i < selItems.length; i++) {
      const dp = dpi + i
      if (dp < dstRow.length) dstItems.push({ bi: dbi, ri: dri, pi: dp, pt: dstRow[dp] })
    }
    const selPts = selItems.map(x => x.pt)
    const dstPts = dstItems.map(x => x.pt)
    selItems.forEach((loc, i) => {
      layout.value!.bays[loc.bi].rows[loc.ri].points[loc.pi] = dstPts[i] ?? sparePoint()
    })
    dstItems.forEach((loc, i) => {
      layout.value!.bays[loc.bi].rows[loc.ri].points[loc.pi] = selPts[i]
    })
    selected.value = new Set()
    scheduleSave()
  }

  function moveSelectionLeft() {
    if (!layout.value) return
    Array.from(selected.value)
      .sort((a, b) => Number(a.split('-')[2]) - Number(b.split('-')[2]))
      .forEach(k => {
        const [bi, ri, pi] = k.split('-').map(Number)
        if (pi > 0) {
          const r = layout.value!.bays[bi].rows[ri].points
          ;[r[pi], r[pi - 1]] = [r[pi - 1], r[pi]]
        }
      })
    scheduleSave()
  }

  function moveSelectionRight() {
    if (!layout.value) return
    Array.from(selected.value)
      .sort((a, b) => Number(b.split('-')[2]) - Number(a.split('-')[2]))
      .forEach(k => {
        const [bi, ri, pi] = k.split('-').map(Number)
        const r = layout.value!.bays[bi].rows[ri].points
        if (pi < r.length - 1) {
          ;[r[pi], r[pi + 1]] = [r[pi + 1], r[pi]]
        }
      })
    scheduleSave()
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
    const text = await file.text()
    try {
      const parsed = JSON.parse(text) as PatchbayLayout
      if (!parsed.bays || !Array.isArray(parsed.bays)) throw new Error('Invalid structure')
      layout.value = parsed
      scheduleSave()
    }
    catch {
      throw new Error('Invalid JSON')
    }
  }

  async function resetToDefault() {
    if (!confirm('Reset to default layout? Current layout will be lost.')) return
    const res = await fetch('/default-layout.json')
    layout.value = (await res.json()) as PatchbayLayout
    scheduleSave()
  }

  // Migrate old sec1/sec2 to groups
  function migrateRowGroups(row: import('~/types/patchbay').PatchRow) {
    if (row.groups && row.groups.length > 0) return
    row.groups = []
    const mid = Math.min(MID_DIVIDER, row.points.length)
    if (row.sec1) {
      row.groups.push({ id: uid(), from: 0, to: mid - 1, label: row.sec1, color: GROUP_PALETTE[0] })
    }
    if (row.sec2 && row.points.length > mid) {
      row.groups.push({ id: uid(), from: mid, to: row.points.length - 1, label: row.sec2, color: GROUP_PALETTE[1] })
    }
  }

  function migrateLayout(l: PatchbayLayout) {
    l.bays.forEach(bay => {
      bay.rows.forEach(row => {
        // Migrate label → shorthand for v19 data
        row.points.forEach(pt => {
          if (!('shorthand' in pt) || !(pt as any).shorthand) {
            (pt as any).shorthand = (pt as any).label || 'SPARE'
            if (!(pt as any).label || (pt as any).label === (pt as any).shorthand) {
              (pt as any).label = ''
            }
          }
        })
        migrateRowGroups(row)
      })
    })
  }

  // Group management
  function addGroup(bi: number, ri: number, group: Omit<PatchGroup, 'id'>) {
    if (!layout.value) return
    const row = layout.value.bays[bi].rows[ri]
    if (!row.groups) row.groups = []
    row.groups.push({ ...group, id: uid() })
    row.groups.sort((a, b) => a.from - b.from)
    scheduleSave()
  }

  function updateGroup(bi: number, ri: number, groupId: string, patch: Partial<Omit<PatchGroup, 'id'>>) {
    if (!layout.value) return
    const row = layout.value.bays[bi].rows[ri]
    const g = row.groups?.find(g => g.id === groupId)
    if (!g) return
    Object.assign(g, patch)
    row.groups!.sort((a, b) => a.from - b.from)
    scheduleSave()
  }

  function removeGroup(bi: number, ri: number, groupId: string) {
    if (!layout.value) return
    const row = layout.value.bays[bi].rows[ri]
    if (!row.groups) return
    row.groups = row.groups.filter(g => g.id !== groupId)
    scheduleSave()
  }

  // Get the single selected point (for inline edit / trace)
  const singleSelectedPoint = computed(() => {
    if (selected.value.size !== 1 || !layout.value) return null
    const key = Array.from(selected.value)[0]
    const [bi, ri, pi] = key.split('-').map(Number)
    const bay = layout.value.bays[bi]
    if (!bay || !bay.rows[ri] || !bay.rows[ri].points[pi]) return null
    const point = bay.rows[ri].points[pi]
    const partnerRi = ri === 0 ? 1 : 0
    const partner = bay.rows[partnerRi]?.points[pi] ?? null
    return { bi, ri, pi, point, partner, partnerRi, bayName: bay.name }
  })

  return {
    layout,
    layoutId,
    theme,
    loading,
    saving,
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
