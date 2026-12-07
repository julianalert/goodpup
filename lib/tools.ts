// The registry of every free tool on the site. The /tools hub, the nav, the
// sitemap, breadcrumbs and "related tools" all read from here, so a new tool
// only needs an entry below plus its folder in app/tools/<slug>/.

export type ToolCategoryId = 'emergency' | 'nutrition' | 'health' | 'life' | 'sizing' | 'planning'

export type ToolCategory = {
  id: ToolCategoryId
  label: string
  /** One line under the category heading on the hub */
  blurb: string
}

export type Tool = {
  /** URL path. New tools live under /tools/<slug>; the first three kept their original URLs. */
  href: string
  name: string
  emoji: string
  category: ToolCategoryId
  /** One line on the hub card */
  blurb: string
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'emergency',
    label: 'Emergency & toxicity',
    blurb: 'Your dog ate something it should not have. Find out how serious the dose is and what to do next.',
  },
  {
    id: 'nutrition',
    label: 'Nutrition & weight',
    blurb: 'How much to feed, how many treats, how much water, and how to get to a healthy weight.',
  },
  {
    id: 'health',
    label: 'Health & wellness',
    blurb: 'Check vital signs at home, plan vaccines and parasite care, and keep up with grooming.',
  },
  {
    id: 'life',
    label: 'Life stages & breeding',
    blurb: 'Age in human years, adult size, pregnancy due dates and heat cycles.',
  },
  {
    id: 'sizing',
    label: 'Sizing & gear',
    blurb: 'The right crate, harness and travel kennel from a few tape-measure numbers.',
  },
  {
    id: 'planning',
    label: 'Planning & costs',
    blurb: 'Everything to buy before your dog comes home, and what it will cost over a lifetime.',
  },
]

export const TOOLS: Tool[] = [
  // Emergency & toxicity
  { href: '/tools/dog-chocolate-toxicity-calculator', name: 'Chocolate Toxicity Calculator', emoji: '🍫', category: 'emergency', blurb: 'Estimate the theobromine dose from the type and amount of chocolate, and how urgent it is.' },
  { href: '/tools/dog-xylitol-toxicity-calculator', name: 'Xylitol Toxicity Calculator', emoji: '🍬', category: 'emergency', blurb: 'Sugar-free gum, sweets or peanut butter: estimate the xylitol dose and the risk to blood sugar and liver.' },
  { href: '/tools/dog-grape-raisin-toxicity-calculator', name: 'Grape & Raisin Toxicity Checker', emoji: '🍇', category: 'emergency', blurb: 'Grapes, raisins, sultanas and currants have no known safe amount. See how much was eaten and what to do now.' },
  { href: '/tools/dog-tylenol-toxicity-calculator', name: 'Tylenol (Acetaminophen) Toxicity Calculator', emoji: '💊', category: 'emergency', blurb: 'Tablet strength and count give the dose per kilo, and the risk to liver and red blood cells.' },
  { href: '/tools/dog-ibuprofen-toxicity-calculator', name: 'Ibuprofen Toxicity Calculator', emoji: '💊', category: 'emergency', blurb: 'Advil, Motrin and other ibuprofen tablets: dose per kilo, stomach ulcer and kidney risk.' },
  { href: '/tools/dog-caffeine-toxicity-calculator', name: 'Caffeine Toxicity Calculator', emoji: '☕', category: 'emergency', blurb: 'Coffee, grounds, tea, energy drinks or caffeine pills: the dose and how urgent it is.' },
  { href: '/tools/dog-onion-toxicity-calculator', name: 'Onion Toxicity Calculator', emoji: '🧅', category: 'emergency', blurb: 'Raw, cooked or powdered onion: how close the amount comes to the dose that damages red blood cells.' },
  { href: '/tools/dog-garlic-toxicity-calculator', name: 'Garlic Toxicity Calculator', emoji: '🧄', category: 'emergency', blurb: 'Cloves, powder or garlic bread: estimate the dose of a food several times stronger than onion.' },
  { href: '/tools/dog-macadamia-nut-toxicity-calculator', name: 'Macadamia Nut Toxicity Calculator', emoji: '🌰', category: 'emergency', blurb: 'Number of nuts and your dog\'s weight give the dose, the likely signs and when to call the vet.' },
  { href: '/tools/peanut-butter-safety-checker', name: 'Peanut Butter Safety Checker', emoji: '🥜', category: 'emergency', blurb: 'Paste the ingredient list from the jar and see whether it is safe for your dog.' },
  { href: '/tools/toxic-foods-for-dogs', name: 'Toxic Foods List', emoji: '⚠️', category: 'emergency', blurb: 'Search the foods that are dangerous to dogs, how bad each one is and how fast to act.' },

  // Nutrition & weight
  { href: '/dog-food-calculator', name: 'Dog Food & Calorie Calculator', emoji: '🥣', category: 'nutrition', blurb: 'Daily calories and grams or cups of food from weight, age and activity.' },
  { href: '/dog-bmi-calculator', name: 'Dog BMI Calculator', emoji: '⚖️', category: 'nutrition', blurb: 'Weight and height at the shoulder give a quick healthy-weight check.' },
  { href: '/tools/dog-body-condition-score', name: 'Body Condition Score Checker', emoji: '🐕', category: 'nutrition', blurb: 'Answer five hands-on questions to score your dog from 1 to 9 and estimate the ideal weight.' },
  { href: '/tools/dog-weight-loss-calculator', name: 'Dog Weight Loss Planner', emoji: '📉', category: 'nutrition', blurb: 'A safe calorie target and a week-by-week weight plan to reach the goal.' },
  { href: '/tools/dog-water-intake-calculator', name: 'Water Intake Calculator', emoji: '💧', category: 'nutrition', blurb: 'How much your dog should drink a day, adjusted for activity, heat and diet.' },
  { href: '/tools/dog-treat-calculator', name: 'Treat Calculator', emoji: '🦴', category: 'nutrition', blurb: 'Your dog\'s daily treat allowance under the 10% rule, and how many of each treat that is.' },
  { href: '/tools/raw-dog-food-calculator', name: 'Raw Dog Food Calculator', emoji: '🥩', category: 'nutrition', blurb: 'Daily raw portion split into muscle meat, bone, liver, other organs and veg.' },
  { href: '/tools/dog-food-label-calculator', name: 'Dog Food Label Converter', emoji: '🏷️', category: 'nutrition', blurb: 'Turn kcal/kg and guaranteed analysis into calories per cup and dry matter numbers.' },
  { href: '/tools/dog-omega-3-calculator', name: 'Omega-3 Fish Oil Calculator', emoji: '🐟', category: 'nutrition', blurb: 'EPA and DHA dose for your dog\'s weight and needs, and how much of your product that is.' },

  // Health & wellness
  { href: '/tools/dog-symptom-checker', name: 'Dog Symptom Checker', emoji: '🩺', category: 'health', blurb: 'Pick the symptoms you see to get an urgency level and the usual causes to discuss with your vet.' },
  { href: '/tools/dog-temperature-checker', name: 'Dog Temperature Checker', emoji: '🌡️', category: 'health', blurb: 'Is the reading normal, a fever, too low or heatstroke? Works in °F and °C.' },
  { href: '/tools/dog-heart-rate-checker', name: 'Dog Heart Rate Checker', emoji: '❤️', category: 'health', blurb: 'Compare your dog\'s resting heart rate with the normal range for its size and age.' },
  { href: '/tools/dog-breathing-rate-checker', name: 'Dog Breathing Rate Checker', emoji: '🫁', category: 'health', blurb: 'Count breaths with the tap counter and see if the resting rate is normal.' },
  { href: '/tools/puppy-vaccination-schedule', name: 'Puppy Vaccination Schedule', emoji: '💉', category: 'health', blurb: 'Dated vaccine schedule from your puppy\'s birthday, lifestyle and country.' },
  { href: '/tools/dog-parasite-prevention-planner', name: 'Parasite Prevention Planner', emoji: '🪲', category: 'health', blurb: 'Which flea, tick, worm and heartworm protection your dog needs, and how often.' },
  { href: '/tools/dog-sleep-calculator', name: 'Dog Sleep Calculator', emoji: '😴', category: 'health', blurb: 'How many hours a day your dog should sleep for its age, size and activity.' },
  { href: '/tools/dog-grooming-schedule', name: 'Grooming & Dental Schedule', emoji: '✂️', category: 'health', blurb: 'A brushing, bathing, nail and teeth routine built for your dog\'s coat.' },

  // Life stages & breeding
  { href: '/tools/dog-age-calculator', name: 'Dog Age Calculator', emoji: '🎂', category: 'life', blurb: 'Your dog\'s age in human years, its life stage, and what that stage needs.' },
  { href: '/dog-size-calculator', name: 'Puppy Size Calculator', emoji: '📏', category: 'life', blurb: 'Predict your puppy\'s adult weight from its age and current weight.' },
  { href: '/tools/dog-pregnancy-calculator', name: 'Dog Pregnancy Due Date Calculator', emoji: '📅', category: 'life', blurb: 'Due date window from the mating date, plus a week-by-week pregnancy checklist.' },
  { href: '/tools/dog-heat-cycle-calculator', name: 'Dog Heat Cycle Calculator', emoji: '🗓️', category: 'life', blurb: 'Predict your dog\'s next seasons, each phase and the likely fertile days.' },

  // Sizing & gear
  { href: '/tools/dog-crate-size-calculator', name: 'Crate Size Calculator', emoji: '📦', category: 'sizing', blurb: 'The right home crate size from your dog\'s length and height.' },
  { href: '/tools/dog-harness-size-calculator', name: 'Harness Size Calculator', emoji: '🦺', category: 'sizing', blurb: 'Harness and collar size from chest and neck measurements.' },
  { href: '/tools/airline-dog-crate-size-calculator', name: 'Airline Dog Crate Calculator', emoji: '✈️', category: 'sizing', blurb: 'Minimum IATA travel kennel size from four measurements, plus a flight-day checklist.' },

  // Planning & costs
  { href: '/tools/new-puppy-checklist', name: 'New Puppy Checklist', emoji: '✅', category: 'planning', blurb: 'A shopping list sorted by priority, with a budget for your dog\'s size.' },
  { href: '/tools/cost-of-owning-a-dog-calculator', name: 'Dog Cost Calculator', emoji: '💵', category: 'planning', blurb: 'What your dog will cost per month, per year and over its lifetime.' },
]

export function getTool(href: string): Tool {
  const tool = TOOLS.find(t => t.href === href)
  if (!tool) throw new Error(`Unknown tool: ${href}. Add it to lib/tools.ts.`)
  return tool
}

export function getCategory(id: ToolCategoryId): ToolCategory {
  return TOOL_CATEGORIES.find(c => c.id === id)!
}

export function toolsInCategory(id: ToolCategoryId): Tool[] {
  return TOOLS.filter(t => t.category === id)
}

/** Same-category tools first, then a couple from other categories, never the tool itself. */
export function relatedTools(href: string, limit = 6): Tool[] {
  const tool = getTool(href)
  const same = TOOLS.filter(t => t.category === tool.category && t.href !== href)
  if (same.length >= limit) return same.slice(0, limit)
  const others = TOOLS.filter(t => t.category !== tool.category)
  return [...same, ...others.slice(0, limit - same.length)]
}

/** The anchor of a category section on the hub, e.g. /tools#emergency */
export function categoryAnchor(id: ToolCategoryId): string {
  return `/tools#${id}`
}
