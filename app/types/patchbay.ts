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

/* Clearly different hues, so a device can be told apart at a glance. They tint the light strip */
export const DEVICE_PALETTE = [
  '#e8c547', // gul
  '#e8893a', // orange
  '#d9534a', // rød
  '#e86fa8', // pink
  '#b07ce0', // lilla
  '#5f7fa8', // skiferblå, dæmpet så den ikke ligner markeringen
  '#3fb8c9', // turkis
  '#4cb87a', // grøn
  '#a3c14a', // lime
  '#b08a5a', // brun
  '#8c9099', // grå
  '#2f8f8a', // petrol
]

/* Message keys (colors.*) for the swatches, so the picker does not read out hex codes */
export const DEVICE_COLOR_KEYS: Record<string, string> = {
  '#e8c547': 'yellow',
  '#e8893a': 'orange',
  '#d9534a': 'red',
  '#e86fa8': 'pink',
  '#b07ce0': 'purple',
  '#5f7fa8': 'slate',
  '#3fb8c9': 'turquoise',
  '#4cb87a': 'green',
  '#a3c14a': 'lime',
  '#b08a5a': 'brown',
  '#8c9099': 'grey',
  '#2f8f8a': 'teal',
}

/* Signal type as a letter on the jack, so it never rests on colour alone (WCAG 1.4.1) */
export const SIG_LETTER: Record<SignalType, string> = { mic: 'M', line: 'L', inst: 'I', cv: 'CV', none: '' }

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
