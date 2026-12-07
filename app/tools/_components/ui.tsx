'use client'

// Building blocks for the interactive part of every tool page. Each tool's
// Calculator.tsx composes these so all 30+ tools look and behave the same.

import type { FormEvent, ReactNode } from 'react'
import s from '../tools.module.css'

/* ------------------------------------------------------------------ form */

export function CalcForm({
  onSubmit,
  submitLabel,
  children,
}: {
  onSubmit: () => void
  submitLabel: string
  children: ReactNode
}) {
  return (
    <form
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      {children}
      <button type="submit" className={s.calcBtn}>{submitLabel}</button>
    </form>
  )
}

/** Grid of fields. cols=2 collapses to one column on phones. */
export function FieldGrid({ cols = 2, children }: { cols?: 1 | 2 | 3; children: ReactNode }) {
  const colClass = cols === 1 ? s.calcGrid1 : cols === 3 ? s.calcGrid3 : ''
  return <div className={`${s.calcGrid} ${colClass}`}>{children}</div>
}

export function Field({
  label,
  htmlFor,
  hint,
  full,
  children,
}: {
  label: string
  /** id of the input; omit for groups of buttons (the label then becomes a group heading) */
  htmlFor?: string
  hint?: ReactNode
  /** Span every column of the grid */
  full?: boolean
  children: ReactNode
}) {
  return (
    <div className={`${s.calcField} ${full ? s.calcFieldFull : ''}`} role={htmlFor ? undefined : 'group'} aria-label={htmlFor ? undefined : label}>
      {htmlFor ? (
        <label className={s.calcLabel} htmlFor={htmlFor}>{label}</label>
      ) : (
        <span className={s.calcLabel}>{label}</span>
      )}
      {children}
      {hint && <span className={s.calcHint}>{hint}</span>}
    </div>
  )
}

export function NumberInput({
  id,
  value,
  onChange,
  placeholder,
  min,
  max,
  step = 'any',
}: {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  min?: number
  max?: number
  step?: number | 'any'
}) {
  return (
    <input
      id={id}
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step}
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
      className={s.calcInput}
    />
  )
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: 'text' | 'date' | 'search'
}) {
  return (
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
      className={s.calcInput}
    />
  )
}

export function TextArea({
  id,
  value,
  onChange,
  placeholder,
  rows = 5,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
}) {
  return (
    <textarea
      id={id}
      rows={rows}
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
      className={s.calcTextarea}
    />
  )
}

export function UnitToggle<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: readonly T[] | { value: T; label: string }[]
  onChange: (value: T) => void
  /** Accessible name, e.g. "Weight unit" */
  label: string
}) {
  const opts = (options as (T | { value: T; label: string })[]).map(o =>
    typeof o === 'string' ? { value: o, label: o } : o,
  )
  return (
    <div className={s.calcUnitToggle} role="group" aria-label={label}>
      {opts.map(o => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          className={`${s.calcUnitBtn} ${value === o.value ? s.calcUnitBtnActive : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** A number input with a unit toggle beside it (kg/lb, cm/in, °F/°C …). */
export function NumberWithUnit<T extends string>({
  id,
  value,
  onChange,
  unit,
  units,
  onUnitChange,
  placeholder,
  unitLabel = 'Unit',
}: {
  id: string
  value: string
  onChange: (value: string) => void
  unit: T
  units: readonly T[] | { value: T; label: string }[]
  onUnitChange: (unit: T) => void
  placeholder?: string
  unitLabel?: string
}) {
  return (
    <div className={s.calcRow}>
      <NumberInput id={id} value={value} onChange={onChange} placeholder={placeholder} min={0} />
      <UnitToggle value={unit} options={units} onChange={onUnitChange} label={unitLabel} />
    </div>
  )
}

export function Select<T extends string>({
  id,
  value,
  onChange,
  options,
}: {
  id: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <select id={id} value={value} onChange={e => onChange(e.target.value as T)} className={s.calcSelect}>
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

/** Radio-style option cards. Wrap in <Field label="…"> (without htmlFor). */
export function Choices<T extends string>({
  value,
  onChange,
  options,
  cols = 2,
}: {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string; description?: string }[]
  cols?: 1 | 2 | 3
}) {
  const colClass = cols === 1 ? s.choiceGrid1 : cols === 3 ? s.choiceGrid3 : ''
  return (
    <div className={`${s.choiceGrid} ${colClass}`}>
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`${s.choice} ${value === o.value ? s.choiceActive : ''}`}
          onClick={() => onChange(o.value)}
        >
          <span className={s.choiceLabel}>{o.label}</span>
          {o.description && <span className={s.choiceDesc}>{o.description}</span>}
        </button>
      ))}
    </div>
  )
}

/** Multi-select checkboxes. Wrap in <Field label="…"> (without htmlFor). */
export function Checkboxes<T extends string>({
  values,
  onChange,
  options,
}: {
  values: T[]
  onChange: (values: T[]) => void
  options: { value: T; label: string; description?: string }[]
}) {
  return (
    <div className={s.checkGrid}>
      {options.map(o => {
        const checked = values.includes(o.value)
        return (
          <label key={o.value} className={s.check}>
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onChange(checked ? values.filter(v => v !== o.value) : [...values, o.value])}
            />
            <span>
              {o.label}
              {o.description && <span className={s.checkDesc}>{o.description}</span>}
            </span>
          </label>
        )
      })}
    </div>
  )
}

/* ---------------------------------------------------------------- result */

/** The green result panel. Announced to screen readers when it appears. */
export function Result({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={s.calcResult} role="region" aria-live="polite" aria-label={title}>
      <div className={s.calcResultTitle}>{title}</div>
      {children}
    </div>
  )
}

/** The big headline number of a result. */
export function BigNumber({
  value,
  unit,
  sub,
  color,
}: {
  value: ReactNode
  unit?: ReactNode
  sub?: ReactNode
  color?: string
}) {
  return (
    <div className={s.calcResultMain}>
      <span className={s.calcResultValue} style={color ? { color } : undefined}>{value}</span>
      {unit && <span className={s.calcResultUnit}>{unit}</span>}
      {sub && <span className={s.calcResultSub}>{sub}</span>}
    </div>
  )
}

export function Stats({ items }: { items: { label: string; value: ReactNode; sub?: ReactNode }[] }) {
  return (
    <div className={s.stats}>
      {items.map(item => (
        <div key={item.label} className={s.stat}>
          <div className={s.statLabel}>{item.label}</div>
          <div className={s.statValue}>{item.value}</div>
          {item.sub && <div className={s.statSub}>{item.sub}</div>}
        </div>
      ))}
    </div>
  )
}

export type RiskLevel = 'none' | 'low' | 'moderate' | 'high' | 'critical'

const RISK_CLASS: Record<RiskLevel, string> = {
  none: s.riskNone,
  low: s.riskLow,
  moderate: s.riskModerate,
  high: s.riskHigh,
  critical: s.riskCritical,
}

const RISK_ICON: Record<RiskLevel, string> = {
  none: '✅',
  low: '🟢',
  moderate: '🟠',
  high: '🔴',
  critical: '🚨',
}

export const RISK_COLOR: Record<RiskLevel, string> = {
  none: '#1A6B4A',
  low: '#6E8C28',
  moderate: '#C4850A',
  high: '#B84034',
  critical: '#7A1F17',
}

/** Coloured banner stating a level (risk, urgency, normal/abnormal…). */
export function RiskBanner({ level, title, children }: { level: RiskLevel; title: ReactNode; children?: ReactNode }) {
  return (
    <div className={`${s.risk} ${RISK_CLASS[level]}`}>
      <span className={s.riskIcon} aria-hidden="true">{RISK_ICON[level]}</span>
      <div>
        <div className={s.riskTitle}>{title}</div>
        {children && <div className={s.riskBody}>{children}</div>}
      </div>
    </div>
  )
}

/** A segmented bar with the active segment highlighted. */
export function Scale({
  segments,
  active,
}: {
  segments: { label: string; color: string }[]
  /** Index of the highlighted segment */
  active: number
}) {
  return (
    <div className={s.scale} aria-hidden="true">
      <div className={s.scaleBar}>
        {segments.map((seg, i) => (
          <div
            key={seg.label}
            className={`${s.scaleSeg} ${i === active ? s.scaleSegOn : ''}`}
            style={{ background: seg.color, color: seg.color }}
          />
        ))}
      </div>
      <div className={s.scaleLabels}>
        {segments.map(seg => <span key={seg.label}>{seg.label}</span>)}
      </div>
    </div>
  )
}

/** A white box for advice text. Accepts paragraphs or lists as children. */
export function Advice({ children }: { children: ReactNode }) {
  return <div className={s.advice}>{children}</div>
}

export function Callout({ tone = 'info', children }: { tone?: 'info' | 'warn' | 'danger'; children: ReactNode }) {
  const toneClass = tone === 'warn' ? s.calloutWarn : tone === 'danger' ? s.calloutDanger : ''
  return <div className={`${s.callout} ${toneClass}`}>{children}</div>
}

export function DataTable({
  columns,
  rows,
  activeRow,
  stack = columns.length >= 3,
}: {
  columns: string[]
  rows: ReactNode[][]
  /** Index of a row to highlight */
  activeRow?: number
  /** On phones, show each row as a labeled card instead of a wide table. Defaults to on for 3+ columns. */
  stack?: boolean
}) {
  return (
    <div className={s.tableWrap}>
      <table className={`${s.table} ${stack ? s.tableStack : ''}`}>
        <thead>
          <tr>{columns.map(c => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i === activeRow ? s.tableRowActive : undefined}>
              {row.map((cell, j) => <td key={j} data-label={columns[j]}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Pill({ tone, children }: { tone?: 'green' | 'amber' | 'red'; children: ReactNode }) {
  const toneClass = tone === 'green' ? s.pillGreen : tone === 'amber' ? s.pillAmber : tone === 'red' ? s.pillRed : ''
  return <span className={`${s.pill} ${toneClass}`}>{children}</span>
}

export function Disclaimer({ children }: { children: ReactNode }) {
  return <p className={s.calcDisclaimer}>{children}</p>
}

export function ErrorText({ children }: { children: ReactNode }) {
  return <p className={s.calcError} role="alert">{children}</p>
}

/** Re-export the stylesheet for the odd custom element a tool needs. */
export { s as toolStyles }
