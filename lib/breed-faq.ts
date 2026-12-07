/**
 * The FAQ at the end of every breed guide (/dogs/<breed>): short answers to the
 * questions people search about a breed ("are huskies easy to train", "how much
 * exercise does a golden retriever need"), built from the breed's own ratings in the
 * breeds table.
 *
 * Every answer has its own wording and tip for each band of the rating (high, middle,
 * low), plus sentences that only appear when another rating calls for them (food vs
 * praise motivation, independence, size, how common a problem is in the breed). Two
 * breeds only read alike when their ratings are alike.
 *
 * House rules: no em dashes, force-free advice only, and every figure is one of our
 * own 0 to 100 ratings (the ones on the guide) and is called ours, never a study.
 */

export interface BreedFaqInput {
  slug: string
  name: string
  weight_range: string | null
  score_trainability: number | null
  score_independence: number | null
  score_beginner_friendly: number | null
  score_energy: number | null
  score_sociability: number | null
  drive_food: number | null
  drive_praise: number | null
  trait_patience: number | null
  trait_playfulness: number | null
  trait_affectionate: number | null
  trait_prey_drive: number | null
  trait_guarding_instinct: number | null
  daily_exercise_minutes: number | null
  max_alone_hours: number | null
  good_with_kids: string | null
  good_with_dogs: string | null
}

export interface BreedFaqItem {
  question: string
  answer: string
  tip: string
  /** An in-page link to the guide's section that goes deeper (a tab or a problem). */
  link?: { href: string; label: string }
}

/** The same rating for every breed in the guides, to say where this breed stands. */
export interface BreedScorePool {
  trainability: number[]
  beginnerFriendly: number[]
}

/** Problem slug → how common it is in this breed ('very-common', 'common', …). */
export type BreedProblemFrequencies = Record<string, string | null | undefined>

// ── Names ────────────────────────────────────────────────────────────────────

/** Plurals that adding an "s" gets wrong. */
const PLURALS: Record<string, string> = {
  'belgian-malinois': 'Belgian Malinois',
  'bichon-frise': 'Bichon Frises',
  havanese: 'Havanese',
  keeshond: 'Keeshonden',
  'lagotto-romagnolo': 'Lagotti Romagnoli',
  lowchen: 'Löwchen',
  maltese: 'Maltese',
  xoloitzcuintli: 'Xolos',
}

export function breedPlural(slug: string, name: string): string {
  if (PLURALS[slug]) return PLURALS[slug]
  if (/[^aeiou]y$/i.test(name)) return `${name.slice(0, -1)}ies` // Siberian Husky → Huskies
  if (/(s|x|z|ch|sh)$/i.test(name)) return `${name}es`
  return `${name}s`
}

function an(word: string): string {
  return /^[aeiou]/i.test(word) ? 'an' : 'a'
}

function joinWords(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

/** 45 → "45 minutes", 90 → "an hour and a half", 120 → "two hours". */
function duration(min: number): string {
  if (min === 60) return 'an hour'
  if (min === 90) return 'an hour and a half'
  const hours = ['', '', 'two', 'three', 'four']
  if (min % 60 === 0 && hours[min / 60]) return `${hours[min / 60]} hours`
  return `${min} minutes`
}

/** "55–75 lbs" → 75 */
function topWeight(range: string | null): number | null {
  const nums = String(range ?? '').match(/\d+(\.\d+)?/g)
  return nums ? Number(nums[nums.length - 1]) : null
}

const FREQUENCY_WORDS: Record<string, string> = { 'very-common': 'very common', common: 'common' }

/** "very common" / "common" when the problem is frequent in the breed, else null. */
function frequent(problems: BreedProblemFrequencies, slug: string): string | null {
  return FREQUENCY_WORDS[problems[slug] ?? ''] ?? null
}

/** Where a rating stands among all the breeds in the guides, or null without the pool. */
function standing(value: number, pool: number[]): string | null {
  const n = pool.length
  if (n < 20) return null
  const above = pool.filter((v) => v > value).length
  const below = pool.filter((v) => v < value).length
  const of = `of the ${n} breeds we cover`
  if (above < 10) return `among the 10 highest ${of}`
  if (below < 10) return `among the 10 lowest ${of}`
  if (above < n / 4) return `in the top quarter ${of}`
  if (below < n / 4) return `in the bottom quarter ${of}`
  if (above < below) return `in the upper half ${of}`
  if (below < above) return `in the lower half ${of}`
  return `right in the middle ${of}`
}

// ── "Good with kids / other dogs" labels ─────────────────────────────────────
// The table holds short free-text labels ("Good with older children", "Low — dog
// aggression risk"); each one falls into a group with its own answer.

type KidsGroup = 'excellent' | 'good' | 'older' | 'family' | 'caution'

function kidsGroup(label: string | null): KidsGroup | null {
  const l = (label ?? '').toLowerCase()
  if (!l) return null
  if (l.includes('stranger')) return 'family'
  if (l.includes('caution') || l.includes('bite')) return 'caution'
  if (l.includes('older') || l.includes('gentle')) return 'older'
  if (l.startsWith('excellent')) return 'excellent'
  if (l.startsWith('good')) return 'good'
  return null
}

type DogsGroup = 'very-good' | 'good' | 'social' | 'sighthound' | 'prey' | 'mixed' | 'risk'

function dogsGroup(label: string | null): DogsGroup | null {
  const l = (label ?? '').toLowerCase()
  if (!l) return null
  if (l.includes('sight')) return 'sighthound'
  if (l.includes('prey')) return 'prey'
  if (l.includes('aggress') || l.includes('reactive') || l.startsWith('low')) return 'risk'
  if (l.includes('socialis') || l.includes('socializ')) return 'social'
  if (l.startsWith('excellent') || l.startsWith('very good')) return 'very-good'
  if (l.startsWith('good')) return 'good'
  if (l.startsWith('moderate') || l.startsWith('variable')) return 'mixed'
  return null
}

// ── Answers ──────────────────────────────────────────────────────────────────

interface Ctx {
  b: BreedFaqInput
  plural: string
  pool: BreedScorePool
  problems: BreedProblemFrequencies
}

function trainability({ b, plural, pool }: Ctx): BreedFaqItem | null {
  const t = b.score_trainability
  if (t == null) return null
  const where = standing(t, pool.trainability)
  const rated = `We rate ${plural} ${t} out of 100 for trainability${where ? `, ${where}` : ''}`
  const parts: string[] = []
  let tip: string

  if (t >= 80) {
    parts.push(`Yes. ${rated}.`)
    tip = 'Quick learners pick up bad habits just as fast, so reward the calm behavior you want (like sitting to greet) before they invent their own.'
  } else if (t >= 60) {
    parts.push(`Moderately. ${rated}: they learn well when the reward is worth it to them.`)
    tip = 'Keep sessions to about 5 minutes, use the reward your dog wants most, and practice each cue in new places before you rely on it outdoors.'
  } else {
    parts.push(`Not easily. ${rated}. They can still learn what a family dog needs, with patience.`)
    tip = 'Keep sessions to two or three minutes, start at home, and use a long line on walks so a missed recall never turns into a chase.'
  }

  const food = b.drive_food
  const praise = b.drive_praise
  if (food != null && praise != null) {
    if (food >= 85 && praise >= 85) {
      parts.push(`They work hard for food (${food}) and praise (${praise}) alike, so treats, play and attention all count as pay.`)
    } else if (food < 65 && praise < 65) {
      parts.push(`Neither food (${food}) nor praise (${praise}) moves them much, so find their own reward: a toy, a sniff, the door to the yard.`)
    } else if (food - praise >= 6) {
      parts.push(`Food motivates them more than praise (food ${food}, praise ${praise}), so pay in small, tasty treats rather than pats.`)
    } else if (praise - food >= 6) {
      parts.push(`Praise and attention count for even more than food (praise ${praise}, food ${food}), so mix warm praise and play in with treats.`)
    } else {
      parts.push(`Food (${food}) and praise (${praise}) work about equally well: treats for new skills, praise to keep easy ones going.`)
    }
  }

  const ind = b.score_independence
  if (ind != null && ind >= 70) {
    parts.push(`They are independent too (${ind} out of 100): outdoors, every cue competes with everything else.`)
  } else if (ind != null && ind < 40) {
    parts.push(`It helps that they like to stay close and check in with you (independence ${ind} out of 100).`)
  }

  return {
    question: `Are ${plural} easy to train?`,
    answer: parts.join(' '),
    tip,
    link: { href: '#training', label: `Training ${an(b.name)} ${b.name}` },
  }
}

function exercise({ b, plural }: Ctx): BreedFaqItem | null {
  const min = b.daily_exercise_minutes
  if (!min) return null
  const energy = b.score_energy
  const amount = duration(min)
  const parts: string[] = []
  let tip: string

  if (min <= 45) {
    parts.push(`Not much: about ${amount} a day is enough for most adult ${plural}, split into two or three short walks.`)
    if (energy != null && energy >= 60) {
      parts.push(`They are livelier than that suggests (energy ${energy} out of 100), so expect bursts of play at home as well.`)
    } else if (energy != null && energy < 50) {
      parts.push(`They are low-energy dogs (${energy} out of 100) and happy to nap between outings, so let them set a gentle pace.`)
    }
    tip =
      'Add 5 to 10 minutes of brain work each day, like a food puzzle, a sniffing game or a short training session: it tires them out without longer walks.'
  } else if (min < 90) {
    parts.push(`About ${amount} a day for an adult ${b.name}, ideally two walks plus some play or off-leash running in a safe, fenced area.`)
    if (energy != null && energy >= 80) {
      parts.push(`On less than that, their energy (${energy} out of 100) tends to come out as chewing, digging or zoomies.`)
    }
    tip = 'Make one walk a slow sniffing walk on a long line: sniffing is tiring mental work, so it counts for more than its minutes.'
  } else {
    parts.push(
      `A lot: plan on ${amount} of activity every day, more than most breeds need${energy != null ? ` (we rate their energy ${energy} out of 100)` : ''}.`
    )
    parts.push(
      min >= 120
        ? 'Walks alone will not cover it: they need running, fetch, swimming or a dog sport most days.'
        : 'Make part of it running, fetch or swimming, not only walking on a leash.'
    )
    tip =
      'Teach an "off switch" too: reward your dog for settling on a mat between activities, so an athletic dog learns that calm time is part of the day.'
  }

  if (min >= 60) parts.push('Puppies and senior dogs need shorter, gentler outings: ask your vet what suits yours.')

  return {
    question: `How much exercise does ${an(b.name)} ${b.name} need?`,
    answer: parts.join(' '),
    tip,
  }
}

function leftAlone({ b, plural, problems }: Ctx): BreedFaqItem | null {
  const hours = b.max_alone_hours
  if (!hours) return null
  const parts: string[] = []
  let tip: string

  if (hours <= 2) {
    parts.push(`Not for long. We suggest no more than about ${hours} hours alone for an adult ${b.name}, one of the shortest limits in our guides.`)
    tip = 'For full workdays, arrange a dog walker, sitter or daycare, and build alone time up from a few seconds, with a stuffed chew as you leave.'
  } else if (hours < 4) {
    parts.push(`For short stretches: we suggest about ${hours} hours at most for an adult ${b.name}, less than for most breeds.`)
    tip = 'Practice short, boring departures (keys, door, back in calmly) and leave a long-lasting chew; on long workdays, book a midday walk.'
  } else {
    parts.push(
      `Yes, for a few hours: an adult ${b.name} who has learned to be alone can manage about ${hours} hours${
        hours >= 5 ? ', one of the longest limits in our guides' : ''
      }.`
    )
    tip = 'Start with absences of a few minutes and lengthen them only while your dog stays relaxed: even an easygoing dog has to learn this.'
  }

  const anxiety = problems['separation-anxiety']
  if (anxiety === 'very-common') {
    parts.push(`Separation anxiety is very common in ${plural}, so teach alone time on purpose.`)
  } else if (anxiety === 'common') {
    parts.push('Separation anxiety is common in the breed, so build alone time up gradually.')
  } else if (anxiety) {
    parts.push(`Separation anxiety is less common in ${plural} than in most breeds, but a puppy still has to learn that being alone is safe.`)
  }
  parts.push('Howling, scratching at doors or accidents only when alone are signs of panic: talk to your vet or a behavior professional.')

  return {
    question: `Can ${plural} be left alone?`,
    answer: parts.join(' '),
    tip,
    link: anxiety ? { href: '#separation-anxiety', label: `Separation anxiety in the ${b.name}` } : undefined,
  }
}

function firstTimeOwners({ b, plural, pool }: Ctx): BreedFaqItem | null {
  const score = b.score_beginner_friendly
  if (score == null) return null
  const where = standing(score, pool.beginnerFriendly)
  const rated = `we rate them ${score} out of 100 for beginners${where ? `, ${where}` : ''}`

  const min = b.daily_exercise_minutes
  const weight = topWeight(b.weight_range)
  const dogs = dogsGroup(b.good_with_dogs)

  const strengths: string[] = []
  if (b.score_trainability != null && b.score_trainability >= 80) strengths.push('quick learning')
  if (b.score_independence != null && b.score_independence < 40) strengths.push('a wish to stay close to you')
  if (min != null && min <= 45) strengths.push('modest exercise needs')
  if (kidsGroup(b.good_with_kids) === 'excellent') strengths.push('patience with children')
  if (dogs === 'very-good') strengths.push('friendliness toward other dogs')

  const challenges: string[] = []
  if (min != null && min >= 90) challenges.push(`${duration(min)} of exercise a day`)
  else if (b.score_energy != null && b.score_energy >= 80) challenges.push('a lot of energy to channel')
  if (b.score_independence != null && b.score_independence >= 70) challenges.push('a strongly independent streak')
  if (b.score_trainability != null && b.score_trainability < 60) challenges.push('slow progress in training')
  if (b.trait_guarding_instinct != null && b.trait_guarding_instinct >= 75) {
    challenges.push('a guarding instinct that needs careful socialization')
  }
  if (dogs === 'risk') challenges.push('a risk of trouble with other dogs')
  if (weight != null && weight >= 110) challenges.push('the size and strength of a very large dog')
  if (b.max_alone_hours != null && b.max_alone_hours <= 2) challenges.push('a low tolerance for being left alone')
  if (b.trait_prey_drive != null && b.trait_prey_drive >= 85) challenges.push('a strong urge to chase')

  const parts: string[] = []
  let tip: string
  if (score >= 70) {
    parts.push(`Yes. ${plural} are one of the better choices for a first dog: ${rated}.`)
    if (strengths.length) parts.push(`In their favor: ${joinWords(strengths.slice(0, 3))}.`)
    if (challenges.length) parts.push(`The main thing to plan for is ${challenges[0]}.`)
    tip =
      'Start training the day your dog comes home (toilet training, settling on a mat, walking on a loose leash), ideally with a reward-based puppy class.'
  } else if (score >= 45) {
    parts.push(`They can be, if you do some homework first: ${rated}.`)
    if (strengths.length) parts.push(`In their favor: ${joinWords(strengths.slice(0, 2))}.`)
    if (challenges.length) parts.push(`Plan for ${joinWords(challenges.slice(0, 2))}.`)
    else parts.push('Expect a few months of steady, daily training before they settle into home life.')
    tip = 'Consider an adult dog whose temperament is already known, and sign up for a reward-based class in your first month together.'
  } else {
    parts.push(`Usually not: ${rated}.`)
    if (challenges.length) {
      const hard = challenges.slice(0, 3)
      parts.push(
        `The hard ${hard.length > 1 ? 'parts are' : 'part is'} ${joinWords(hard)}, which can overwhelm someone new to dogs.`
      )
    } else {
      parts.push('They do best with an owner who already knows how to read and train a dog.')
    }
    if (strengths.length) parts.push(`In their favor: ${joinWords(strengths.slice(0, 2))}.`)
    tip =
      'If your heart is set on one, line up a qualified force-free trainer before the dog comes home, and ask a breed rescue about an adult with a known temperament.'
  }

  return {
    question: `Are ${plural} good for first-time owners?`,
    answer: parts.join(' '),
    tip,
  }
}

function kids({ b, plural, problems }: Ctx): BreedFaqItem | null {
  const group = kidsGroup(b.good_with_kids)
  if (!group) return null
  const label = (b.good_with_kids ?? '').toLowerCase()
  const weight = topWeight(b.weight_range)
  const patience = b.trait_patience
  const toySize = weight != null && weight <= 15
  const parts: string[] = []
  let tip: string

  switch (group) {
    case 'excellent':
    case 'good': {
      const energy = b.score_energy
      // The one thing most likely to go wrong with young children, from the ratings.
      const watchOut =
        weight != null && weight >= 100
          ? `Their size is the main risk: a friendly ${b.name} can still knock over a toddler.`
          : energy != null && energy >= 90
            ? `Their energy (${energy} out of 100) is the main risk with small children: boisterous play can knock a toddler over.`
            : toySize
              ? 'Being small, they can get hurt if a toddler picks them up, drops them or falls on them.'
              : patience != null && patience < 55
                ? `Their patience is limited (${patience} out of 100), so children have to learn to leave them be when they walk away.`
                : null
      // What makes them good with children, from the temperament ratings on the guide.
      const play = b.trait_playfulness
      const warmth = b.trait_affectionate
      const patient =
        patience != null && patience >= 70
          ? `, and patient (${patience} out of 100) with the noise and bumps of family life`
          : watchOut
            ? ''
            : play != null && play >= 75
              ? `, and playful enough (${play} out of 100) to join in children's games`
              : warmth != null && warmth >= 75
                ? `, and affectionate (${warmth} out of 100) with the people they know`
                : ''
      if (group === 'excellent') {
        parts.push(`Yes. We rate ${plural} excellent with children${patient}.`)
      } else {
        const where = label.includes('socialis')
          ? ', especially when they grow up around them'
          : label.includes('supervision')
            ? ', with an adult watching'
            : label.includes('family')
              ? ' in their own family'
              : ''
        parts.push(`Generally, yes. We rate ${plural} good with children${where}${where ? '' : patient}.`)
      }
      if (watchOut) parts.push(watchOut)
      tip = 'Supervise young children anyway: teach them not to hug the dog or bother it while it eats or sleeps, and give it a bed where nobody follows.'
      break
    }
    case 'older': {
      parts.push(`Best with older children.`)
      if (toySize) {
        parts.push(`${plural} are small enough to be hurt if a toddler grabs, drops or falls on them, and a dog that gets hurt may snap.`)
        tip = 'With young children at home, make one rule firm: children never pick the dog up, they pet it while it stands or sits.'
      } else {
        parts.push(
          patience != null && patience < 55
            ? `They have little patience (${patience} out of 100) for grabbing, hugging and chasing, so they suit children old enough to follow rules.`
            : 'They do best with calm children who are old enough to follow house rules.'
        )
        tip =
          'With younger children at home, choose an adult dog that already lives calmly with kids, and set clear rules: no chasing, no hugging, no grabbing toys from its mouth.'
      }
      break
    }
    case 'family': {
      parts.push(
        `With their own family, usually yes. ${plural} are protective and wary of strangers, and that includes visiting children: rough play between kids can look like a threat to them.`
      )
      tip = "When your children's friends come over, give the dog a quiet room and a chew instead of asking it to cope with rough play."
      break
    }
    case 'caution': {
      if (label.includes('bite')) {
        parts.push(`Only with care. We advise caution around children, because ${plural} in inexperienced hands have a history of bites.`)
      } else if (label.includes('size')) {
        parts.push(`With their own family, usually, but their size calls for caution: ${an(b.name)} ${b.name} can knock over a small child without meaning to.`)
      } else {
        parts.push(`Not with small children. We advise caution with young kids, and ${plural} are better suited to homes with older children.`)
      }
      tip =
        'Never leave the dog alone with young children, and never punish a growl: it is the warning that comes before a bite. Call a behavior professional if you see stiffness or staring around the kids.'
      break
    }
  }

  const heelNipping = frequent(problems, 'herding-nipping')
  if (heelNipping) parts.push(`Nipping at the heels of running children is ${heelNipping} in the breed.`)

  return {
    question: `Are ${plural} good with kids?`,
    answer: parts.join(' '),
    tip,
  }
}

function otherDogs({ b, plural, problems }: Ctx): BreedFaqItem | null {
  const group = dogsGroup(b.good_with_dogs)
  if (!group) return null
  const label = (b.good_with_dogs ?? '').toLowerCase()
  const prey = b.trait_prey_drive
  const weight = topWeight(b.weight_range)
  const aggression = frequent(problems, 'aggression-dogs')
  const parts: string[] = []
  let tip: string

  switch (group) {
    case 'very-good': {
      const social = b.score_sociability
      parts.push(
        `Yes. We rate ${plural} ${label.startsWith('excellent') ? 'excellent' : 'very good'} with other dogs${
          social != null && social >= 88 ? `, and they are among the most sociable breeds we cover (${social} out of 100)` : ''
        }.`
      )
      parts.push('Their usual trouble with dogs is too much enthusiasm: pulling, whining or barking to greet every dog they see.')
      tip = 'Teach them to walk past other dogs for a treat, so not every dog on the street turns into a greeting.'
      break
    }
    case 'good': {
      parts.push(`Mostly, yes. We rate ${plural} good with other dogs, especially when they have met plenty of friendly dogs as puppies.`)
      if (aggression) parts.push(`Even so, aggression toward other dogs is ${aggression} in the breed, so watch how meetings go.`)
      tip = 'Introduce new dogs on neutral ground: walk side by side first, then let them sniff briefly and move on before either gets tense.'
      break
    }
    case 'social': {
      parts.push(
        `With socialization, yes. We rate ${plural} ${label.startsWith('moderate') ? 'moderate' : 'good'} with other dogs when they meet calm, friendly dogs often while young; without that, they can become wary or pushy.`
      )
      tip = 'In the puppy months, set up short, calm meetings with friendly, vaccinated adult dogs, and keep them going through adolescence.'
      break
    }
    case 'sighthound': {
      parts.push(
        `Usually, especially with other sighthounds. ${plural} play by running and chasing, and they get on best with dogs that play the same way.`
      )
      if (weight != null && weight <= 15) {
        parts.push('Being small and light, they can get hurt in rough play with big dogs, so choose their playmates.')
      } else if (prey != null) {
        parts.push(`With small dogs, watch their chase instinct (prey drive ${prey} out of 100): a small dog running away can look like prey.`)
      }
      tip = 'Let them meet new dogs on leash first, and only let them run together in a fenced area once you have seen how both play.'
      break
    }
    case 'prey': {
      parts.push(
        `With dogs their own size, usually; with small dogs, be careful. Their strong prey drive${prey != null ? ` (${prey} out of 100)` : ''} can turn a small dog running away into something to chase.`
      )
      tip = 'Keep them on leash around small dogs until you know how they react, and practice calling them away from moving things for a high-value reward.'
      break
    }
    case 'mixed': {
      parts.push(
        `It depends on the dog. We rate ${plural} ${label.startsWith('variable') ? 'variable' : 'moderate'} with other dogs: some are sociable, others prefer a few dogs they know.`
      )
      if (aggression === 'very common') {
        parts.push('Aggression toward other dogs is very common in the breed, so do not count on dog parks.')
      } else if (prey != null && prey >= 85) {
        parts.push(`With small dogs, also watch their chase instinct (prey drive ${prey} out of 100).`)
      }
      tip = 'Choose a few calm dog friends over busy dog parks, keep meetings short, and end them while both dogs are still relaxed.'
      break
    }
    case 'risk': {
      const reactive = label.includes('reactive')
      parts.push(
        `${label.startsWith('variable') ? 'Not always.' : 'Often not.'} We flag a risk of ${reactive ? 'reactivity' : 'aggression'} toward other dogs in ${plural}${
          aggression && !reactive ? `, and it is ${aggression} in the breed` : ''
        }.`
      )
      parts.push('Some do best as the only dog, or with one well-matched companion they grew up with.')
      tip =
        'Skip dog parks. Pick a few calm, well-matched dog friends, keep meetings short, and call a force-free behavior professional at the first stiffness, staring or lunging.'
      break
    }
  }

  const link = aggression
    ? { href: '#aggression-dogs', label: `Aggression toward dogs in the ${b.name}` }
    : problems.reactivity
        ? { href: '#reactivity', label: `Reactivity in the ${b.name}` }
        : undefined

  return {
    question: `Are ${plural} good with other dogs?`,
    answer: parts.join(' '),
    tip,
    link,
  }
}

/**
 * The breed guide's FAQ, in page order. A question is left out when the breed has no
 * rating for it. `problems` holds the breed's behavior problems (slug → frequency) so
 * the answers can say how common one is and link to its section on the page.
 */
export function buildBreedFaq(
  breed: BreedFaqInput,
  pool: BreedScorePool,
  problems: BreedProblemFrequencies
): BreedFaqItem[] {
  const ctx: Ctx = { b: breed, plural: breedPlural(breed.slug, breed.name), pool, problems }
  return [trainability, exercise, leftAlone, firstTimeOwners, kids, otherDogs]
    .map((answer) => answer(ctx))
    .filter((item): item is BreedFaqItem => item != null)
}

/** The FAQPage structured data for the same questions and answers the page shows. */
export function breedFaqSchema(items: BreedFaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: `${item.answer} Tip: ${item.tip}` },
    })),
  }
}
