import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/cost-of-owning-a-dog-calculator',
  metaTitle: 'Cost of Owning a Dog Calculator: Monthly and Lifetime Cost',
  metaDescription:
    'Estimate what your dog will cost per month, per year and over its lifetime, with 2026 US prices for food, vet care, insurance, grooming, daycare and boarding.',
  h1: 'How much does a dog',
  h1Accent: 'really cost?',
  intro:
    'Pick your dog\'s size, age and how you plan to care for it. You get the first-year cost, the monthly and yearly cost after that, and a lifetime total by category.',
  micro: '2026 US price estimates · Senior years priced separately · Shows your biggest cost driver',
  proof: [
    { strong: '12 cost categories', text: 'from food to boarding' },
    { strong: 'First year to lifetime', text: 'in today\'s dollars' },
    { strong: '2026 US prices', text: 'for every size of dog' },
  ],
  sections: [
    {
      kind: 'table',
      label: 'Typical costs',
      heading: 'What a dog costs',
      headingAccent: 'by size',
      lead: 'A puppy with mid-range kibble, grooming at home, pet insurance, no walker or daycare and a week of boarding a year.',
      columns: ['Adult size', 'First year', 'Per month after', 'Per year after', 'Lifetime'],
      rows: [
        ['Small (up to 20 lb), about 15 years', '$3,160', '$165', '$1,975', '$32,850'],
        ['Medium (21–50 lb), about 13 years', '$4,000', '$223', '$2,675', '$37,900'],
        ['Large (51–100 lb), about 11 years', '$4,985', '$292', '$3,505', '$42,105'],
        ['Giant (over 100 lb), about 9 years', '$6,115', '$371', '$4,455', '$43,375'],
      ],
      note: 'No purchase price included. Senior years cost more than the "per year after" figure because of extra vet checks and higher insurance premiums. 2026 US estimates in today\'s dollars: prices vary by city and provider.',
    },
    {
      kind: 'cards',
      label: 'Where the money goes',
      heading: 'The six costs that',
      headingAccent: 'add up fastest',
      lead: 'Food and vet care are the costs every owner pays. The choices you make about care while you are out decide whether the total is modest or very large.',
      cards: [
        {
          icon: '🥣',
          title: 'Food',
          body: 'About $15 to $110 a month for kibble, depending on size and quality. Fresh-cooked delivery food runs about three times the price of a mid-range kibble.',
        },
        {
          icon: '🩺',
          title: 'Vet care and prevention',
          body: 'Roughly $300 to $700 a year for check-ups, vaccines and tests, plus $200 to $500 for flea, tick and heartworm prevention. Seniors need checks twice a year.',
        },
        {
          icon: '🛡️',
          title: 'Pet insurance',
          body: 'About $30 to $90 a month for accident and illness cover, depending on size, breed, age and where you live. Premiums rise as your dog gets older.',
        },
        {
          icon: '✂️',
          title: 'Grooming',
          body: 'Brushing, baths and nails at home cost little. A groomer charges about $50 to $120 a visit, and curly or long coats need one every 6 to 8 weeks.',
        },
        {
          icon: '🚶',
          title: 'Care while you are out',
          body: 'A walker costs about $20 to $30 a walk and daycare $30 to $45 a day. A walk every workday can cost more than every other line combined.',
          tone: 'amber',
        },
        {
          icon: '🧳',
          title: 'Boarding and sitters',
          body: 'About $40 to $75 a night at a kennel or with a sitter, and more around holidays. Two weeks away can add about $900 for a large dog.',
          tone: 'amber',
        },
      ],
    },
    {
      kind: 'steps',
      label: 'How it works',
      heading: 'How the calculator',
      headingAccent: 'builds your estimate',
      steps: [
        {
          title: 'Count the years ahead',
          body: 'It starts from a typical lifespan for the size: 15 years for small dogs, 13 for medium, 11 for large and 9 for giant breeds. A puppy counts all of them, an adult is assumed to be about 4, and a senior is in the last quarter of its expected life.',
        },
        {
          title: 'Add the one-off costs',
          body: 'The first year includes the adoption or purchase price, setup supplies and a training class. Puppies add the vaccine series, a microchip and spay or neuter surgery. Adopted adults add a first exam and any missing boosters.',
        },
        {
          title: 'Add the yearly costs',
          body: 'Food, treats and supplies, routine vet care, parasite prevention, insurance, grooming, walkers or daycare and boarding are priced for your dog\'s size and your choices.',
        },
        {
          title: 'Price the senior years',
          body: 'From about the last quarter of the lifespan, the estimate adds $300 a year for twice-yearly checks and bloodwork, and raises insurance by half.',
        },
        {
          title: 'Total it in today\'s dollars',
          body: 'The lifetime figure does not add inflation, so you can compare it with what you spend today. It also leaves out emergencies, which is why an emergency fund matters.',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Saving money',
      heading: 'Ways to spend less',
      headingAccent: 'without cutting corners',
      items: [
        {
          icon: '🏠',
          title: 'Adopt',
          body: 'Shelter and rescue fees often include vaccines, a microchip and spay or neuter, which would cost several hundred dollars on their own.',
        },
        {
          icon: '⚖️',
          title: 'Keep your dog lean',
          body: 'A lean dog eats less and has fewer joint problems later. Extra weight is one of the most common avoidable drivers of vet bills.',
        },
        {
          icon: '🪥',
          title: 'Brush the teeth',
          body: 'A few minutes a day can push back the need for dental cleanings and extractions, which are among the most common vet procedures in older dogs.',
        },
        {
          icon: '🛒',
          title: 'Buy in bulk, but not too much',
          body: 'Larger bags of food and multi-month packs of prevention are cheaper per dose. Buy only what your dog will use before it goes stale or expires.',
        },
        {
          icon: '🤝',
          title: 'Swap care with friends',
          body: 'Trading walks or pet-sitting with a trusted neighbor or friend can save hundreds a year on walkers and boarding.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The unexpected',
      heading: 'Plan for the bills',
      headingAccent: 'you cannot predict',
      paragraphs: [
        'The biggest swing in what a dog costs is not food or grooming. It is health. A dog that stays healthy may never cost more than the routine figures above, while a single emergency can cost as much as a year of normal care.',
        'Swallowed objects, torn knee ligaments, bloat and serious infections are common reasons for large bills. Emergency surgery often runs $2,000 to $5,000, and some treatments cost more. Chronic conditions such as allergies, diabetes or arthritis add a steady monthly cost for the rest of a dog\'s life.',
        'You have two ways to prepare, and many owners use both. Pet insurance spreads the risk for a monthly premium, and is cheapest when you start young, before any condition counts as pre-existing. An emergency fund covers the deductible and anything insurance excludes.',
      ],
      bullets: [
        'Aim for an emergency fund of $1,000 to $3,000, built up over the first year or two.',
        'Ask your vet for an estimate before any planned procedure, and ask about payment plans.',
        'Budget more for the senior years, when check-ups, bloodwork and medicines add up.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much does a dog cost per month?',
      answer:
        'With mid-range kibble, grooming at home and pet insurance, most dogs cost about $165 to $370 a month in the US after the first year, depending on size. A walker every workday can push it past $750 a month, and fresh-cooked food or a professional groomer adds more on top.',
    },
    {
      question: 'How much does a dog cost per year?',
      answer:
        'About $2,000 to $4,500 a year for most dogs with routine care, insurance and a week of boarding. The first year costs more, often $3,000 to $6,000, because of one-off costs such as supplies, puppy vaccines, spay or neuter and training.',
    },
    {
      question: 'What is the lifetime cost of owning a dog?',
      answer:
        'From puppy to old age, a dog with mid-range choices costs roughly $33,000 to $43,000 in today\'s dollars, before emergencies. Regular dog walking or daycare can push the lifetime total past $100,000.',
    },
    {
      question: 'Are big dogs more expensive than small dogs?',
      answer:
        'Yes, each year. Big dogs eat more and pay more for prevention, insurance, grooming and boarding. But small dogs usually live several years longer, so the lifetime gap is smaller than the yearly one: about $33,000 for a small dog against about $43,000 for a giant breed with the same choices.',
    },
    {
      question: 'Is pet insurance worth it?',
      answer:
        'It depends on your savings and your appetite for risk. For a medium dog, insurance costs around $600 a year, while one emergency can cost $2,000 to $5,000 or more. If a bill that size would be hard to pay, insurance is usually worth it. If you choose to skip it, put the premium into an emergency fund every month instead.',
    },
    {
      question: 'How much should I save for dog emergencies?',
      answer:
        'Many owners aim for $1,000 to $3,000. That covers most single emergencies or an insurance deductible with room to spare. Build it up over the first year or two, and top it up when your dog becomes a senior.',
    },
  ],
  schemaDescription:
    'Free dog cost calculator that estimates the first-year, monthly, yearly and lifetime cost of owning a dog from its size, age and care choices, with a breakdown by category and 2026 US price estimates.',
}
