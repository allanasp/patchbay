import type { Device, NormalType, PatchPoint, PatchbayLayout, PatchBay, PatchRow, PortDir, SelectionKey, StripSettings, ViewMode } from '~/types/patchbay'
import { DEFAULT_STRIP, DEVICE_PALETTE, MAX_POINTS } from '~/types/patchbay'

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

/* Selection keys are "bay-row-point" indexes */
export function parseKey(key: SelectionKey): [number, number, number] {
  const [bi = 0, ri = 0, pi = 0] = key.split('-').map(Number)
  return [bi, ri, pi]
}

export function pointKey(bi: number, ri: number, pi: number): SelectionKey {
  return `${bi}-${ri}-${pi}`
}

export function isSpare(pt: PatchPoint) {
  return !pt.deviceId && (!pt.shorthand || pt.shorthand === 'SPARE')
}

/* The text printed on the strip when nobody has written one by hand */
export function autoShorthand(device: Device | undefined, port: string | undefined) {
  if (!device) return 'SPARE'
  return [device.short, port].filter(Boolean).join(' ').toUpperCase()
}

/* Guess the direction from the port name: IN 1, RTN and LINE feed the device, OUT, SEND and WET come from it */
export function inferDir(port: string): PortDir | undefined {
  const tokens = port.toUpperCase().split(/[\s\d]+/).filter(Boolean)
  if (tokens.some(t => ['IN', 'RTN', 'RETURN', 'LINE', 'MIC'].includes(t))) return 'in'
  if (tokens.some(t => ['OUT', 'SND', 'SEND', 'WET', 'MIX'].includes(t))) return 'out'
  return undefined
}

export interface PointLoc {
  bi: number
  ri: number
  pi: number
  key: SelectionKey
  point: PatchPoint
}

export const usePatchbayStore = defineStore('patchbay', () => {
  const layout = ref<PatchbayLayout | null>(null)
  const loading = ref(false)
  const saving = ref(false)
  const dirty = ref(false)
  const saveError = ref(false)
  const view = ref<ViewMode>('panel')
  const selectedKey = ref<SelectionKey | null>(null)
  const searchQuery = ref('')
  const dragKey = ref<SelectionKey | null>(null)
  /* The jack under the finger while a touch drag is on, lit as the drop target */
  const dragOverKey = ref<SelectionKey | null>(null)
  /* A device picked in the colour key: its jacks stay lit, the rest fade */
  const focusDevice = ref<string | null>(null)

  let saveDebounce: ReturnType<typeof setTimeout> | null = null
  const SAVE_DELAY = 500
  const STORAGE_KEY = 'patchbay-layout'
  const LAYOUT_VERSION = 21

  const allPoints = computed<PointLoc[]>(() => {
    if (!layout.value) return []
    return layout.value.bays.flatMap((bay, bi) => bay.rows.flatMap((row, ri) =>
      row.points.map((point, pi) => ({ bi, ri, pi, key: pointKey(bi, ri, pi), point })),
    ))
  })

  const totalPoints = computed(() => allPoints.value.length)
  const usedPoints = computed(() => allPoints.value.filter(l => !isSpare(l.point)).length)

  const deviceById = computed(() => new Map((layout.value?.devices ?? []).map(d => [d.id, d])))

  const devicePoints = computed(() => {
    const map = new Map<string, PointLoc[]>()
    allPoints.value.forEach((loc) => {
      const id = loc.point.deviceId
      if (!id) return
      const list = map.get(id) ?? []
      list.push(loc)
      map.set(id, list)
    })
    return map
  })

  const strip = computed<StripSettings>(() => ({ ...DEFAULT_STRIP, ...layout.value?.strip }))

  /* Keys of the points that match the search, or null when there is no search */
  const searchHits = computed<Set<SelectionKey> | null>(() => {
    const q = searchQuery.value.trim().toLowerCase()
    if (!q) return null
    const hits = new Set<SelectionKey>()
    allPoints.value.forEach(({ key, point }) => {
      const device = point.deviceId ? deviceById.value.get(point.deviceId) : undefined
      const hay = [point.shorthand, point.label, point.notes, point.port, device?.name, device?.short]
        .filter(Boolean).join(' ').toLowerCase()
      if (hay.includes(q)) hits.add(key)
    })
    return hits
  })

  const selection = computed(() => {
    if (!selectedKey.value || !layout.value) return null
    const [bi, ri, pi] = parseKey(selectedKey.value)
    const bay = layout.value.bays[bi]
    const point = bay?.rows[ri]?.points[pi]
    if (!bay || !point) return null
    const partnerRi = ri === 0 ? 1 : 0
    const partner = bay.rows[partnerRi]?.points[pi] ?? null
    /* The normal belongs to the column and is stored on the top jack */
    const norm: NormalType = bay.rows[0].points[pi]?.norm ?? 'free'
    const device = point.deviceId ? deviceById.value.get(point.deviceId) : undefined
    return { bi, ri, pi, key: selectedKey.value, point, partner, partnerRi, norm, device, bay }
  })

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

  function getRow(bi: number, ri: number): PatchRow | undefined {
    return layout.value?.bays[bi]?.rows[ri]
  }

  function getPoint(key: SelectionKey): PatchPoint | undefined {
    const [bi, ri, pi] = parseKey(key)
    return getRow(bi, ri)?.points[pi]
  }

  function updateLayoutName(name: string) {
    if (!layout.value) return
    layout.value.name = name
    scheduleSave()
  }

  function updateBayName(bi: number, name: string) {
    const bay = layout.value?.bays[bi]
    if (!bay) return
    bay.name = name
    scheduleSave()
  }

  /* Changing device or port also rewrites the strip text, unless someone has written their own */
  function updatePoint(key: SelectionKey, patch: Partial<PatchPoint>) {
    const pt = getPoint(key)
    if (!pt) return
    const oldAuto = autoShorthand(pt.deviceId ? deviceById.value.get(pt.deviceId) : undefined, pt.port)
    const followsAuto = pt.shorthand === oldAuto || pt.shorthand === 'SPARE' || !pt.shorthand
    Object.assign(pt, patch)
    if (patch.shorthand === undefined && ('deviceId' in patch || 'port' in patch) && followsAuto) {
      pt.shorthand = autoShorthand(pt.deviceId ? deviceById.value.get(pt.deviceId) : undefined, pt.port)
    }
    if (!pt.deviceId) {
      delete pt.deviceId
      delete pt.port
      delete pt.dir
    }
    if (!pt.shorthand) pt.shorthand = 'SPARE'
    scheduleSave()
  }

  function setNormal(bi: number, pi: number, norm: NormalType) {
    const top = getRow(bi, 0)?.points[pi]
    if (!top) return
    top.norm = norm
    scheduleSave()
  }

  function clearPoint(key: SelectionKey) {
    const [bi, ri, pi] = parseKey(key)
    const row = getRow(bi, ri)
    const old = row?.points[pi]
    if (!row || !old) return
    row.points[pi] = { ...sparePoint(), norm: old.norm }
    scheduleSave()
  }

  /* Swap two jacks. The normal is wired into the bay, so it stays with the column */
  function swapPoints(a: SelectionKey, b: SelectionKey) {
    if (a === b) return
    const [abi, ari, api] = parseKey(a)
    const [bbi, bri, bpi] = parseKey(b)
    const ra = getRow(abi, ari)
    const rb = getRow(bbi, bri)
    const pa = ra?.points[api]
    const pb = rb?.points[bpi]
    if (!ra || !rb || !pa || !pb) return
    const normA = pa.norm
    const normB = pb.norm
    ra.points[api] = { ...pb, norm: normA }
    rb.points[bpi] = { ...pa, norm: normB }
    scheduleSave()
  }

  function moveSelected(step: -1 | 1) {
    const key = selectedKey.value
    if (!key) return
    const [bi, ri, pi] = parseKey(key)
    const to = pi + step
    if (!getRow(bi, ri)?.points[to]) return
    const target = pointKey(bi, ri, to)
    swapPoints(key, target)
    selectedKey.value = target
  }

  function select(key: SelectionKey | null) {
    selectedKey.value = key
  }

  /* Jump from another view to a jack on the panel */
  function showPoint(key: SelectionKey) {
    view.value = 'panel'
    selectedKey.value = key
  }

  /* The caller passes the name in the visitor's language */
  function addBay(name = 'NEW BAY') {
    if (!layout.value) return
    const newBay: PatchBay = {
      id: uid(),
      name,
      rows: [
        { id: uid(), points: sparePoints(MAX_POINTS) },
        { id: uid(), points: sparePoints(MAX_POINTS) },
      ],
    }
    layout.value.bays.push(newBay)
    scheduleSave()
  }

  function removeBay(bi: number) {
    if (!layout.value) return
    layout.value.bays.splice(bi, 1)
    selectedKey.value = null
    scheduleSave()
  }

  function nextColor() {
    const n = layout.value?.devices.length ?? 0
    return DEVICE_PALETTE[n % DEVICE_PALETTE.length] ?? '#e8d27a'
  }

  function addDevice(patch: Partial<Omit<Device, 'id'>> = {}): Device | null {
    if (!layout.value) return null
    const device: Device = {
      id: uid(),
      name: 'New device',
      short: 'NEW',
      kind: '',
      color: nextColor(),
      notes: '',
      ...patch,
    }
    layout.value.devices.push(device)
    scheduleSave()
    return device
  }

  function updateDevice(id: string, patch: Partial<Omit<Device, 'id'>>) {
    const device = deviceById.value.get(id)
    if (!device) return
    const oldShort = device.short
    Object.assign(device, patch)
    /* A new short name follows through to the strips that still use the generated text */
    if (patch.short !== undefined && patch.short !== oldShort) {
      devicePoints.value.get(id)?.forEach(({ point }) => {
        if (point.shorthand === autoShorthand({ ...device, short: oldShort }, point.port)) {
          point.shorthand = autoShorthand(device, point.port)
        }
      })
    }
    scheduleSave()
  }

  /* Removing a device keeps its jacks and their strip text, it only drops the link */
  function removeDevice(id: string) {
    if (!layout.value) return
    devicePoints.value.get(id)?.forEach(({ point }) => {
      delete point.deviceId
      delete point.port
      delete point.dir
    })
    layout.value.devices = layout.value.devices.filter(d => d.id !== id)
    if (focusDevice.value === id) focusDevice.value = null
    scheduleSave()
  }

  function updateStrip(patch: Partial<StripSettings>) {
    if (!layout.value) return
    layout.value.strip = { ...strip.value, ...patch }
    scheduleSave()
  }

  function exportJson() {
    if (!layout.value) return
    const blob = new Blob([JSON.stringify(layout.value, null, 2)], { type: 'application/json' })
    const name = (layout.value.name || 'patchbay').toLowerCase().replace(/[^a-z0-9æøå]+/g, '-').replace(/^-|-$/g, '')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${name || 'patchbay'}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function importJson(file: File) {
    const parsed = JSON.parse(await file.text()) as PatchbayLayout
    if (!parsed.bays || !Array.isArray(parsed.bays)) throw new Error('Invalid structure')
    migrateLayout(parsed)
    layout.value = parsed
    selectedKey.value = null
    scheduleSave()
  }

  async function resetToDefault() {
    layout.value = await fetchDefaultLayout()
    selectedKey.value = null
    scheduleSave()
  }

  /* Older layouts have no devices. Make one per name prefix (JOE 1 IN, JOE 2 OUT → JOE) */
  function inferDevices(l: PatchbayLayout) {
    const byShort = new Map<string, Device>()
    l.devices = []
    l.bays.forEach(bay => bay.rows.forEach(row => row.points.forEach((pt) => {
      if (!pt.shorthand || pt.shorthand === 'SPARE') return
      const [prefix = '', ...rest] = pt.shorthand.trim().split(/\s+/)
      if (!prefix) return
      let device = byShort.get(prefix)
      if (!device) {
        device = {
          id: uid(),
          name: prefix,
          short: prefix,
          kind: '',
          color: DEVICE_PALETTE[l.devices.length % DEVICE_PALETTE.length] ?? '#e8d27a',
          notes: '',
        }
        byShort.set(prefix, device)
        l.devices.push(device)
      }
      pt.deviceId = device.id
      pt.port = rest.join(' ')
      const dir = inferDir(pt.port)
      if (dir) pt.dir = dir
    })))
  }

  function migrateLayout(l: PatchbayLayout) {
    l.bays.forEach((bay) => {
      bay.rows.forEach((row) => {
        /* Groups and section labels are gone: devices show what belongs together */
        const legacy = row as PatchRow & { groups?: unknown, sec1?: unknown, sec2?: unknown }
        delete legacy.groups
        delete legacy.sec1
        delete legacy.sec2
        row.points.forEach((pt: Partial<PatchPoint>) => {
          /* v19 data had only a label */
          if (!pt.shorthand) {
            pt.shorthand = pt.label || 'SPARE'
            if (!pt.label || pt.label === pt.shorthand) pt.label = ''
          }
          pt.notes ??= ''
          pt.label ??= ''
        })
      })
    })
    if (!Array.isArray(l.devices)) inferDevices(l)
  }

  return {
    layout,
    loading,
    saving,
    saveError,
    dirty,
    view,
    selectedKey,
    searchQuery,
    dragKey,
    dragOverKey,
    focusDevice,
    allPoints,
    totalPoints,
    usedPoints,
    deviceById,
    devicePoints,
    strip,
    searchHits,
    selection,
    loadLayout,
    saveLayout,
    getPoint,
    updateLayoutName,
    updateBayName,
    updatePoint,
    setNormal,
    clearPoint,
    swapPoints,
    moveSelected,
    select,
    showPoint,
    addBay,
    removeBay,
    addDevice,
    updateDevice,
    removeDevice,
    updateStrip,
    exportJson,
    importJson,
    resetToDefault,
  }
})
