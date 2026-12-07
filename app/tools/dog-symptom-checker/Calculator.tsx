'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, Choices, Checkboxes, Result, RiskBanner, Scale, Advice, Callout,
  DataTable, Pill, Disclaimer, ErrorText, RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import css from './Calculator.module.css'

/*
 * Rule-based triage, not an AI. Each ticked symptom (and each answer in step 2)
 * fires rules that give an urgency level and a reason; the result is the most
 * urgent level fired. The emergency triggers follow standard veterinary
 * first-aid and emergency triage guidance (Merck Veterinary Manual, AVMA pet
 * first aid, emergency and critical care practice). When in doubt the rules
 * escalate rather than reassure.
 */

// Seizures: a seizure lasting more than 5 minutes, or more than one in 24 hours,
// is an emergency (status epilepticus / cluster seizures).
const SEIZURE_MINUTES = 5
// Fever bands, rectal, from the Merck Veterinary Manual normal range (101.0–102.5°F)
// and standard emergency cut-offs.
const FEVER_F = '103.5°F (39.7°C)'
const HIGH_FEVER_F = '105°F (40.6°C)'
// Puppies under this age are treated as high risk for parvovirus and dehydration.
const PUPPY_MONTHS = 6
// Vomiting this many times in 24 hours means a vet visit the same day.
const VOMIT_MANY = 3
// Signs lasting longer than this many days deserve a vet visit even if mild.
const LONG_DAYS = 3

type SymptomId =
  | 'vomiting' | 'diarrhea' | 'bloodVomit' | 'bloodStool' | 'notEating' | 'retching' | 'belly'
  | 'cough' | 'breathing' | 'gums'
  | 'seizure' | 'collapse' | 'headTilt' | 'wobbly'
  | 'straining' | 'noUrine' | 'bloodUrine' | 'drinking'
  | 'itching' | 'hotSpot' | 'faceSwelling' | 'lump'
  | 'eye' | 'ear'
  | 'limp' | 'noWeight'
  | 'tired' | 'pain' | 'fever'
  | 'toxin' | 'trauma' | 'bleeding' | 'heat'

type Symptom = { label: string; short: string; causes: string }

const SYMPTOMS: Record<SymptomId, Symptom> = {
  vomiting: { label: 'Vomiting', short: 'Vomiting', causes: 'Eating something it should not have, a sudden food change, gut infections, pancreatitis, a swallowed object, or kidney or liver disease.' },
  diarrhea: { label: 'Diarrhea', short: 'Diarrhea', causes: 'Scavenging or a food change, stress, parasites such as giardia, viral or bacterial infections (including parvovirus in puppies), or inflammatory bowel disease.' },
  bloodVomit: { label: 'Blood in vomit (red, or like coffee grounds)', short: 'Blood in vomit', causes: 'A stomach ulcer (human painkillers are a common cause), a swallowed sharp object, a severe gut infection, rat bait poisoning or a clotting problem.' },
  bloodStool: { label: 'Blood in stool, or black, tarry stool', short: 'Blood in stool', causes: 'Colitis from stress or diet, parasites, a gut infection, hemorrhagic gastroenteritis, or parvovirus in puppies. Black, tarry stool means bleeding higher up in the gut.' },
  notEating: { label: 'Not eating', short: 'Not eating', causes: 'Nausea, dental pain, fever, stress or a change in routine, a swallowed object, or illness of the kidneys, liver or gut.' },
  retching: { label: 'Retching with nothing coming up', short: 'Retching with nothing coming up', causes: 'Bloat (gastric dilatation-volvulus), something stuck in the throat, or a cough that ends in a gag.' },
  belly: { label: 'Swollen or hard belly', short: 'Swollen or hard belly', causes: 'Bloat, bleeding or fluid in the belly, a blocked gut, or, when it grows slowly, hormone disease, liver or heart problems, pregnancy or weight gain.' },

  cough: { label: 'Coughing', short: 'Coughing', causes: 'Kennel cough and other airway infections, a collapsing windpipe in small breeds, heart disease, pneumonia, heartworm, or something inhaled.' },
  breathing: { label: 'Hard or fast breathing at rest', short: 'Hard or fast breathing at rest', causes: 'Fluid on the lungs from heart disease, pneumonia, heatstroke, pain, an airway blockage, bleeding into the chest, or anemia.' },
  gums: { label: 'Pale, blue or gray gums', short: 'Pale, blue or gray gums', causes: 'Shock, blood loss, severe anemia, a lack of oxygen from heart or lung problems, or poisoning.' },

  seizure: { label: 'Seizure (shaking, paddling, not responding)', short: 'Seizure', causes: 'Epilepsy, poisoning (xylitol, some rat and mouse baits, some mushrooms), low blood sugar, liver disease, heatstroke, or a problem in the brain.' },
  collapse: { label: 'Collapsed, or cannot stand', short: 'Collapse or unable to stand', causes: 'A heart rhythm problem, internal bleeding, low blood sugar, heatstroke, poisoning, a severe allergic reaction or a spinal injury.' },
  headTilt: { label: 'Head tilt or circling', short: 'Head tilt or circling', causes: 'Vestibular disease (common in older dogs and often improves), an inner or middle ear infection, or less often a problem in the brain.' },
  wobbly: { label: 'Wobbly or drunk-looking walk', short: 'Wobbly walking', causes: 'Vestibular disease, a spinal disc problem, poisoning (cannabis is a common one), low blood sugar, or weakness from illness.' },

  straining: { label: 'Straining to pee', short: 'Straining to pee', causes: 'A bladder infection, bladder stones, a blocked urethra (more common in males), prostate problems, or a bladder tumor in older dogs. Straining to poop can look similar.' },
  noUrine: { label: 'Little or no urine', short: 'Little or no urine', causes: 'Dehydration, a blocked urethra, or kidneys that are not making enough urine.' },
  bloodUrine: { label: 'Blood in urine', short: 'Blood in urine', causes: 'A bladder infection, bladder stones, prostate problems, rat bait poisoning or a bladder tumor.' },
  drinking: { label: 'Drinking much more than usual', short: 'Drinking much more', causes: 'Kidney disease, diabetes, Cushing\'s disease, a womb infection (pyometra) in unspayed females, liver disease, some medicines such as steroids, or hot weather.' },

  itching: { label: 'Itching, scratching or licking', short: 'Itching', causes: 'Fleas, environmental or food allergies, skin infections or mites.' },
  hotSpot: { label: 'Hot spot (red, wet, sore patch)', short: 'Hot spot', causes: 'A patch of skin infection set off by licking or scratching, often after fleas, allergies, a wet coat or an ear problem.' },
  faceSwelling: { label: 'Face swelling or hives', short: 'Face swelling or hives', causes: 'An allergic reaction to an insect sting or bite, a vaccine, a medicine or a food. Less often a tooth root abscess or a snake bite.' },
  lump: { label: 'New lump or bump', short: 'New lump', causes: 'Fatty lumps (lipomas), cysts, warts, an abscess, a vaccine reaction, or a tumor. Only a needle sample can tell them apart.' },

  eye: { label: 'Squinting or red eye', short: 'Squinting or red eye', causes: 'A scratch or ulcer on the eye, conjunctivitis, dry eye, something stuck in the eye, glaucoma or uveitis.' },
  ear: { label: 'Head shaking or ear scratching', short: 'Head shaking or ear scratching', causes: 'An ear infection (yeast or bacteria), allergies, ear mites, or a grass seed down the ear canal.' },

  limp: { label: 'Limping', short: 'Limping', causes: 'A sprain or strain, a torn nail or pad injury, a cruciate ligament tear, arthritis, or a growth problem in young dogs.' },
  noWeight: { label: 'Not putting weight on a leg', short: 'Not putting weight on a leg', causes: 'A fracture, a dislocation, a torn ligament, a deep paw wound or something stuck in the paw, or a bad sprain.' },

  tired: { label: 'Very tired, sleeping much more', short: 'Very tired', causes: 'Fever, pain, infection, anemia, heart disease, low thyroid or many other illnesses. Also heat or a big day out.' },
  pain: { label: 'Hiding, or pain when touched', short: 'Hiding or pain when touched', causes: 'Back or neck pain (often a disc problem), belly pain, an injury, arthritis or dental pain.' },
  fever: { label: `Fever, if measured (${FEVER_F} or more)`, short: 'Fever', causes: 'Infection, inflammation, an abscess, tick-borne disease, or a reaction to a vaccine.' },

  toxin: { label: 'May have eaten something toxic', short: 'May have eaten something toxic', causes: 'Common poisons include chocolate, xylitol, grapes and raisins, human painkillers, rat bait, cannabis and some plants. Damage can start before signs appear.' },
  trauma: { label: 'Hit by a car, or a fall', short: 'Hit by a car or a fall', causes: 'Even a dog that seems fine can have internal bleeding, a collapsed lung or a fracture that only shows hours later.' },
  bleeding: { label: 'Bleeding that will not stop', short: 'Bleeding that will not stop', causes: 'A deep cut, a torn nail, a nosebleed, or a clotting problem such as rat bait poisoning.' },
  heat: { label: 'Overheated on a hot day', short: 'Overheated', causes: 'Heatstroke happens when the body cannot shed heat: hot cars, exercise in warm weather, humid days and short-nosed breeds are the biggest risks.' },
}

const GROUPS: { label: string; items: SymptomId[] }[] = [
  { label: 'Digestive', items: ['vomiting', 'diarrhea', 'bloodVomit', 'bloodStool', 'notEating', 'retching', 'belly'] },
  { label: 'Breathing', items: ['cough', 'breathing', 'gums'] },
  { label: 'Brain and nerves', items: ['seizure', 'collapse', 'headTilt', 'wobbly'] },
  { label: 'Urinary', items: ['straining', 'noUrine', 'bloodUrine', 'drinking'] },
  { label: 'Skin', items: ['itching', 'hotSpot', 'faceSwelling', 'lump'] },
  { label: 'Eyes and ears', items: ['eye', 'ear'] },
  { label: 'Legs and movement', items: ['limp', 'noWeight'] },
  { label: 'General', items: ['tired', 'pain', 'fever'] },
  { label: 'Accidents and events', items: ['toxin', 'trauma', 'bleeding', 'heat'] },
]

type Age = 'puppy' | 'adult' | 'senior'
type Duration = 'day' | 'days' | 'long'
type Demeanor = 'bright' | 'quiet' | 'flat'
type VomitCount = 'few' | 'many' | 'water'
type SeizureType = 'single' | 'long' | 'unsure'
type Sex = 'male' | 'female'
type FeverLevel = 'fever' | 'high'

type Answers = {
  age: Age | ''
  duration: Duration | ''
  demeanor: Demeanor | ''
  vomit: VomitCount | ''
  seizure: SeizureType | ''
  sex: Sex | ''
  fever: FeverLevel | ''
}

const AGES: { value: Age; label: string; description: string }[] = [
  { value: 'puppy', label: 'Puppy', description: `Under ${PUPPY_MONTHS} months` },
  { value: 'adult', label: 'Adult', description: `${PUPPY_MONTHS} months to senior` },
  { value: 'senior', label: 'Senior', description: 'Small dogs 10+, large dogs 7+' },
]
const DURATIONS: { value: Duration; label: string }[] = [
  { value: 'day', label: 'Under 24 hours' },
  { value: 'days', label: '1 to 3 days' },
  { value: 'long', label: `More than ${LONG_DAYS} days` },
]
const DEMEANORS: { value: Demeanor; label: string; description: string }[] = [
  { value: 'bright', label: 'Normal and bright', description: 'Alert, interested, wags' },
  { value: 'quiet', label: 'Quieter than usual', description: 'Less playful, sleeps more' },
  { value: 'flat', label: 'Very lethargic', description: 'Flat, weak, hard to interest' },
]
const VOMITS: { value: VomitCount; label: string }[] = [
  { value: 'few', label: 'Once or twice' },
  { value: 'many', label: `${VOMIT_MANY} or more times in 24 hours` },
  { value: 'water', label: 'Cannot keep water down' },
]
const SEIZURES: { value: SeizureType; label: string; description: string }[] = [
  { value: 'single', label: 'One seizure, now back to normal', description: `Lasted under ${SEIZURE_MINUTES} minutes` },
  { value: 'long', label: 'Longer or more than one', description: `Over ${SEIZURE_MINUTES} minutes, 2+ in 24 hours, or not back to normal` },
  { value: 'unsure', label: 'Not sure', description: 'Did not see it all' },
]
const SEXES: { value: Sex; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
]
const FEVERS: { value: FeverLevel; label: string }[] = [
  { value: 'fever', label: '103.5–104.9°F (39.7–40.5°C)' },
  { value: 'high', label: `${HIGH_FEVER_F} or more` },
]

const LEVELS: RiskLevel[] = ['none', 'low', 'moderate', 'high', 'critical']

const LEVEL_INFO: Record<RiskLevel, { scale: string; pill: string; tone: 'green' | 'amber' | 'red'; title: string; body: string }> = {
  critical: {
    scale: 'Emergency',
    pill: 'Emergency',
    tone: 'red',
    title: 'Emergency: go to a vet now',
    body: 'Based on what you ticked, your dog needs to be seen right away. Go to your vet or the nearest emergency clinic now, and call on the way so they can get ready.',
  },
  high: {
    scale: 'Same day',
    pill: 'Same day',
    tone: 'red',
    title: 'Same day: call your vet today',
    body: 'Your dog should be seen today. Call your vet now. If they cannot fit you in today, or it is a night or weekend, go to an emergency clinic.',
  },
  moderate: {
    scale: '24–48 hours',
    pill: '24–48 h',
    tone: 'amber',
    title: 'Within 24–48 hours: book a vet visit',
    body: 'This needs a vet, but it does not look like an emergency right now. Book a visit for today or tomorrow and keep a close eye on your dog. If anything gets worse, call sooner.',
  },
  low: {
    scale: 'Routine visit',
    pill: 'Routine',
    tone: 'green',
    title: 'Book a routine vet visit',
    body: 'Nothing you ticked looks urgent, but it is worth having your vet take a look in the next week or so. Call sooner if things change.',
  },
  none: {
    scale: 'Watch at home',
    pill: 'Watch',
    tone: 'green',
    title: 'Watch at home for now',
    body: 'Nothing you ticked suggests your dog needs a vet right away. Watch closely for the next 24 hours. Call your vet if your dog gets worse, new signs appear, or it is not better within a day or two.',
  },
}

type Reason = { level: RiskLevel; text: string }

function triage(sel: SymptomId[], a: Answers): Reason[] {
  const out: Reason[] = []
  const add = (level: RiskLevel, text: string) => out.push({ level, text })
  const has = (id: SymptomId) => sel.includes(id)
  const puppy = a.age === 'puppy'
  const lethargic = a.demeanor === 'flat' || has('tired')
  const unwell = lethargic || a.demeanor === 'quiet'
  const gut = has('vomiting') || has('diarrhea') || has('bloodStool')

  // ---- Emergencies: any one of these means go now
  if (has('breathing')) add('critical', 'Hard or fast breathing at rest can mean your dog is short of oxygen.')
  if (has('gums')) add('critical', 'Pale, blue or gray gums are a sign of shock, blood loss or a lack of oxygen.')
  if (has('collapse')) add('critical', 'A dog that has collapsed or cannot stand always needs a vet straight away.')
  if (has('toxin')) add('critical', 'If your dog may have eaten something toxic, call a vet or a poison hotline now, before signs appear. Many poisons are far easier to treat early.')
  if (has('trauma')) add('critical', 'After being hit by a car or a fall, internal injuries can stay hidden for hours. Your dog needs a vet check now, even if it seems fine.')
  if (has('bleeding')) add('critical', 'Bleeding that does not stop with firm pressure needs a vet now.')
  if (has('bloodVomit')) add('critical', 'Vomiting blood, red or like coffee grounds, can mean a bleeding ulcer, poisoning or a clotting problem.')

  if (has('retching') && has('belly')) {
    add('critical', 'Retching with nothing coming up plus a swollen belly are the classic signs of bloat (GDV), which can kill within hours.')
  } else if (has('retching') && !has('cough')) {
    add('critical', 'Repeated retching with nothing coming up can be the first sign of bloat (GDV), especially in large, deep-chested dogs.')
  } else if (has('retching')) {
    add('high', 'Gagging after coughing is common with airway infections, but retching with nothing coming up can also be bloat. Go now if the belly swells or your dog is restless.')
  }
  if (has('belly') && !has('retching')) {
    if (a.duration === 'day' || unwell || has('pain')) add('critical', 'A belly that swells or turns hard quickly, or in a dog that seems unwell, can be bloat or internal bleeding.')
    else if (a.duration === 'days') add('high', 'A belly that has swollen over a few days can mean fluid, an organ problem or a blockage.')
    else add('moderate', 'A belly that has grown slowly over days or weeks needs a vet check to find out why.')
  }

  if (has('seizure')) {
    if (a.seizure === 'long') add('critical', `A seizure over ${SEIZURE_MINUTES} minutes, more than one in 24 hours, or a dog that is not back to normal is an emergency.`)
    else if (a.seizure === 'unsure') add('critical', 'If you are not sure how long the seizure lasted or how many there were, treat it as an emergency.')
    else if (puppy) add('critical', 'A seizure in a puppy can come from low blood sugar, poisoning or infection, and needs a vet now.')
    else add('high', 'A single short seizure with a full recovery needs a vet visit today, especially if it is the first one.')
  }

  if (has('straining')) {
    if (a.sex === 'male' && has('noUrine')) add('critical', 'A male dog straining with little or no urine coming out may have a blocked urethra. A blocked bladder is life-threatening within a day.')
    else if (a.sex === 'male') add('high', 'Male dogs that strain to pee can block with stones. If no urine comes out, go now.')
    else if (has('noUrine')) add('high', 'Straining with little or no urine needs a vet today. If nothing comes out at all, go now.')
    else add('moderate', 'Straining to pee in a female dog is most often a bladder infection, which needs treatment within a day or two.')
  }
  if (has('noUrine') && !has('straining')) add('high', 'Making little or no urine can mean dehydration or kidneys that are struggling.')

  if (has('heat')) {
    const heatSigns = has('breathing') || has('collapse') || has('vomiting') || has('diarrhea') || has('wobbly') || has('seizure') || has('gums') || has('fever') || unwell
    if (heatSigns) add('critical', 'Overheating plus the other signs you ticked points to heatstroke. Start cooling now and go to a vet.')
    else add('high', 'After overheating, cool your dog down now and call your vet. Heatstroke can damage organs even when a dog seems to recover.')
  }

  if (has('faceSwelling')) {
    if (has('breathing') || has('gums') || has('collapse') || has('vomiting') || has('diarrhea') || lethargic) {
      add('critical', 'Face swelling with breathing trouble, vomiting, weakness or pale gums can be a severe allergic reaction (anaphylaxis).')
    } else {
      add('high', 'Face swelling or hives is usually an allergic reaction. Call your vet now: it can get worse, and many vets will want to treat it today.')
    }
  }

  if (has('fever')) {
    if (a.fever === 'high') add('critical', `A temperature of ${HIGH_FEVER_F} or more is an emergency.`)
    else add('high', `A fever of ${FEVER_F} or more at rest needs a call to your vet today.`)
  }

  // ---- Digestive
  if (has('bloodStool')) {
    if (puppy) add('critical', 'Bloody diarrhea in a puppy can be parvovirus, which needs hospital care fast.')
    else if (lethargic) add('critical', 'Bloody diarrhea in a very tired or weak dog can lead to dangerous fluid loss.')
    else add('high', 'Blood in the stool, or black, tarry stool, should be seen by a vet today.')
  }
  if (has('vomiting')) {
    if (a.vomit === 'water') {
      if (lethargic || puppy) add('critical', 'A dog that cannot keep water down and is lethargic, or is a young puppy, can dehydrate fast and may have a blockage.')
      else add('high', 'Not keeping water down leads to dehydration quickly and can mean a blockage.')
    } else if (a.vomit === 'many') {
      add('high', `Vomiting ${VOMIT_MANY} or more times in 24 hours needs a vet today.`)
    } else if (a.duration === 'day') {
      add('none', 'One or two vomits in a dog that is otherwise bright often settle on their own.')
    } else {
      add('moderate', 'Vomiting that keeps coming back over more than a day should be checked within a day or two.')
    }
  }
  if (has('diarrhea')) {
    if (a.duration === 'day') add('none', 'Diarrhea for less than a day, in a bright dog that is drinking, often settles on its own.')
    else add('moderate', 'Diarrhea lasting more than a day should be checked within a day or two, sooner if your dog seems unwell.')
  }
  if (puppy && gut) {
    add(lethargic ? 'critical' : 'high', 'Puppies with vomiting or diarrhea dehydrate quickly and can have parvovirus, especially before their vaccines are complete.')
  }
  if (has('notEating')) {
    if (puppy) add('high', 'Puppies, especially small ones, can develop low blood sugar when they do not eat.')
    else if (a.duration === 'long') add('high', `Not eating for more than ${LONG_DAYS} days needs a vet today.`)
    else if (a.duration === 'days') add('moderate', 'Not eating for more than a day is worth a vet check in the next day or two.')
    else add('none', 'Skipping a meal or two is common in otherwise bright adult dogs.')
  }

  // ---- Breathing, brain, urinary
  if (has('cough')) {
    if (puppy) add('moderate', 'Coughing puppies are more at risk of pneumonia, so have the cough checked soon.')
    else if (a.age === 'senior') add('moderate', 'In older dogs a new cough can be a sign of heart or lung disease.')
    else if (a.duration === 'long') add('moderate', `A cough that has lasted more than ${LONG_DAYS} days should be checked.`)
    else if (a.duration === 'days') add('low', 'A mild cough in a bright dog is often kennel cough. Book a visit if it is not improving.')
    else add('none', 'A mild cough in a bright dog that is eating is often kennel cough and may settle with rest.')
  }
  if (has('headTilt')) add('high', 'A sudden head tilt, circling or loss of balance needs a vet today to look for an ear or brain cause.')
  if (has('wobbly')) add('high', 'A wobbly walk can come from the inner ear, the spine, poisoning or low blood sugar, and should be checked today.')
  if (has('bloodUrine')) add('moderate', 'Blood in the urine is most often a bladder infection or stones, which need a vet within a day or two.')
  if (has('drinking')) {
    if (has('vomiting') || has('notEating') || lethargic) {
      add('high', 'Drinking much more along with vomiting, not eating or tiredness can mean kidney disease, diabetes or, in unspayed females, a womb infection.')
    } else {
      add('low', 'Drinking much more than usual is worth a vet visit with blood and urine tests, but is rarely urgent on its own.')
    }
  }

  // ---- Skin, eyes, ears, legs, general
  if (has('itching')) {
    if (a.duration === 'day') add('none', 'Mild itching on its own is rarely urgent. Check for fleas and watch for sore or broken skin.')
    else add('low', 'Itching that keeps going needs a vet visit to find the cause, often fleas or allergies.')
  }
  if (has('hotSpot')) add('moderate', 'Hot spots spread fast and hurt. Most need clipping, cleaning and medicine from a vet within a day or two.')
  if (has('lump')) add('low', 'Most new lumps are harmless, but only a vet can tell. Book a visit, and go sooner if it grows fast, bleeds or is hot and painful.')
  if (has('eye')) add('high', 'Squinting or a red, painful eye can be an ulcer or glaucoma, which can get worse within hours.')
  if (has('ear')) add('moderate', 'Head shaking and ear scratching usually mean an ear infection, allergies or something in the ear. It hurts, so book a visit in the next day or two.')
  if (has('limp')) {
    if (a.duration === 'day') add('none', 'A mild limp in a dog that still uses the leg often improves with 24 to 48 hours of rest on a leash.')
    else add('moderate', 'A limp that lasts more than a day should be checked.')
  }
  if (has('noWeight')) add('high', 'Not putting any weight on a leg can mean a fracture, a dislocation or a torn ligament.')
  if (has('tired')) add('moderate', 'Being much more tired than usual is a sign your dog is unwell, even without other signs.')
  if (has('pain')) add('high', 'Crying out when touched, hiding or a hunched back usually means real pain.')

  // ---- How your dog seems, how long, age
  if (a.demeanor === 'flat') add('high', 'Your dog is very lethargic. A dog that is flat, weak or hard to interest should be seen today.')
  else if (a.demeanor === 'quiet') add('moderate', 'Your dog is quieter than usual, which means it is feeling unwell.')
  if (a.duration === 'long') add('low', `Signs that have lasted more than ${LONG_DAYS} days deserve a vet visit, even if they seem mild.`)
  if (puppy) add('low', 'Puppies can go downhill faster than adult dogs, so the rules err on the side of caution.')
  if (a.age === 'senior') add('low', 'In older dogs, mild signs are more often linked to an underlying illness, so a check-up is worthwhile.')

  // Most urgent first, without duplicates
  const unique = out.filter((r, i) => out.findIndex(o => o.text === r.text) === i)
  return unique.sort((x, y) => LEVELS.indexOf(y.level) - LEVELS.indexOf(x.level))
}

function vetSummary(sel: SymptomId[], a: Answers): string {
  const parts = sel.map(id => {
    if (id === 'vomiting' && a.vomit) return `vomiting (${VOMITS.find(v => v.value === a.vomit)!.label.toLowerCase()})`
    if (id === 'seizure' && a.seizure) return `seizure (${SEIZURES.find(v => v.value === a.seizure)!.label.toLowerCase()})`
    if (id === 'fever' && a.fever) return `fever of ${FEVERS.find(v => v.value === a.fever)!.label}`
    return SYMPTOMS[id].short.toLowerCase()
  })
  const sex = a.sex ? `${a.sex} ` : ''
  const who = a.age === 'puppy' ? `${sex}puppy under ${PUPPY_MONTHS} months` : `${a.age} ${sex}dog`
  const duration = DURATIONS.find(x => x.value === a.duration)?.label.toLowerCase() ?? ''
  const demeanor = DEMEANORS.find(x => x.value === a.demeanor)?.label.toLowerCase() ?? ''
  return `${who.charAt(0).toUpperCase()}${who.slice(1)}. Signs for ${duration}. Seems ${demeanor}. Signs: ${parts.join(', ')}.`
}

const EMPTY_ANSWERS: Answers = { age: '', duration: '', demeanor: '', vomit: '', seizure: '', sex: '', fever: '' }

export default function Calculator() {
  const [selected, setSelected] = useState<SymptomId[]>([])
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS)
  const [submitted, setSubmitted] = useState(false)
  const [copied, setCopied] = useState(false)

  const reset = () => {
    setSubmitted(false)
    setCopied(false)
  }
  const setAnswer = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers(prev => ({ ...prev, [key]: value }))
    reset()
  }
  const has = (id: SymptomId) => selected.includes(id)

  // Keep the symptoms in the order they appear on the page.
  const ordered = GROUPS.flatMap(g => g.items).filter(id => selected.includes(id))

  const missing: string[] = []
  if (!answers.age) missing.push('your dog\'s age')
  if (!answers.duration) missing.push('how long it has been going on')
  if (!answers.demeanor) missing.push('how your dog seems')
  if (has('vomiting') && !answers.vomit) missing.push('how often your dog vomited')
  if (has('seizure') && !answers.seizure) missing.push('what the seizure was like')
  if (has('straining') && !answers.sex) missing.push('whether your dog is male or female')
  if (has('fever') && !answers.fever) missing.push('how high the temperature was')

  const error = selected.length === 0
    ? 'Tick at least one sign in step 1.'
    : missing.length > 0
      ? `Answer the questions in step 2: ${missing.join(', ')}.`
      : null

  let result: null | { level: RiskLevel; reasons: Reason[]; summary: string } = null
  if (submitted && !error) {
    const reasons = triage(ordered, answers)
    const level = reasons.reduce<RiskLevel>((max, r) => (LEVELS.indexOf(r.level) > LEVELS.indexOf(max) ? r.level : max), 'none')
    result = { level, reasons, summary: vetSummary(ordered, answers) }
  }

  const copySummary = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const info = result ? LEVEL_INFO[result.level] : null
  const urgent = result ? LEVELS.indexOf(result.level) >= LEVELS.indexOf('high') : false

  return (
    <>
      <div className={css.top}>
        <Callout tone="danger">
          <strong>Go to an emergency vet now, without using this checker,</strong> if your dog is struggling to breathe, has collapsed, has blue, gray or very pale gums, has a seizure lasting more than {SEIZURE_MINUTES} minutes, is retching with nothing coming up and has a swollen belly, or may have eaten something poisonous.
        </Callout>
      </div>

      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check how urgent it is →">
        <div className={css.stepHead}>
          <span className={css.stepNum} aria-hidden="true">1</span>
          <span className={css.stepTitle}>What are you seeing?</span>
          <span className={css.stepHint}>Tick everything that applies.</span>
        </div>
        <div className={css.groups}>
          {GROUPS.map(group => (
            <div key={group.label} className={css.group}>
              <Field label={group.label}>
                <div className={css.oneCol}>
                  <Checkboxes
                    values={selected}
                    onChange={v => { setSelected(v); reset() }}
                    options={group.items.map(id => ({ value: id, label: SYMPTOMS[id].label }))}
                  />
                </div>
              </Field>
            </div>
          ))}
        </div>
        <p className={css.picked}>
          {selected.length === 0 ? 'No signs ticked yet.' : <><strong>{selected.length}</strong> {selected.length === 1 ? 'sign' : 'signs'} ticked.</>}
        </p>

        <hr className={css.divider} />

        <div className={css.stepHead}>
          <span className={css.stepNum} aria-hidden="true">2</span>
          <span className={css.stepTitle}>About your dog</span>
          <span className={css.stepHint}>These change how urgent the same sign is.</span>
        </div>
        <FieldGrid>
          <Field label="Age" full>
            <Choices value={answers.age} onChange={v => setAnswer('age', v)} options={AGES} cols={3} />
          </Field>
          <Field label="How long has this been going on?" full>
            <Choices value={answers.duration} onChange={v => setAnswer('duration', v)} options={DURATIONS} cols={3} />
          </Field>
          <Field label="How does your dog seem right now?" full>
            <Choices value={answers.demeanor} onChange={v => setAnswer('demeanor', v)} options={DEMEANORS} cols={3} />
          </Field>
          {has('vomiting') && (
            <Field label="How often has your dog vomited?" full>
              <Choices value={answers.vomit} onChange={v => setAnswer('vomit', v)} options={VOMITS} cols={3} />
            </Field>
          )}
          {has('seizure') && (
            <Field label="What was the seizure like?" full>
              <Choices value={answers.seizure} onChange={v => setAnswer('seizure', v)} options={SEIZURES} cols={3} />
            </Field>
          )}
          {has('straining') && (
            <Field label="Is your dog male or female?" full hint="Male dogs are much more likely to get a blocked urethra.">
              <Choices value={answers.sex} onChange={v => setAnswer('sex', v)} options={SEXES} />
            </Field>
          )}
          {has('fever') && (
            <Field label="How high was the temperature?" full hint={<>Rectal reading. Not sure? Use the <Link href="/tools/dog-temperature-checker">temperature checker</Link>.</>}>
              <Choices value={answers.fever} onChange={v => setAnswer('fever', v)} options={FEVERS} />
            </Field>
          )}
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {result && info && (
        <Result title="How urgent is it?">
          <RiskBanner level={result.level} title={info.title}>
            {info.body}
          </RiskBanner>
          <Scale
            segments={LEVELS.map(l => ({ label: LEVEL_INFO[l].scale, color: RISK_COLOR[l] }))}
            active={LEVELS.indexOf(result.level)}
          />

          <Callout tone="warn">
            <strong>This is not a diagnosis.</strong> The checker follows simple triage rules to suggest how quickly to act. It cannot examine your dog or know its history. If you are worried, if your dog gets worse, or if this does not match what you see, call your vet or an emergency clinic now, whatever this page says.
          </Callout>

          <Advice>
            <p><strong>Why this level</strong></p>
            <ul className={css.reasons}>
              {result.reasons.filter(r => r.level !== 'none' || LEVELS.indexOf(result.level) <= 1).map(r => (
                <li key={r.text}>
                  <Pill tone={LEVEL_INFO[r.level].tone}>{LEVEL_INFO[r.level].pill}</Pill>
                  <span>{r.text}</span>
                </li>
              ))}
            </ul>
          </Advice>

          <Advice>
            <p><strong>What to do while you wait</strong></p>
            <ul>
              {has('toxin') && (
                <li>
                  Call your vet, ASPCA Animal Poison Control <a href="tel:+18884264435">(888) 426-4435</a> or Pet Poison Helpline <a href="tel:+18557647661">(855) 764-7661</a> (both charge a fee). Do not make your dog vomit unless a vet tells you to. Keep the packaging. Look it up in our <Link href="/tools/toxic-foods-for-dogs">toxic foods list</Link>.
                </li>
              )}
              {has('bleeding') && <li>Press a clean cloth firmly on the wound and keep pressing. Add more layers on top rather than lifting it to look.</li>}
              {has('trauma') && <li>Move your dog as little as possible. Slide it onto a board or a blanket to carry it. A dog in pain may bite, so keep your face away.</li>}
              {has('heat') && <li>Cool your dog with cool, not ice-cold, water over the belly, armpits and paws, and a fan or open car windows. If you can take its temperature, stop cooling at 103°F (39.4°C). Go to the vet even if your dog seems better.</li>}
              {has('seizure') && <li>During a seizure, keep your hands away from the mouth, move furniture away and time it. Dogs cannot swallow their tongues.</li>}
              {result.level === 'critical' && <li>Call the clinic on the way so they are ready for you. If you can, have someone else drive.</li>}
              <li>Keep fresh water available.{has('vomiting') ? ' If your dog is vomiting, offer small amounts often instead of a full bowl.' : ''}</li>
              <li>Do not give medicine made for people. Ibuprofen (Advil, Motrin), naproxen (Aleve), acetaminophen (Tylenol) and aspirin can all poison dogs.</li>
              {(has('vomiting') || has('diarrhea')) && !urgent && (
                <li>Skip treats and rich food for now. Ask your vet before you hold back food, especially from a puppy, a toy breed or a dog with diabetes.</li>
              )}
              <li>Keep your dog quiet and comfortable, away from stairs, other pets and young children.</li>
              {!urgent && <li>Check again every few hours. If any sign gets worse or a new one appears, call your vet sooner.</li>}
            </ul>
          </Advice>

          <Advice>
            <p><strong>What to tell your vet</strong></p>
            <p className={css.summary}>{result.summary}</p>
            <div className={css.copyRow}>
              <button type="button" className={css.copyBtn} onClick={() => copySummary(result.summary)}>Copy this summary</button>
              {copied && <span className={css.copied}>Copied</span>}
            </div>
            <ul>
              <li>When it started, and whether it is getting better or worse.</li>
              <li>When your dog last ate, drank, peed and pooped.</li>
              {(has('vomiting') || has('diarrhea') || has('bloodStool') || has('bloodVomit')) && <li>How many times, and what it looks like. A photo helps.</li>}
              {has('seizure') && <li>How long the seizure lasted and what your dog did. A video helps if you can take one safely.</li>}
              {has('toxin') && <li>What your dog ate, how much and when. Bring the packaging.</li>}
              {(has('straining') || has('noUrine')) && <li>When your dog last passed urine and how much came out.</li>}
              {answers.age === 'puppy' && <li>Which vaccines your puppy has had, and when.</li>}
              <li>Any medicines or supplements your dog takes, and any it might have got into.</li>
              <li>The temperature and breathing rate, if you can measure them safely.</li>
            </ul>
          </Advice>

          <DataTable
            columns={['Sign', 'Common causes (not a diagnosis)']}
            rows={ordered.map(id => [SYMPTOMS[id].short, SYMPTOMS[id].causes])}
          />

          <Callout>
            <strong>Check more at home:</strong> take your dog&apos;s temperature with the <Link href="/tools/dog-temperature-checker">temperature checker</Link>, count breaths with the <Link href="/tools/dog-breathing-rate-checker">breathing rate checker</Link>, or look up a food in the <Link href="/tools/toxic-foods-for-dogs">toxic foods list</Link>.
          </Callout>

          <Disclaimer>
            This symptom checker uses fixed rules based on common veterinary triage guidance. It is not a diagnosis, it does not replace a vet exam, and it can be wrong for your dog. If your dog seems very unwell or you are worried, call your vet or go to an emergency clinic, whatever the result says.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
