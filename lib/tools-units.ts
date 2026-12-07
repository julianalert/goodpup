// Unit helpers shared by the free tools in app/tools.

export const KG_PER_LB = 0.453592
export const G_PER_OZ = 28.3495
export const CM_PER_IN = 2.54
export const ML_PER_FL_OZ = 29.5735
export const ML_PER_CUP = 236.588

export type WeightUnit = 'kg' | 'lb'
export type LengthUnit = 'cm' | 'in'
export type TempUnit = 'F' | 'C'

export function toKg(value: number, unit: WeightUnit): number {
  return unit === 'kg' ? value : value * KG_PER_LB
}

export function fromKg(kg: number, unit: WeightUnit): number {
  return unit === 'kg' ? kg : kg / KG_PER_LB
}

export function toCm(value: number, unit: LengthUnit): number {
  return unit === 'cm' ? value : value * CM_PER_IN
}

export function fromCm(cm: number, unit: LengthUnit): number {
  return unit === 'cm' ? cm : cm / CM_PER_IN
}

export function cToF(c: number): number {
  return (c * 9) / 5 + 32
}

export function fToC(f: number): number {
  return ((f - 32) * 5) / 9
}

/** Parse a user-typed number; returns null for blank, NaN or non-positive values. */
export function parsePositive(value: string): number | null {
  const n = parseFloat(value.replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : null
}

/** Parse a user-typed number that may be zero; returns null for blank or NaN. */
export function parseNonNegative(value: string): number | null {
  const n = parseFloat(value.replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n : null
}

/** "12.3 kg (27.1 lb)" in the order of the user's preferred unit. */
export function formatWeight(kg: number, preferred: WeightUnit = 'kg', digits = 1): string {
  const lb = kg / KG_PER_LB
  return preferred === 'kg'
    ? `${kg.toFixed(digits)} kg (${lb.toFixed(digits)} lb)`
    : `${lb.toFixed(digits)} lb (${kg.toFixed(digits)} kg)`
}

/** "61 cm (24 in)" in the order of the user's preferred unit. */
export function formatLength(cm: number, preferred: LengthUnit = 'cm', digits = 0): string {
  const inches = cm / CM_PER_IN
  return preferred === 'cm'
    ? `${cm.toFixed(digits)} cm (${inches.toFixed(digits)} in)`
    : `${inches.toFixed(digits)} in (${cm.toFixed(digits)} cm)`
}

/** Grams with an ounce equivalent: "85 g (3.0 oz)" */
export function formatGrams(g: number): string {
  return `${Math.round(g)} g (${(g / G_PER_OZ).toFixed(1)} oz)`
}

/** Resting energy requirement in kcal/day (70 × kg^0.75). */
export function restingKcal(kg: number): number {
  return 70 * Math.pow(kg, 0.75)
}

/** Add days to a date without mutating it. */
export function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

/** "Mon 12 Jan 2027" style, stable across locales. */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}

/** Parse an <input type="date"> value as a local date (not UTC midnight). */
export function parseDateInput(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
}
