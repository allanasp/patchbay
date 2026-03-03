export type SignalType = 'mic' | 'line' | 'inst' | 'cv' | 'none'
export type NormalType = 'full' | 'half' | 'free'
export type PatchbayTheme = '' | 't-green' | 't-blue' | 't-tape' | 't-paper'

export interface PatchPoint {
  id: string
  label: string       // Full name (e.g. "Stagebox Channel 01")
  shorthand: string   // Max 8 chars, shown on jack (e.g. "STGBX 01")
  sig: SignalType
  norm: NormalType
  notes: string
}

export interface PatchGroup {
  id: string
  from: number    // 0-based pin index (inclusive)
  to: number      // 0-based pin index (inclusive)
  label: string
  color: string   // hex color
}

export const GROUP_PALETTE = [
  '#e0820a', // amber
  '#2a8ab8', // blue
  '#cc4444', // red
  '#88cc44', // green
  '#cc88ff', // purple
  '#44aacc', // cyan
  '#cc8822', // orange
  '#aa4488', // magenta
]

export interface PatchRow {
  id: string
  desc?: string
  sec1?: string   // deprecated, migrate to groups
  sec2?: string   // deprecated, migrate to groups
  groups?: PatchGroup[]
  points: PatchPoint[]
}

export interface PatchBay {
  id: string
  name: string
  name2?: string
  rows: [PatchRow, PatchRow]
}

export interface PatchbayLayout {
  _v: number
  name: string
  bays: PatchBay[]
}

export type SelectionKey = string // "bi-ri-pi"
export interface DragSource {
  bi: number
  ri: number
  pi: number
}

export interface LayoutRow {
  id: string
  user_id: string
  name: string
  version: number
  data: PatchbayLayout
  theme: PatchbayTheme
  created_at?: string
  updated_at?: string
}

export const MAX_POINTS = 48
export const MID_DIVIDER = 24
export const JACK_WIDTH = 48
export const JACK_GAP = 2
export const JACK_STRIDE = JACK_WIDTH + JACK_GAP
export const MID_DIV_W = 10
