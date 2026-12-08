/* Contrast helpers so device colours stay readable (WCAG 2.2 AA), whatever colour is picked */

const FACEPLATE = '#d9d3c4'
const INK_DARK = '#181816'

type Rgb = [number, number, number]

function parseHex(hex: string): Rgb {
  let h = hex.trim().replace('#', '')
  if (h.length === 3) h = h.split('').map(c => c + c).join('')
  const n = Number.parseInt(h.slice(0, 6), 16)
  if (Number.isNaN(n) || h.length < 6) return parseHex(FACEPLATE)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function toHex(c: Rgb): string {
  return `#${c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}

/* Same as CSS color-mix(in srgb, a p, b) */
export function mixHex(a: string, b: string, p: number): string {
  const A = parseHex(a)
  const B = parseHex(b)
  return toHex([0, 1, 2].map(i => A[i]! * p + B[i]! * (1 - p)) as Rgb)
}

function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const x = luminance(a)
  const y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/* The tinted label for a device colour, and its ink (text and marks). Always dark ink, as on the printed strip:
   the palette lands at 6.8:1 or more, and a dark custom colour is lightened until it reaches 4.5:1 */
export function deviceTint(color: string | undefined): { bg: string, ink: string } {
  let bg = color ? mixHex(color, FACEPLATE, 0.55) : FACEPLATE
  for (let i = 0; i < 20 && contrastRatio(INK_DARK, bg) < 4.6; i++) bg = mixHex(bg, '#ffffff', 0.9)
  return { bg, ink: INK_DARK }
}
