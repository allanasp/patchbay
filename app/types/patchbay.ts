export type SignalType = 'mic' | 'line' | 'inst' | 'cv' | 'none'
export type NormalType = 'full' | 'half' | 'free'
/* Which way the signal runs, seen from the device: out of it into the bay, or from the bay into it */
export type PortDir = 'in' | 'out'

/* A piece of studio equipment. Its inputs and outputs are patch points that point back to it */
export interface Device {
  id: string
  name: string    // Full name, e.g. "Joe Meek VC1"
  short: string   // Short name used on the strip, e.g. "JOE"
  kind: string    // Free text: preamp, synth, effekt ...
  color: string
  notes: string
}

/* Label strip measurements in millimetres, so a printed strip lines up with the real jacks */
export interface StripSettings {
  pitch: number       // Distance from the centre of one jack to the next
  height: number      // Strip height
  offset: number      // Space before the first jack centre, minus half a pitch
  midGap: number      // Extra gap between jack 24 and 25
  fontSize: number    // In points
  split: boolean      // Print each row as two halves (1 to 24, 25 to 48)
}

export const DEFAULT_STRIP: StripSettings = {
  pitch: 9,
  height: 7,
  offset: 0,
  midGap: 0,
  fontSize: 5.5,
  split: true,
}

export interface PatchPoint {
  id: string
  label: string       // Full name (e.g. "Stagebox Channel 01")
  shorthand: string   // Max 8 chars, shown on jack (e.g. "STGBX 01")
  sig: SignalType
  norm: NormalType
  notes: string
  deviceId?: string
  port?: string     // The device's own name for the jack, e.g. "IN 1" or "OUT L"
  dir?: PortDir
}

export const DEVICE_PALETTE = [
  '#e8d27a', '#e0a030', '#d4524a', '#5bb57a', '#c88cff', '#3fb8c9',
  '#e07a4a', '#b8c94a', '#e06a9a', '#f0a8c0', '#4ac9a0', '#c9a07a',
]

export interface PatchRow {
  id: string
  desc?: string
  points: PatchPoint[]
}

export interface PatchBay {
  id: string
  name: string
  rows: [PatchRow, PatchRow]
}

export interface PatchbayLayout {
  _v: number
  name: string
  bays: PatchBay[]
  devices: Device[]
  strip?: StripSettings
}

export type ViewMode = 'panel' | 'devices' | 'print'

export type SelectionKey = string // "bi-ri-pi"

export const MAX_POINTS = 48
export const MID_DIVIDER = 24
