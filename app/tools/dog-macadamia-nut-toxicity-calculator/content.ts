import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-macadamia-nut-toxicity-calculator',
  metaTitle: 'Dog Ate Macadamia Nuts? Toxicity Calculator and What to Do',
  metaDescription:
    'Your dog ate macadamia nuts? Enter how many and your dog\'s weight to see the dose, the signs to expect in the next 12 hours and when to call your vet.',
  eyebrow: '🌰 Free emergency tool',
  h1: 'My dog ate macadamia nuts.',
  h1Accent: 'What happens now?',
  intro:
    'Macadamias can leave a dog weak, wobbly and feverish within hours. Count the nuts, enter your dog\'s weight and see how likely signs are and what to do next.',
  micro: 'Based on Merck Veterinary Manual thresholds · Plain, salted, chocolate-covered or in cookies · Not a substitute for your vet',
  emergency: true,
  proof: [
    { strong: 'Count or weigh', text: 'nuts, chocolates or cookies' },
    { strong: 'Chocolate coating', text: 'checked as a second poison' },
    { strong: 'Signs within 12 hours', text: 'and what each one means' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Using the calculator',
      heading: 'Count the nuts,',
      headingAccent: 'then check the dose',
      lead: 'Macadamia poisoning depends on how many nuts your dog ate for its size. These four answers are all the calculator needs.',
      steps: [
        {
          title: 'Your dog\'s weight',
          body: 'Use the last weight your vet recorded, or weigh yourself with and without your dog on a bathroom scale. A close guess is good enough.',
        },
        {
          title: 'How the nuts were eaten',
          body: 'Plain, roasted and salted nuts are counted the same way. For chocolate-covered nuts the calculator also estimates the chocolate, because it is a poison of its own. For cookies, count the cookies and set how many nuts each one holds.',
        },
        {
          title: 'How many',
          body: 'Count what is missing from the bag or box. One shelled macadamia weighs about 2.5 g, so a dozen nuts is roughly an ounce. If you only know the weight, switch to grams or ounces.',
        },
        {
          title: 'Shells',
          body: 'If your dog chewed whole nuts still in the shell, tick the box. Macadamia shells are extremely hard, and swallowed pieces can block the gut.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Nuts by dog size',
      heading: 'How many macadamias',
      headingAccent: 'cause signs?',
      lead: 'Signs have been reported from about 2.4 g of nuts per kilo of body weight. That works out to roughly one nut for every 2 lb your dog weighs.',
      columns: ['Dog weight', 'Call your vet from (1 g/kg)', 'Signs likely from (2.4 g/kg)'],
      rows: [
        ['5 lb (2.3 kg)', 'About 1 nut', 'About 2 nuts'],
        ['10 lb (4.5 kg)', 'About 2 nuts', 'About 4 nuts'],
        ['20 lb (9 kg)', 'About 4 nuts', 'About 9 nuts'],
        ['40 lb (18 kg)', 'About 7 nuts', 'About 17 nuts'],
        ['60 lb (27 kg)', 'About 11 nuts', 'About 26 nuts'],
        ['80 lb (36 kg)', 'About 15 nuts', 'About 35 nuts'],
      ],
      note: 'Based on 2.5 g per shelled nut. Nut size varies, so weigh them if you can. The 1 g/kg line is a cautious point to call your vet, below the lowest dose where signs have been reported.',
    },
    {
      kind: 'cards',
      label: 'Reading the result',
      heading: 'What each level',
      headingAccent: 'means for your dog',
      lead: 'Macadamia poisoning is rarely fatal, but it can make a dog very unwell for a day or two. These are the levels the calculator uses.',
      cards: [
        {
          icon: '🟢',
          title: 'Under 1 g/kg: low risk',
          body: 'Signs are unlikely. The fat may cause a mild upset stomach. Watch your dog for the next 24 hours.',
        },
        {
          icon: '🟠',
          title: '1 to 2.4 g/kg: signs possible',
          body: 'Below the lowest dose where signs have been reported, but close. Call your vet for advice and watch closely for the next 12 to 24 hours.',
          tone: 'amber',
        },
        {
          icon: '🔴',
          title: '2.4 g/kg and above: signs likely',
          body: 'Expect weakness, especially in the back legs, wobbliness, vomiting, tremors or a fever within about 12 hours. Call your vet now. If it was recent, they may make your dog vomit.',
          tone: 'red',
        },
        {
          icon: '🚨',
          title: 'Emergency: when the result goes higher',
          body: 'If the nuts were coated in milk or dark chocolate and the chocolate dose is high, or a very small dog ate a large amount, the calculator moves to emergency. Go to a vet now.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'The next 48 hours',
      heading: 'What to expect after',
      headingAccent: 'a dog eats macadamias',
      lead: 'Most dogs follow the same pattern: signs within hours, then a steady recovery. This is what to watch for, and when to call.',
      items: [
        {
          icon: '⏱️',
          title: 'Within 12 hours: weakness',
          body: 'Most signs start within about 12 hours, often sooner. Weak back legs are the classic one: your dog may seem drunk, drag its feet or struggle to stand up.',
        },
        {
          icon: '🌡️',
          title: 'Fever and tremors',
          body: 'Many dogs run a temperature and shake. A rectal temperature above 103°F (39.4°C) is a reason to call your vet.',
        },
        {
          icon: '🤢',
          title: 'Vomiting and a sore belly',
          body: 'Macadamias are very fatty. Vomiting is common, and a large amount of fat can trigger pancreatitis a day or two later.',
        },
        {
          icon: '🛌',
          title: 'Recovery in 24 to 48 hours',
          body: 'Most dogs are back to normal within one to two days, and deaths are very rare. Keep your dog quiet, cool and close to water while it recovers.',
        },
        {
          icon: '🐚',
          title: 'Shells and blockages',
          body: 'Swallowed shell pieces can block the gut. Repeated vomiting, a swollen belly, straining or no poop for a day need a vet.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why macadamias',
      headingAccent: 'affect dogs',
      paragraphs: [
        'Nobody knows exactly what in macadamia nuts makes dogs ill. So far, poisoning has only been reported in dogs, and they react in a consistent way: weakness, wobbly back legs, vomiting, tremors and a raised temperature.',
        'The good news is that macadamias are rarely dangerous on their own. Most dogs recover within 24 to 48 hours with rest, and many need only supportive care. The bigger risks often come from what the nuts are mixed with.',
        'Macadamias turn up in cookies, chocolates, trail mix and granola bars, often next to ingredients that are more dangerous than the nuts themselves. Always check the package.',
      ],
      bullets: [
        'Chocolate-covered macadamias add theobromine. Dark chocolate is the bigger worry.',
        'Trail mix and fruit bars can contain raisins, which can damage the kidneys.',
        'Sugar-free baked goods can contain xylitol, which crashes blood sugar.',
        'The high fat content can trigger pancreatitis, especially in small dogs and dogs that have had it before.',
      ],
    },
  ],
  faq: [
    {
      question: 'How many macadamia nuts are toxic to a dog?',
      answer:
        'Signs have been reported from about 2.4 g per kilo of body weight, which is roughly one nut for every 2 lb your dog weighs. A 20 lb dog may show signs after about 9 nuts, and a 5 lb dog after 2 or 3. Nut size varies, so treat these as rough numbers.',
    },
    {
      question: 'Can macadamia nuts kill a dog?',
      answer:
        'Deaths are very rare. Most dogs recover within 24 to 48 hours. The real danger is usually something else in the snack: dark chocolate, raisins or xylitol, or a blockage from shells. Check the package for those.',
    },
    {
      question: 'How long after eating macadamia nuts do symptoms start?',
      answer:
        'Usually within 12 hours, sometimes within a few. Weakness and wobbly back legs are the most typical signs, along with vomiting, tremors and fever. Most signs fade within one to two days.',
    },
    {
      question: 'My dog ate a white chocolate macadamia cookie. Is that bad?',
      answer:
        'White chocolate has almost no theobromine, so the chocolate is not the problem. Count the nuts: most cookies hold two or three. Use the cookie option in the calculator. The sugar and butter can still upset the stomach.',
    },
    {
      question: 'Are other nuts toxic to dogs?',
      answer:
        'Macadamias are the nut most clearly linked to poisoning. Black walnuts and any moldy nuts can cause tremors and seizures. Almonds, pecans and pistachios are not poisonous in the same way, but they are fatty and can cause stomach upset or blockages. Plain, unsalted peanuts in small amounts are usually fine.',
    },
    {
      question: 'What will the vet do?',
      answer:
        'If your dog ate the nuts within the last hour or two, your vet may make it vomit and give activated charcoal. Dogs with signs usually get supportive care such as fluids, help bringing a fever down, and rest. Most are back to normal within two days.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates the dose of macadamia nuts a dog has eaten from the number of nuts, chocolates or cookies and the dog\'s weight, and gives the risk level, expected signs and next steps.',
}
