'use client'

import { useState } from 'react'
import {
  CalcForm, FieldGrid, Field, Choices, Result, Stats, Advice, Callout, DataTable,
  Disclaimer, ErrorText, toolStyles,
} from '../_components/ui'

/* ---------------------------------------------------------------- numbers */
// Teeth: AAHA 2019 Dental Care Guidelines for Dogs and Cats and the Veterinary Oral Health
// Council (VOHC): daily brushing is ideal; at least 3 times a week to make a difference.
const TEETH_PER_WEEK = 7
const TEETH_MIN_PER_WEEK = 3
// Coat, bath, nail and ear intervals: common veterinary and professional groomer practice.
// Every dog differs, so these are starting points.
const NAIL_TRIM = '3–4 weeks'
const NAIL_CHECK = '2 weeks'

type Coat = 'smooth' | 'double' | 'long' | 'curly' | 'wire'
type Ears = 'floppy' | 'upright'
type Face = 'regular' | 'flat'
type Lifestyle = 'city' | 'muddy' | 'swimmer'
type YesNo = 'yes' | 'no'
type Age = 'puppy' | 'adult' | 'senior'

const COATS: Record<Coat, {
  label: string
  description: string
  brushPerWeek: number
  brushShort: string
  /** Small line under the brushing figure in the summary */
  brushSub: string
  brushOften: string
  brushHow: string
  brushTool: string
  bathShort: string
  bathOften: string
  pro?: { often: string; how: string; tool: string }
}> = {
  smooth: {
    label: 'Smooth or short',
    description: 'Boxer, Dalmatian, Greyhound, Pit Bull',
    brushPerWeek: 1,
    brushShort: 'Weekly',
    brushSub: 'to lift loose hair',
    brushOften: 'Once a week',
    brushHow: 'Brush in the direction the hair grows to lift loose hair and spread the skin\'s natural oils.',
    brushTool: 'Rubber curry brush or bristle brush',
    bathShort: 'Every 6–8 weeks',
    bathOften: 'Every 6–8 weeks, or when dirty',
  },
  double: {
    label: 'Double coat',
    description: 'Husky, German Shepherd, Lab, Corgi',
    brushPerWeek: 3,
    brushShort: '2–3 times a week',
    brushSub: 'daily when shedding',
    brushOften: '2–3 times a week; daily in shedding season (spring and fall)',
    brushHow: 'Work in sections with an undercoat rake, then go over with a slicker. Never shave a double coat: it protects from heat and sun.',
    brushTool: 'Undercoat rake and slicker brush',
    bathShort: 'Every 6–12 weeks',
    bathOften: 'Every 6–12 weeks',
    pro: { often: 'Optional, in spring and fall', how: 'A de-shedding groom blows out loose undercoat that is hard to reach at home.', tool: 'Professional groomer' },
  },
  long: {
    label: 'Long and silky',
    description: 'Yorkie, Maltese, Shih Tzu, Cavalier',
    brushPerWeek: 7,
    brushShort: 'Daily',
    brushSub: 'down to the skin',
    brushOften: 'Daily',
    brushHow: 'Brush in layers down to the skin, then run a comb through. Mats start behind the ears, in the armpits and on the legs.',
    brushTool: 'Pin brush, slicker brush and metal comb',
    bathShort: 'Every 3–4 weeks',
    bathOften: 'Every 3–4 weeks',
    pro: { often: 'Every 6–8 weeks for a trim', how: 'A trim around the face, feet and rear keeps the coat clean. A shorter cut makes daily brushing easier.', tool: 'Professional groomer' },
  },
  curly: {
    label: 'Curly, low-shedding',
    description: 'Poodle, Bichon, Doodles',
    brushPerWeek: 4,
    brushShort: 'Every 1–2 days',
    brushSub: 'plus a groom every 4–6 weeks',
    brushOften: 'Every 1–2 days',
    brushHow: 'Line-brush down to the skin and check with a comb. Curly coats mat fast, and mats hide close to the skin.',
    brushTool: 'Slicker brush and metal comb',
    bathShort: 'Every 3–4 weeks',
    bathOften: 'Every 3–4 weeks',
    pro: { often: 'Every 4–6 weeks', how: 'A full clip plus a tidy of the face, feet and rear. The coat never stops growing.', tool: 'Professional groomer' },
  },
  wire: {
    label: 'Wire',
    description: 'Schnauzer, Border Terrier, wire-haired breeds',
    brushPerWeek: 1,
    brushShort: 'Weekly',
    brushSub: 'plus hand-stripping',
    brushOften: 'Once a week',
    brushHow: 'Brush with a slicker, then comb through. Clipping softens and dulls a wire coat over time.',
    brushTool: 'Slicker brush and comb',
    bathShort: 'Every 6–8 weeks',
    bathOften: 'Every 6–8 weeks, or when dirty',
    pro: { often: 'Hand-stripping a few times a year', how: 'Pulling out the dead coat by hand keeps it wiry and weatherproof. A groomer can do it or teach you.', tool: 'Groomer or stripping knife' },
  },
}

type Row = { task: string; often: string; how: string; tool: string }
type Task = { id: string; label: string; sessions: number; meta: string }

type Inputs = { coat: Coat; ears: Ears; face: Face; lifestyle: Lifestyle; pavement: YesNo; allergies: YesNo; age: Age }

function buildRoutine(i: Inputs): Row[] {
  const c = COATS[i.coat]
  const rows: Row[] = []
  const longHair = i.coat === 'long' || i.coat === 'curly'

  if (i.age === 'puppy') {
    rows.push({
      task: 'Handling practice',
      often: 'Daily, 2–3 minutes',
      how: 'Touch paws, ears, mouth and tail, then give a treat. Stop before your puppy wriggles. Add the brush, the clipper sound and the towel one step at a time.',
      tool: 'Treats and a soft brush',
    })
  }

  rows.push({
    task: 'Brushing',
    often: c.brushOften,
    how: c.brushHow + (i.allergies === 'yes' ? ' Brush gently: allergic skin is easily irritated.' : '') + (i.age === 'puppy' ? ' Keep sessions short and sweet.' : ''),
    tool: c.brushTool,
  })

  rows.push({
    task: 'Bath',
    often: i.allergies === 'yes'
      ? 'As your vet directs, often with a medicated shampoo'
      : i.age === 'puppy'
        ? `Only when needed while young (${c.bathShort.toLowerCase()} as an adult)`
        : c.bathOften,
    how: (i.allergies === 'yes'
      ? 'Brush out first, use the shampoo your vet recommends and leave it on as long as the label says, then rinse well and dry'
      : 'Brush out first, use a dog shampoo, rinse until the water runs clear and dry well')
      + (i.coat === 'double' ? ', right down to the skin.' : '.')
      + (i.lifestyle === 'muddy' ? ' Between baths, let mud dry and brush it out, or rinse just the legs and belly.' : '')
      + (i.age === 'senior' ? ' Use a non-slip mat and lukewarm water, and keep it short for stiff joints.' : ''),
    tool: i.allergies === 'yes' ? 'The shampoo your vet recommends, towels' : 'Dog shampoo, towels, a non-slip mat',
  })

  if (i.lifestyle === 'swimmer') {
    rows.push({
      task: 'Rinse after swimming',
      often: 'After every swim',
      how: 'Rinse off chlorine, salt or lake water with fresh water, then dry, paying attention to the ears and armpits.',
      tool: 'Hose or shower, towel',
    })
  }

  rows.push({
    task: 'Nails',
    often: i.pavement === 'yes'
      ? `Check every ${NAIL_CHECK}; trim only when they touch the floor`
      : `Trim every ${NAIL_TRIM}; check every ${NAIL_CHECK}`,
    how: 'Take a little at a time and stop before the pink quick. Clicking on hard floors means they are too long. Do not forget the dewclaws, which never wear down.'
      + (i.age === 'senior' ? ' Seniors walk less, so their nails often grow faster than they wear.' : ''),
    tool: 'Dog nail clippers or a grinder, plus styptic powder for nicks',
  })

  rows.push({
    task: 'Teeth',
    often: `Daily (at least ${TEETH_MIN_PER_WEEK} times a week)`,
    how: 'Lift the lip and brush the outside of the teeth in small circles, along the gum line. Use dog toothpaste only: human toothpaste can contain xylitol, which is toxic to dogs.'
      + (i.age === 'puppy' ? ' Start with a finger and a dab of toothpaste.' : '')
      + (i.age === 'senior' ? ' Bad breath, dropping food or chewing on one side can mean dental pain.' : '')
      + ' Your vet checks the teeth at every yearly visit.',
    tool: 'Soft dog toothbrush or finger brush, dog toothpaste',
  })

  const cleanEarsWeekly = i.ears === 'floppy' || i.lifestyle === 'swimmer'
  rows.push({
    task: 'Ears',
    often: cleanEarsWeekly ? 'Check and clean weekly' : 'Check weekly; clean only when dirty',
    how: 'Fill the canal with ear cleaner, massage the base of the ear, let your dog shake, then wipe the outer ear. Never push cotton swabs into the canal.'
      + (i.lifestyle === 'swimmer' ? ' Dry the ears after every swim.' : '')
      + (i.allergies === 'yes' ? ' Allergic dogs get ear infections easily: redness, a smell, head shaking or scratching mean a vet visit.' : ''),
    tool: 'Ear cleaner from your vet, cotton balls or gauze',
  })

  rows.push({
    task: 'Eyes and face',
    often: i.face === 'flat' || longHair ? 'Daily wipe' : 'Quick look daily; wipe when needed',
    how: i.face === 'flat'
      ? 'Wipe from the inner corner outward with a damp soft cloth, then clean and dry the skin folds on the face.'
      : longHair
        ? 'Wipe away tear stains and keep hair out of the eyes. A groomer can trim around them.'
        : 'Wipe away any crust from the inner corners. Redness, squinting or a lot of discharge need a vet.',
    tool: 'Soft cloth or cotton pads, warm water',
  })

  rows.push({
    task: 'Paws',
    often: i.lifestyle === 'muddy'
      ? 'After every muddy walk'
      : i.lifestyle === 'swimmer'
        ? 'After swims and walks'
        : 'After walks, every walk in winter',
    how: (i.lifestyle === 'city'
      ? 'Wipe off grit and road salt, and check the pads for cuts.'
      : 'Rinse or wipe, then dry well between the toes to prevent sore skin.')
      + (i.allergies === 'yes' ? ' Wiping paws after walks also removes pollen that can make itching worse.' : '')
      + (longHair ? ' Trim the hair between the pads every few weeks so your dog does not slip.' : ''),
    tool: 'Towel, paw washer cup, round-tip scissors',
  })

  rows.push({
    task: 'Lump and tick check',
    often: 'Monthly, plus a tick check after walks in grass or woods',
    how: 'Run your hands from nose to tail: lumps, sore spots, ticks, fleas, scabs or dry patches. Show your vet any new lump.'
      + (i.age === 'senior' ? ' Lumps are more common in older dogs: note the size and date of any new one.' : ''),
    tool: 'Your hands, a flea comb, a tick remover',
  })

  if (c.pro) rows.push({ task: 'Professional groom', often: c.pro.often, how: c.pro.how, tool: c.pro.tool })

  return rows
}

function buildWeek(i: Inputs): Task[] {
  const c = COATS[i.coat]
  const tasks: Task[] = []
  if (i.age === 'puppy') tasks.push({ id: 'handling', label: 'Handling practice (2–3 minutes)', sessions: 7, meta: 'daily' })
  tasks.push({ id: 'brush', label: 'Brush the coat', sessions: c.brushPerWeek, meta: c.brushPerWeek === 7 ? 'daily' : `${c.brushPerWeek}× this week` })
  tasks.push({ id: 'teeth', label: 'Brush teeth', sessions: TEETH_PER_WEEK, meta: `daily, at least ${TEETH_MIN_PER_WEEK}` })
  if (i.face === 'flat' || i.coat === 'long' || i.coat === 'curly') tasks.push({ id: 'eyes', label: 'Wipe eyes and face', sessions: 7, meta: 'daily' })
  if (i.lifestyle === 'muddy') tasks.push({ id: 'paws', label: 'Wash and dry paws after muddy walks', sessions: 7, meta: 'after walks' })
  if (i.lifestyle === 'swimmer') tasks.push({ id: 'swim', label: 'Rinse the coat and dry the ears after swims', sessions: 1, meta: 'after each swim' })
  tasks.push({ id: 'ears', label: i.ears === 'floppy' || i.lifestyle === 'swimmer' ? 'Check and clean the ears' : 'Check the ears', sessions: 1, meta: 'weekly' })
  tasks.push({ id: 'nails', label: 'Check the nails, trim if they click on the floor', sessions: 1, meta: `every ${NAIL_CHECK}` })
  tasks.push({ id: 'lumps', label: 'Nose-to-tail lump and tick check', sessions: 1, meta: 'monthly' })
  tasks.push({ id: 'bath', label: 'Bath, if one is due', sessions: 1, meta: i.allergies === 'yes' ? 'as your vet directs' : c.bathShort.toLowerCase() })
  return tasks
}

/** A row per task with one small checkbox per session this week. */
function WeekChecklist({
  tasks,
  done,
  onToggle,
}: {
  tasks: Task[]
  done: Record<string, boolean[]>
  onToggle: (id: string, session: number, sessions: number) => void
}) {
  return (
    <div className={toolStyles.checklist}>
      {tasks.map(t => {
        const marks = done[t.id] ?? []
        const complete = Array.from({ length: t.sessions }, (_, k) => marks[k] === true).every(Boolean)
        return (
          <div key={t.id} className={toolStyles.checklistItem} style={{ flexWrap: 'wrap', cursor: 'default' }}>
            <span className={complete ? toolStyles.checklistItemDone : undefined} style={{ flex: '1 1 200px' }}>
              {t.label}
              <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-light)' }}>{t.meta}</span>
            </span>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              {Array.from({ length: t.sessions }, (_, k) => (
                <input
                  key={k}
                  type="checkbox"
                  checked={marks[k] === true}
                  onChange={() => onToggle(t.id, k, t.sessions)}
                  aria-label={t.sessions === 1 ? `${t.label}: done` : `${t.label}: ${t.sessions === 7 ? 'day' : 'session'} ${k + 1} of ${t.sessions}`}
                  style={{ cursor: 'pointer' }}
                />
              ))}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default function Calculator() {
  const [coat, setCoat] = useState<Coat | ''>('')
  const [ears, setEars] = useState<Ears>('floppy')
  const [face, setFace] = useState<Face>('regular')
  const [lifestyle, setLifestyle] = useState<Lifestyle>('city')
  const [pavement, setPavement] = useState<YesNo>('no')
  const [allergies, setAllergies] = useState<YesNo>('no')
  const [age, setAge] = useState<Age>('adult')
  const [submitted, setSubmitted] = useState(false)
  const [done, setDone] = useState<Record<string, boolean[]>>({})

  const reset = () => { setSubmitted(false); setDone({}) }
  const valid = coat !== ''

  const inputs: Inputs | null = coat !== '' ? { coat, ears, face, lifestyle, pavement, allergies, age } : null
  const routine = submitted && inputs ? buildRoutine(inputs) : null
  const week = submitted && inputs ? buildWeek(inputs) : null

  const totalSessions = week ? week.reduce((n, t) => n + t.sessions, 0) : 0
  const doneSessions = week ? week.reduce((n, t) => n + (done[t.id] ?? []).slice(0, t.sessions).filter(Boolean).length, 0) : 0

  const toggle = (id: string, session: number, sessions: number) => {
    setDone(prev => {
      const marks = Array.from({ length: sessions }, (_, k) => prev[id]?.[k] === true)
      marks[session] = !marks[session]
      return { ...prev, [id]: marks }
    })
  }

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Build my grooming routine →">
        <FieldGrid>
          <Field label="Coat type" full>
            <Choices
              value={coat}
              onChange={v => { setCoat(v); reset() }}
              options={(Object.keys(COATS) as Coat[]).map(k => ({ value: k, label: COATS[k].label, description: COATS[k].description }))}
            />
          </Field>
          <Field label="Ears">
            <Choices
              value={ears}
              onChange={v => { setEars(v); reset() }}
              cols={1}
              options={[
                { value: 'floppy', label: 'Floppy', description: 'Hang down over the ear canal' },
                { value: 'upright', label: 'Upright', description: 'Stand up or fold at the tip' },
              ]}
            />
          </Field>
          <Field label="Face">
            <Choices
              value={face}
              onChange={v => { setFace(v); reset() }}
              cols={1}
              options={[
                { value: 'regular', label: 'Regular muzzle', description: 'Most breeds' },
                { value: 'flat', label: 'Flat-faced', description: 'Pug, Bulldog, Shih Tzu, Boxer' },
              ]}
            />
          </Field>
          <Field label="Lifestyle" full>
            <Choices
              value={lifestyle}
              onChange={v => { setLifestyle(v); reset() }}
              cols={3}
              options={[
                { value: 'city', label: 'Mostly indoors or city', description: 'Sidewalks and parks' },
                { value: 'muddy', label: 'Muddy outdoors', description: 'Fields, trails, farms' },
                { value: 'swimmer', label: 'Swimmer', description: 'Lakes, sea or pool' },
              ]}
            />
          </Field>
          <Field label="Nails worn down on pavement?">
            <Choices
              value={pavement}
              onChange={v => { setPavement(v); reset() }}
              options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]}
            />
          </Field>
          <Field label="Skin allergies?">
            <Choices
              value={allergies}
              onChange={v => { setAllergies(v); reset() }}
              options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]}
            />
          </Field>
          <Field label="Age" full>
            <Choices
              value={age}
              onChange={v => { setAge(v); reset() }}
              cols={3}
              options={[
                { value: 'puppy', label: 'Puppy', description: 'Under 1 year' },
                { value: 'adult', label: 'Adult', description: '1 year to senior' },
                { value: 'senior', label: 'Senior', description: 'About 7+ for big dogs, 10+ for small' },
              ]}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && !valid && <ErrorText>Choose your dog&apos;s coat type to build the routine.</ErrorText>}

      {routine && week && inputs && (
        <Result title="Your dog's grooming routine">
          <Stats
            items={[
              { label: 'Brushing', value: COATS[inputs.coat].brushShort, sub: COATS[inputs.coat].brushSub },
              {
                label: 'Bath',
                value: inputs.allergies === 'yes' ? 'Vet-directed' : inputs.age === 'puppy' ? 'When needed' : COATS[inputs.coat].bathShort,
                sub: inputs.allergies === 'yes' ? 'often a medicated shampoo' : inputs.age === 'puppy' ? 'with a puppy shampoo' : 'sooner if dirty',
              },
              { label: 'Nails', value: inputs.pavement === 'yes' ? 'When needed' : `Every ${NAIL_TRIM}`, sub: `check every ${NAIL_CHECK}` },
              { label: 'Teeth', value: 'Daily', sub: `at least ${TEETH_MIN_PER_WEEK} times a week` },
            ]}
          />

          <DataTable
            columns={['Task', 'How often', 'How', 'Tool']}
            rows={routine.map(r => [
              r.task,
              <span key="often" style={{ display: 'block', minWidth: 140 }}>{r.often}</span>,
              <span key="how" style={{ display: 'block', minWidth: 240, fontSize: 13 }}>{r.how}</span>,
              <span key="tool" style={{ display: 'block', minWidth: 140, fontSize: 13 }}>{r.tool}</span>,
            ])}
          />

          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', margin: '18px 0 0' }}>
            This week ({doneSessions} of {totalSessions} done)
          </p>
          <WeekChecklist tasks={week} done={done} onToggle={toggle} />

          {inputs.age === 'puppy' && (
            <Callout>
              <strong>Start small.</strong> Grooming a puppy is mostly about teaching it that being handled is pleasant. A few minutes a day with treats now saves years of wrestling at nail time.
            </Callout>
          )}
          {inputs.allergies === 'yes' && (
            <Callout tone="warn">
              <strong>Skin allergies change the routine.</strong> Bathing, shampoo and ear care should follow your vet&apos;s plan, which may include medicated products. Red skin, hair loss, a smell or constant licking mean a vet visit.
            </Callout>
          )}

          <Advice>
            <p><strong>Make grooming easy on both of you</strong></p>
            <ul>
              <li>Pick a calm time, like after a walk, and keep sessions short.</li>
              <li>Pair every step with treats or praise, and stop before your dog gets fed up.</li>
              <li>Work up to the hard parts, like feet and nails, a little at a time.</li>
              <li>Never pull at mats. Badly matted coats are kinder to clip off, ideally at a groomer.</li>
            </ul>
          </Advice>

          <Disclaimer>
            These are starting points based on common veterinary and groomer practice, and the AAHA dental guidelines for teeth. Every coat and skin is different, so your vet tailors the final plan, especially for skin, ear or dental problems.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
