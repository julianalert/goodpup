import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-heat-cycle-calculator',
  metaTitle: 'Dog Heat Cycle Calculator: Next Heat, Phases and Fertile Days',
  metaDescription:
    'Enter the first day of your dog\'s last heat to predict her next three heats, the dates of each phase and her likely fertile days, plus a care checklist.',
  h1: 'When will my dog',
  h1Accent: 'be in heat again?',
  intro:
    'Enter the first day of her last heat and how many months usually pass between heats. You will see where she is in her cycle today, her next three heats and the days she is most likely to be fertile.',
  micro: 'Phase lengths from the Merck Veterinary Manual · Adjustable cycle length · Fertile days are estimates, not a breeding plan',
  proof: [
    { strong: '4 phases', text: 'from proestrus to anestrus' },
    { strong: '3 heats ahead', text: 'with dates for every phase' },
    { strong: 'Care checklist', text: 'for the weeks she is in season' },
  ],
  sections: [
    {
      kind: 'table',
      label: 'The cycle',
      heading: 'The four phases of',
      headingAccent: 'a dog\'s heat cycle',
      lead: 'What most people call "heat" is really the first two phases. The whole cycle, from one heat to the next, usually takes 6 to 7 months.',
      columns: ['Phase', 'Typical length', 'What you see', 'Can she get pregnant?'],
      rows: [
        ['Proestrus', 'About 9 days (3–17)', 'Swollen vulva, bloody discharge, lots of licking. Males are very interested, but she turns them away.', 'Not usually, though some dogs ovulate early'],
        ['Estrus', 'About 9 days (3–21)', 'Discharge turns lighter or straw-colored. She stands for males and may hold her tail to one side.', 'Yes, this is her fertile phase'],
        ['Diestrus', 'About 60 days', 'The swelling goes down and she stops accepting males. Hormones stay high whether or not she is pregnant.', 'No'],
        ['Anestrus', 'The rest of the cycle, often 3–4 months', 'No signs at all. Her body rests until the next heat.', 'No'],
      ],
      note: 'Ranges from the Merck Veterinary Manual. A single dog can vary from one heat to the next, especially in the first year or two.',
    },
    {
      kind: 'prose',
      label: 'How often',
      heading: 'How often do dogs',
      headingAccent: 'go into heat?',
      paragraphs: [
        'Most dogs come into heat about twice a year, so every 6 to 7 months. Small breeds sometimes cycle a little more often, and giant breeds may only come into heat once a year. Anything from 4 to about 18 months between heats can be normal for an individual dog, as long as it stays fairly steady.',
        'The first heat usually arrives between 6 and 15 months of age. Small breeds tend to start early, while giant breeds can take 18 months to 2 years. The first few cycles are often irregular, and some first heats are so light that owners miss them.',
        'Dogs do not go through menopause. An unspayed female keeps cycling for life, although older dogs may have heats further apart and with fewer signs. That is why the risk of an unplanned litter or a womb infection never fully goes away.',
      ],
      bullets: [
        'Talk to your vet if more than 18 months pass without a heat.',
        'Heats closer than 4 months apart, or bleeding that lasts more than 3 to 4 weeks, are also worth a check.',
        'Track the first day of every heat. After two or three, you will know her real pattern.',
      ],
    },
    {
      kind: 'list',
      label: 'Signs',
      heading: 'Signs your dog is',
      headingAccent: 'coming into heat',
      lead: 'Some dogs show every sign, others keep themselves so clean you barely notice. Watch for these.',
      items: [
        { icon: '🩸', title: 'Bloody discharge', body: 'Spots on her bed or the floor are often the first clue. It usually turns lighter, pinkish or straw-colored, once she reaches the fertile phase.' },
        { icon: '🔍', title: 'A swollen vulva', body: 'The vulva gets noticeably larger and softer, often a few days before any bleeding.' },
        { icon: '👅', title: 'Extra licking and peeing', body: 'She licks her rear more and may pee more often on walks, leaving scent for males.' },
        { icon: '🐕', title: 'Sudden interest from males', body: 'Males may follow her, whine at the door or try to get into the yard, sometimes from far away.' },
        { icon: '💭', title: 'A change in mood', body: 'Some dogs become clingy, others restless or grumpy with other females. Most go back to normal once the heat ends.' },
      ],
    },
    {
      kind: 'cards',
      label: 'Health',
      heading: 'Health risks every owner',
      headingAccent: 'should know about',
      lead: 'An unspayed female has a few risks tied to her cycle. Knowing the timing helps you spot problems early.',
      cards: [
        { icon: '🚨', title: 'Pyometra', body: 'A womb infection that usually appears 4 to 8 weeks after a heat. Heavy drinking, discharge, tiredness or vomiting after a heat need a vet the same day. It can be fatal without treatment.', tone: 'red' },
        { icon: '🍼', title: 'False pregnancy', body: 'Hormones after a heat can make her nest, guard toys and even make milk without being pregnant. It usually passes in a few weeks; see your vet if it does not.', tone: 'amber' },
        { icon: '🐾', title: 'Unplanned litters', body: 'A male can get to a female in heat through gaps in fences and in seconds on a walk. Keep her on a leash and away from intact males for about three weeks.', tone: 'amber' },
        { icon: '🩺', title: 'Spay timing', body: 'Vets usually wait about 2 to 3 months after a heat before spaying, when the blood supply to the womb has settled. Ask your vet what suits your dog\'s breed and age.' },
      ],
    },
    {
      kind: 'steps',
      label: 'During her heat',
      heading: 'How to care for your dog',
      headingAccent: 'when she is in heat',
      steps: [
        { title: 'Keep her away from intact males for about 3 weeks', body: 'Count from the first day of bleeding. The fertile days can come early or late, so the whole heat is risky, not just the middle.' },
        { title: 'Leash walks only', body: 'Even dogs with perfect recall can ignore you when hormones take over. Stay with her in the yard too: males can jump or dig under a fence.' },
        { title: 'Skip dog parks, daycare and classes', body: 'A female in heat can cause fights between males and stress for her. Short, quiet walks at less busy times work better.' },
        { title: 'Protect your home', body: 'Use washable covers on her bed and the furniture she likes, or heat pants indoors. Take them off for potty breaks and keep them clean.' },
        { title: 'Keep her busy', body: 'With fewer outings, give her sniffing games, food puzzles and short training sessions at home so she does not get bored.' },
      ],
    },
  ],
  faq: [
    {
      question: 'How long does a dog\'s heat last?',
      answer:
        'Usually about 2 to 3 weeks from the first sign of bleeding to the end of the fertile phase: around 9 days of proestrus and 9 days of estrus. Either phase can be as short as 3 days or last up to 2 to 3 weeks, so some dogs are in season for a month.',
    },
    {
      question: 'How often do dogs go into heat?',
      answer:
        'Most dogs come into heat every 6 to 7 months, so about twice a year. Small breeds can cycle a little more often and giant breeds sometimes only once a year. Your own dog\'s pattern is the best guide once you have tracked two or three heats.',
    },
    {
      question: 'When is a dog most fertile during her heat?',
      answer:
        'Most dogs ovulate about 2 days after they start accepting males, which works out at roughly days 9 to 14 after bleeding starts. This varies a lot: some dogs are fertile as early as day 5 and others as late as day 25. If you plan to breed, ask your vet about progesterone testing. If you do not, treat the whole heat as fertile.',
    },
    {
      question: 'Can a dog get pregnant when she is not bleeding?',
      answer:
        'Yes. The discharge often gets lighter or turns straw-colored during the fertile phase, and many unplanned litters happen because owners think the heat is over. Keep her away from intact males until about three weeks after the first day of bleeding.',
    },
    {
      question: 'At what age does a dog have her first heat?',
      answer:
        'Usually between 6 and 15 months. Small breeds tend to start at the early end, while giant breeds can take 18 months to 2 years. The first heat is often light or irregular, so it is easy to miss.',
    },
    {
      question: 'How soon after a heat can I spay my dog?',
      answer:
        'Most vets prefer to wait about 2 to 3 months after a heat, once the womb has returned to its resting size. Spaying in the middle of a heat is possible but carries more risk of bleeding. Your vet can advise on the best timing for your dog\'s breed and age.',
    },
  ],
  schemaDescription:
    'Free dog heat cycle calculator that predicts the next three heats from the start of the last one, shows the current phase of the cycle and the likely fertile days, and gives a care checklist and pyometra warning.',
}
