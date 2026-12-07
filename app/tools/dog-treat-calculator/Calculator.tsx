'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Select, Result, BigNumber, Stats,
  Advice, Callout, DataTable, Disclaimer, ErrorText, toolStyles as s,
} from '../_components/ui'
import { toKg, parsePositive, parseNonNegative, restingKcal, formatWeight, type WeightUnit } from '@/lib/tools-units'
import { LIFE_STAGE_FACTOR } from '@/lib/feeding'

// ── Daily calories ─────────────────────────────────────────────────────────
// Daily calories = RER × factor, RER = 70 × kg^0.75. The factors are the usual
// maintenance multipliers in veterinary nutrition references (NRC 2006, WSAVA
// and AAHA guidance). The neutered adult factor comes from lib/feeding.ts so
// this tool agrees with the Dog Food Calculator for a typical pet. The food
// calculator's senior and puppy factors are combined with an activity level,
// so this tool keeps its own single factor for those.
type Stage = 'neutered' | 'intact' | 'inactive' | 'active' | 'working' | 'puppyYoung' | 'puppyOlder' | 'senior' | 'diet'

const STAGES: Record<Stage, { label: string; factor: number }> = {
  neutered: { label: 'Adult, spayed or neutered', factor: LIFE_STAGE_FACTOR.adult }, // 1.6
  intact: { label: 'Adult, not spayed or neutered', factor: 1.8 },
  inactive: { label: 'Adult, inactive or gains weight easily', factor: 1.3 }, // middle of 1.2–1.4
  active: { label: 'Adult, very active', factor: 2.0 },
  working: { label: 'Working dog (herding, sledding, hunting)', factor: 3.0 },
  puppyYoung: { label: 'Puppy under 4 months', factor: 3.0 },
  puppyOlder: { label: 'Puppy 4 to 12 months', factor: 2.0 },
  senior: { label: 'Senior', factor: 1.4 },
  diet: { label: 'On a weight-loss diet', factor: 1.0 }, // 1.0 × RER at the goal weight
}

// The 10% rule (WSAVA and AAHA nutrition guidance): treats and extras make up
// no more than 10% of the day's calories, so the balanced food stays at 90%+.
const TREAT_SHARE = 0.1

const TBSP_PER_CUP = 16

// ── Treat presets ──────────────────────────────────────────────────────────
// Typical calories for generic treats (no brands). Packaged treats vary a lot,
// so the kcal field stays editable. Whole foods: approximate USDA FoodData
// Central values for the stated serving.
type TreatId =
  | 'training' | 'smallBiscuit' | 'largeBiscuit' | 'dental' | 'bully' | 'peanutButter'
  | 'cheddar' | 'carrot' | 'apple' | 'blueberries' | 'chicken' | 'custom'

const TREATS: Record<TreatId, { label: string; kcal: number | null; one: string; many: string; perServing?: number }> = {
  training: { label: 'Tiny training treat', kcal: 3, one: 'treat', many: 'treats' },
  smallBiscuit: { label: 'Small biscuit', kcal: 20, one: 'biscuit', many: 'biscuits' },
  largeBiscuit: { label: 'Large biscuit', kcal: 60, one: 'biscuit', many: 'biscuits' },
  dental: { label: 'Dental chew, medium', kcal: 70, one: 'chew', many: 'chews' },
  bully: { label: 'Bully stick, per inch', kcal: 15, one: 'inch', many: 'inches' },
  peanutButter: { label: 'Peanut butter, 1 tbsp', kcal: 95, one: 'tbsp', many: 'tbsp' },
  cheddar: { label: 'Cheddar cheese, 1 oz', kcal: 115, one: 'oz', many: 'oz' },
  carrot: { label: 'Baby carrot', kcal: 4, one: 'carrot', many: 'carrots' },
  apple: { label: 'Apple slice, no seeds', kcal: 12, one: 'slice', many: 'slices' },
  blueberries: { label: 'Blueberries, 10 berries', kcal: 8, one: 'berry', many: 'berries', perServing: 10 },
  chicken: { label: 'Plain cooked chicken, 1 oz', kcal: 47, one: 'oz', many: 'oz' },
  custom: { label: 'Custom treat', kcal: null, one: 'treat', many: 'treats' },
}

const PRESET_IDS = (Object.keys(TREATS) as TreatId[]).filter(id => id !== 'custom')
const MAX_ROWS = 3

type Row = { id: number; treat: TreatId; kcal: string; count: string }

const QUARTERS = ['', '¼', '½', '¾']
/** 0.6 → "½", 1.4 → "1", 3.7 → "3½", 14.2 → "14": always rounded down so the budget is not exceeded. */
function fitText(n: number): string {
  if (n >= 10) return String(Math.floor(n))
  if (n >= 1) {
    const halves = Math.floor(n * 2)
    return `${Math.floor(halves / 2)}${halves % 2 ? '½' : ''}`
  }
  const quarters = Math.floor(n * 4)
  return quarters === 0 ? 'under ¼' : QUARTERS[quarters]
}

const round5 = (n: number) => Math.round(n / 5) * 5

/** Tablespoons to the nearest half: 1.6 → "1½ tablespoons" */
function tbspText(n: number): string {
  const halves = Math.round(n * 2)
  if (halves === 0) return 'less than half a tablespoon'
  if (halves === 1) return 'half a tablespoon'
  const whole = Math.floor(halves / 2)
  return `${whole}${halves % 2 ? '½' : ''} tablespoon${halves === 2 ? '' : 's'}`
}

const linkStyle: CSSProperties = { color: 'var(--green)', fontWeight: 600, textDecoration: 'underline' }
function ToolLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} style={linkStyle}>{children}</Link>
}

/** Horizontal bar: treats given against the budget, with the overflow in red. */
function BudgetBar({ used, budget }: { used: number; budget: number }) {
  const max = Math.max(used, budget) * 1.15
  const usedPct = (used / max) * 100
  const budgetPct = (budget / max) * 100
  const over = used > budget
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13, color: 'var(--ink-mid)' }}>
        <span>Your treats: <strong style={{ color: 'var(--ink)' }}>{used} kcal</strong> ({Math.round((used / budget) * 100)}% of the budget)</span>
        <strong style={{ color: over ? 'var(--red)' : 'var(--green)', whiteSpace: 'nowrap' }}>
          {over ? `${used - budget} kcal over` : `${budget - used} kcal left`}
        </strong>
      </div>
      <div
        role="img"
        aria-label={over ? `Treats are ${used - budget} kcal over the ${budget} kcal budget` : `Treats use ${used} of the ${budget} kcal budget`}
        style={{ position: 'relative', height: 14, marginTop: 6, background: 'white', border: '1px solid var(--border)', borderRadius: 99, overflow: 'hidden' }}
      >
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(usedPct, budgetPct)}%`, background: 'var(--green-mid)' }} />
        {over && (
          <div style={{ position: 'absolute', left: `${budgetPct}%`, top: 0, bottom: 0, width: `${usedPct - budgetPct}%`, background: 'var(--red)' }} />
        )}
        <div style={{ position: 'absolute', left: `${budgetPct}%`, top: 0, bottom: 0, width: 2, marginLeft: -1, background: 'var(--ink)' }} />
      </div>
      <div style={{ position: 'relative', height: 18, fontSize: 11, color: 'var(--ink-light)' }} aria-hidden="true">
        <span style={{ position: 'absolute', left: `${budgetPct}%`, transform: 'translateX(-50%)', whiteSpace: 'nowrap', top: 3 }}>
          Budget: {budget} kcal
        </span>
      </div>
    </div>
  )
}

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [unit, setUnit] = useState<WeightUnit>('lb')
  const [stage, setStage] = useState<Stage>('neutered')
  const [rows, setRows] = useState<Row[]>([{ id: 1, treat: 'smallBiscuit', kcal: '20', count: '' }])
  const [nextId, setNextId] = useState(2)
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const updateRow = (id: number, patch: Partial<Row>) => {
    setRows(prev => prev.map(r => (r.id === id ? { ...r, ...patch } : r)))
    reset()
  }
  const pickTreat = (id: number, treat: TreatId) => {
    const kcal = TREATS[treat].kcal
    updateRow(id, { treat, kcal: kcal === null ? '' : String(kcal) })
  }
  const addRow = () => {
    setRows(prev => [...prev, { id: nextId, treat: 'training', kcal: '3', count: '' }])
    setNextId(n => n + 1)
    reset()
  }
  const removeRow = (id: number) => {
    setRows(prev => prev.filter(r => r.id !== id))
    reset()
  }

  const w = parsePositive(weight)
  const kg = w !== null ? toKg(w, unit) : null

  // Rows with no count are ignored; a row with a count needs valid calories.
  const filled = rows.filter(r => r.count.trim() !== '')
  const parsed = filled.map(r => ({ row: r, kcal: parsePositive(r.kcal), count: parseNonNegative(r.count) }))

  let error: string | null = null
  if (kg === null || kg > 120) error = `Enter your dog's ${stage === 'diet' ? 'goal weight' : 'weight'} (up to 265 lb or 120 kg).`
  else if (parsed.some(p => p.count === null || p.count > 500)) error = 'Enter how many of each treat as a number, or leave it blank.'
  else if (parsed.some(p => p.kcal === null || p.kcal > 2000)) error = 'Enter the calories for each treat you counted. They are on the pack, usually as kcal per treat.'

  let result: null | {
    daily: number
    budget: number
    used: number | null
    lines: { label: string; count: number; kcal: number }[]
  } = null

  if (submitted && !error && kg !== null) {
    const daily = round5(restingKcal(kg) * STAGES[stage].factor)
    const budget = Math.round(daily * TREAT_SHARE)
    const lines = parsed
      .filter(p => p.kcal !== null && p.count !== null && p.count > 0)
      .map(p => ({
        label: TREATS[p.row.treat].label,
        count: p.count as number,
        kcal: (p.kcal as number) * (p.count as number),
      }))
    const used = lines.length > 0 ? Math.round(lines.reduce((sum, l) => sum + l.kcal, 0)) : null
    result = { daily, budget, used, lines }
  }

  const trim = result && result.used !== null ? Math.min(result.used, result.budget) : null

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Work out the treat budget →">
        <FieldGrid>
          <Field
            label={stage === 'diet' ? 'Goal weight' : 'Dog\'s weight'}
            htmlFor="treat-weight"
            hint={stage === 'diet' ? 'On a diet, calories are set from the goal weight, not today\'s weight.' : undefined}
          >
            <NumberWithUnit
              id="treat-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={unit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setUnit(u); reset() }}
              placeholder={unit === 'kg' ? 'e.g. 14' : 'e.g. 30'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field label="Life stage and lifestyle" htmlFor="treat-stage">
            <Select
              id="treat-stage"
              value={stage}
              onChange={v => { setStage(v); reset() }}
              options={(Object.keys(STAGES) as Stage[]).map(k => ({ value: k, label: STAGES[k].label }))}
            />
          </Field>
        </FieldGrid>

        <div style={{ marginTop: 18, marginBottom: 6 }}>
          <span className={s.calcLabel}>Treats you give in a day (optional)</span>
          <p className={s.calcHint} style={{ marginTop: 2 }}>Pick a treat, check the calories against the pack and enter how many your dog gets.</p>
        </div>
        {rows.map((row, i) => (
          <div key={row.id} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', marginBottom: 10, background: 'white' }}>
            <FieldGrid cols={3}>
              <Field label={`Treat ${i + 1}`} htmlFor={`treat-${row.id}-type`}>
                <Select
                  id={`treat-${row.id}-type`}
                  value={row.treat}
                  onChange={v => pickTreat(row.id, v)}
                  options={(Object.keys(TREATS) as TreatId[]).map(k => ({ value: k, label: TREATS[k].label }))}
                />
              </Field>
              <Field label="Calories each" htmlFor={`treat-${row.id}-kcal`}>
                <NumberInput id={`treat-${row.id}-kcal`} value={row.kcal} onChange={v => updateRow(row.id, { kcal: v })} placeholder="kcal" min={0} />
              </Field>
              <Field label="How many a day" htmlFor={`treat-${row.id}-count`}>
                <NumberInput id={`treat-${row.id}-count`} value={row.count} onChange={v => updateRow(row.id, { count: v })} placeholder="e.g. 2" min={0} />
              </Field>
            </FieldGrid>
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => removeRow(row.id)}
                style={{ marginTop: 8, background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: 13, color: 'var(--ink-mid)', textDecoration: 'underline' }}
              >
                Remove treat {i + 1}
              </button>
            )}
          </div>
        ))}
        {rows.length < MAX_ROWS && (
          <button
            type="button"
            className={`${s.calcBtn} ${s.calcBtnSecondary}`}
            onClick={addRow}
            style={{ marginBottom: 14, padding: '10px 20px' }}
          >
            + Add another treat
          </button>
        )}
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {result && kg !== null && (
        <Result title="Your dog's treat budget">
          <BigNumber
            value={result.budget}
            unit="kcal of treats a day"
            sub={`10% of about ${result.daily.toLocaleString('en-US')} kcal a day for ${formatWeight(kg, unit)}`}
          />
          <Stats
            items={[
              { label: 'Daily calories', value: `${result.daily.toLocaleString('en-US')} kcal`, sub: STAGES[stage].label.toLowerCase() },
              { label: 'Treat budget', value: `${result.budget} kcal`, sub: '10% of the day' },
              { label: 'Meals', value: `${(result.daily - result.budget).toLocaleString('en-US')} kcal`, sub: 'at least 90% of the day' },
            ]}
          />

          {result.used !== null && (
            <>
              <BudgetBar used={result.used} budget={result.budget} />
              <DataTable
                columns={['Treat', 'How many', 'Calories']}
                rows={[
                  ...result.lines.map(l => [l.label, String(l.count), `${Math.round(l.kcal)} kcal`]),
                  ['Total', '', `${result.used} kcal`],
                ]}
              />
              {result.used > result.budget ? (
                <Callout tone="warn">
                  <strong>Treats are {result.used - result.budget} kcal over budget.</strong> Trimming meals further would leave your dog short of the nutrients its food provides, so cut the treats instead: give fewer, break them into smaller pieces or swap some for baby carrots or blueberries. Once treats fit, cut meals by {result.budget} kcal ({Math.round((result.budget / result.daily) * 100)}% of the day).
                </Callout>
              ) : trim !== null && trim > 0 ? (
                <Callout>
                  <strong>Trim meals by about {trim} kcal a day</strong> ({Math.round((trim / result.daily) * 100)}% of the day) so the total stays on target. That is roughly {tbspText((TBSP_PER_CUP * trim) / result.daily)} less for every cup of food your dog gets now.
                </Callout>
              ) : null}
            </>
          )}

          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', marginTop: 16 }}>What {result.budget} kcal of treats looks like</p>
          <DataTable
            columns={['Treat', 'Calories each', 'Fits in the budget']}
            rows={PRESET_IDS.map(id => {
              const t = TREATS[id]
              const n = (result.budget / (t.kcal as number)) * (t.perServing ?? 1)
              const shown = fitText(n)
              const word = n < 1 || shown === '1' ? t.one : t.many
              return [t.label, `${t.kcal} kcal`, `${shown} ${word}`]
            })}
          />

          <Advice>
            <p><strong>Getting more out of the budget</strong></p>
            <ul>
              <li>Dogs care about how often they get a reward, not how big it is. Break biscuits into pea-sized pieces for training.</li>
              <li>Count part of the day&apos;s kibble as training treats. It comes out of the meal, not on top of it.</li>
              <li>Check peanut butter for xylitol before you use it: the <ToolLink href="/tools/peanut-butter-safety-checker">Peanut Butter Safety Checker</ToolLink> reads the label for you.</li>
              <li>Fruit is fine in small amounts, but never grapes or raisins. See the <ToolLink href="/tools/toxic-foods-for-dogs">Toxic Foods List</ToolLink>.</li>
              <li>Need the meal amount in cups? The <ToolLink href="/dog-food-calculator">Dog Food Calculator</ToolLink> works it out. Dog on a diet? Use the <ToolLink href="/tools/dog-weight-loss-calculator">Dog Weight Loss Planner</ToolLink>.</li>
            </ul>
          </Advice>

          <Disclaimer>
            Daily calories are an estimate from your dog&apos;s weight and life stage, and real needs can differ by 20% or more. Treat calories vary by product, so check the pack. If your dog is gaining or losing weight it should not, adjust with your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
