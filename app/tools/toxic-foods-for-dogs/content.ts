import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/toxic-foods-for-dogs',
  metaTitle: 'Toxic Foods for Dogs: Searchable List With Signs and Severity',
  metaDescription:
    'Search 47 foods that are toxic to dogs, from chocolate and grapes to xylitol and onion. See how serious each one is, the signs to watch for and how fast to act.',
  eyebrow: '⚠️ Free reference list',
  h1: 'Foods that are toxic to dogs,',
  h1Accent: 'and how fast to act',
  intro:
    'Search the foods and kitchen items that can hurt your dog. Each entry explains why it is dangerous, the signs to watch for, how much is a problem and whether to call a vet now.',
  micro: '47 foods and household edibles · Based on veterinary toxicology references · Not a substitute for your vet',
  emergency: true,
  wide: true,
  proof: [
    { strong: '47 foods', text: 'searchable by name, ingredient or sign' },
    { strong: '3 severity levels', text: 'from mild to deadly' },
    { strong: '10 linked tools', text: 'for the doses that matter' },
  ],
  sections: [
    {
      kind: 'cards',
      label: 'Reading the list',
      heading: 'What the severity levels',
      headingAccent: 'mean',
      lead: 'Every food on the list gets a severity level and a speed to act. When a food fits more than one level, we use the more serious one.',
      cards: [
        {
          icon: '🚨',
          title: 'Deadly or severe',
          body: 'Can cause organ failure, severe anemia, seizures or death, sometimes from small amounts. Most need a vet straight away, before any signs appear.',
          tone: 'red',
        },
        {
          icon: '🟠',
          title: 'Moderate',
          body: 'Can make a dog quite ill and often needs a vet, for example a blockage or low calcium, but serious harm is less common with treatment.',
          tone: 'amber',
        },
        {
          icon: '🟢',
          title: 'Mild or caution',
          body: 'Mostly causes an upset stomach, or is only a problem in large amounts or for some dogs. Watch at home and call your vet if signs appear.',
        },
        {
          icon: '⏱️',
          title: 'How fast to act',
          body: 'Each entry also says whether to treat it as an emergency, call your vet today or watch at home. When in doubt, call: vets would rather hear from you early.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Hidden sources',
      heading: 'Where dangerous foods',
      headingAccent: 'hide',
      lead: 'Most poisonings do not come from a plate of onions or a bag of raisins. They come from everyday foods with a risky ingredient inside.',
      columns: ['Food', 'What to look for', 'Why it matters'],
      rows: [
        ['Sugar-free gum, mints, protein bars, "keto" baking', 'Xylitol, birch sugar', 'Blood sugar crash, liver damage'],
        ['Trail mix, granola, fruit-and-nut bars', 'Raisins, macadamias, chocolate', 'Kidney damage, weakness, heart effects'],
        ['Pizza, stuffing, gravy, soup, baby food', 'Onion or garlic, often as powder', 'Red blood cell damage'],
        ['Fruitcake, raisin bread, holiday puddings', 'Raisins, currants, nutmeg, alcohol', 'Kidney damage, tremors'],
        ['Brownies, cookies and candy', 'Chocolate, xylitol, cannabis in edibles', 'Heart and nervous system effects'],
        ['Leftover meat, bacon, turkey skin', 'Fat, cooked bones', 'Pancreatitis, blockages'],
        ['Iced coffee, energy drinks, pre-workout', 'Caffeine', 'Racing heart, tremors'],
        ['Compost bin and kitchen trash', 'Mold', 'Tremors, seizures'],
      ],
      note: 'Always check the label. If your dog ate a mixed food, look up each risky ingredient on its own.',
    },
    {
      kind: 'steps',
      label: 'If it just happened',
      heading: 'The first 15 minutes',
      headingAccent: 'after your dog eats something toxic',
      lead: 'Stay calm and move quickly. These steps give your vet what they need and avoid the most common mistakes.',
      steps: [
        {
          title: 'Take it away and look at your dog',
          body: 'Remove what is left and keep other pets away from it. If your dog is collapsing, struggling to breathe or having a seizure, skip the rest and go straight to an emergency vet.',
        },
        {
          title: 'Work out what and how much',
          body: 'Find the packaging, the label or the recipe. Estimate the most your dog could have eaten and note the time.',
        },
        {
          title: 'Call for advice',
          body: 'Call your vet or a pet poison hotline with your dog\'s weight ready. For foods with a calculator, run it first so you can give them the dose.',
        },
        {
          title: 'Do not make your dog vomit unless told to',
          body: 'Some things do more harm coming back up, and home remedies like salt or mustard can poison a dog on their own. A vet can do it safely if it is needed.',
        },
        {
          title: 'Keep watching',
          body: 'Grapes, onions, xylitol and some mushrooms can take hours or days to show their effects. A dog that seems fine may still need treatment.',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Prevention',
      heading: 'Dog-proofing',
      headingAccent: 'your kitchen',
      lead: 'Most accidents happen in the same few places. A few habits prevent almost all of them.',
      items: [
        {
          icon: '🗑️',
          title: 'Use a trash can your dog cannot open',
          body: 'The trash is the main source of moldy food, bones and corn cobs. A locking lid or a can inside a cupboard solves most of it.',
        },
        {
          icon: '👜',
          title: 'Keep bags off the floor',
          body: 'Purses and backpacks hold gum, mints, pills, vapes and snacks. Hang them up or put them behind a closed door, and ask guests to do the same.',
        },
        {
          icon: '🍽️',
          title: 'Clear counters and plates',
          body: 'Counter-surfing dogs find rising dough, butter, chocolate and leftovers. Push food to the back of the counter and keep dough in the oven or fridge while it rises.',
        },
        {
          icon: '🐕',
          title: 'Teach "leave it" and "drop it"',
          body: 'A reliable "leave it" stops most kitchen accidents before they start. Practice with boring food first, then build up to tempting treats.',
        },
        {
          icon: '📝',
          title: 'Tell everyone at home',
          body: 'Children and visitors love to share snacks. A short list on the fridge of what your dog cannot have saves a lot of worry, especially over the holidays.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'Why dogs are different',
      heading: 'Why foods that are fine for you',
      headingAccent: 'can poison a dog',
      paragraphs: [
        'Dogs process many compounds differently from people. They clear theobromine from chocolate very slowly, they release a flood of insulin in response to xylitol, and their red blood cells are more easily damaged by the compounds in onion and garlic. Some reactions, like the kidney damage from grapes, are still not fully understood.',
        'Size matters too. A dose is measured per kilo of body weight, so the same cookie can be harmless to a Labrador and dangerous to a Chihuahua. That is why the calculators linked from this list ask for your dog\'s weight.',
        'Finally, many signs are delayed. Onion damage shows up after days, grape kidney injury over one to three days, and salmon poisoning about a week later. If you know your dog ate something on this list, act on what it ate, not on how it looks right now.',
      ],
      bullets: [
        'This list is not complete. If a food is not here, that does not mean it is safe.',
        'Mixed foods count every risky ingredient: check each one.',
        'Puppies, small dogs and dogs with health problems are affected by smaller amounts.',
      ],
    },
  ],
  faq: [
    {
      question: 'What is the most toxic food for dogs?',
      answer:
        'Xylitol, grapes and raisins, dark or baking chocolate and some wild mushrooms are among the most dangerous, because small amounts can cause liver failure, kidney failure or seizures. Alcohol, raw bread dough, moldy food and nicotine products are also emergencies.',
    },
    {
      question: 'What should I do if my dog ate something toxic?',
      answer:
        'Remove what is left, note the time and how much was eaten, and call your vet or a pet poison hotline straight away. Do not make your dog vomit unless a vet tells you to. Bring the packaging with you.',
    },
    {
      question: 'How long after eating something toxic will a dog show signs?',
      answer:
        'It depends on the food. Xylitol and nicotine can cause signs within an hour. Chocolate usually takes 6 to 12 hours. Grape and raisin kidney damage develops over one to three days, onion and garlic anemia over one to five days, and salmon poisoning about a week later.',
    },
    {
      question: 'Should I make my dog throw up?',
      answer:
        'Not without advice. Making a dog vomit early helps with some poisons but is harmful with others, such as sharp bones, corn cobs, or a dog that is already drowsy or shaking. Salt, mustard and fingers down the throat are dangerous. Your vet can give a safe injection if vomiting is the right call.',
    },
    {
      question: 'Is this list complete?',
      answer:
        'No list can be. We cover the foods and household edibles dogs most often get into. If something is not here, that does not mean it is safe. Call your vet if you are unsure about anything your dog ate.',
    },
    {
      question: 'Which human foods are safe for dogs?',
      answer:
        'In small amounts, many plain foods are fine: cooked plain chicken or turkey, plain rice, carrots, green beans, cucumber, blueberries, seedless watermelon, apple slices without the core and plain canned pumpkin. Keep treats under 10% of daily calories and skip the seasoning.',
    },
  ],
  schemaDescription:
    'Free searchable list of 47 foods and household edibles that are toxic to dogs, with the severity, why each is dangerous, the signs, how much is a problem and how fast to act.',
}
