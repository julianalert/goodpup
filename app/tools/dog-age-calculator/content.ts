import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-age-calculator',
  metaTitle: 'Dog Age Calculator: Dog Years to Human Years by Size',
  metaDescription:
    'Convert your dog\'s age to human years with a size-based formula, see its life stage and get care tips for that stage. Free, instant, no sign-up.',
  h1: 'How old is my dog',
  h1Accent: 'in human years?',
  intro:
    'Forget "multiply by seven". Enter your dog\'s age and adult size to get a realistic human age, its life stage and what that stage needs from you.',
  micro: 'Size-based formula · Includes the UC San Diego DNA-clock estimate · Care tips for every life stage',
  proof: [
    { strong: '4 size groups', text: 'from toy to giant breeds' },
    { strong: '5 life stages', text: 'puppy to geriatric' },
    { strong: '2 formulas', text: 'size chart and DNA clock' },
  ],
  sections: [
    {
      kind: 'prose',
      label: 'The seven-year myth',
      heading: 'Why one dog year is not',
      headingAccent: 'seven human years',
      paragraphs: [
        'The "times seven" rule came from comparing average lifespans: about 70 years for people, about 10 for dogs. It is easy to remember and wrong at almost every age. A one-year-old dog can have puppies and has its adult teeth and frame, which makes it closer to a 15-year-old teenager than a 7-year-old child.',
        'After that fast start, aging slows down. By the second birthday most dogs are roughly equivalent to a 24-year-old. From then on, size takes over: small dogs age slowly and often live to 15 or more, while giant breeds age quickly and are seniors by 6 or 7.',
        'This calculator uses that pattern. The first two years are the same for every dog, then each extra year adds 4 human years for small dogs, 5 for medium, 6 for large and 7 for giant breeds.',
      ],
    },
    {
      kind: 'table',
      label: 'Quick reference',
      heading: 'Dog years to human years',
      headingAccent: 'chart',
      lead: 'Find your dog\'s age on the left and its adult size across the top.',
      columns: ['Dog age', 'Small', 'Medium', 'Large', 'Giant'],
      rows: [
        ['1 year', '15', '15', '15', '15'],
        ['2 years', '24', '24', '24', '24'],
        ['3 years', '28', '29', '30', '31'],
        ['4 years', '32', '34', '36', '38'],
        ['5 years', '36', '39', '42', '45'],
        ['6 years', '40', '44', '48', '52'],
        ['7 years', '44', '49', '54', '59'],
        ['8 years', '48', '54', '60', '66'],
        ['10 years', '56', '64', '72', '80'],
        ['12 years', '64', '74', '84', '94'],
        ['14 years', '72', '84', '96', '-'],
        ['16 years', '80', '94', '-', '-'],
      ],
      note: 'Small: up to 20 lb (9 kg). Medium: 21 to 50 lb. Large: 51 to 100 lb. Giant: over 100 lb (45 kg). A dash means few dogs of that size reach the age.',
    },
    {
      kind: 'cards',
      label: 'Life stages',
      heading: 'The five stages of',
      headingAccent: 'a dog\'s life',
      lead: 'Vets now group dogs by life stage rather than birthday, because a 7-year-old Great Dane and a 7-year-old Chihuahua have very different needs.',
      cards: [
        { icon: '🐶', title: 'Puppy', body: 'From birth until growth stops: around 9 months for small breeds and up to 2 years for giants. Vaccines, socialization and the right puppy food matter most.' },
        { icon: '🐕', title: 'Young adult', body: 'From the end of growth to about 3 years. Full of energy and still testing limits, so consistent training pays off here.' },
        { icon: '🦮', title: 'Mature adult', body: 'From 3 years until the last quarter of the expected lifespan. Keeping a healthy weight and clean teeth now adds years later.', tone: 'amber' },
        { icon: '🐾', title: 'Senior and geriatric', body: 'The last quarter of the expected lifespan and beyond. Twice-yearly vet checks catch kidney, joint and heart problems early.', tone: 'red' },
      ],
    },
    {
      kind: 'list',
      label: 'Signs of aging',
      heading: 'How to tell your dog',
      headingAccent: 'is getting older',
      lead: 'The calendar is only part of the story. These changes tell you more about how your dog is aging than any formula.',
      items: [
        { icon: '🦴', title: 'Stiffness after rest', body: 'Slow to get up, reluctant on stairs or jumping into the car. Joint pain is very common and very treatable.' },
        { icon: '👁️', title: 'Cloudy eyes', body: 'A blue-grey haze is often normal lens aging. Bumping into things or a sudden change needs a vet check.' },
        { icon: '😴', title: 'More sleep, different sleep', body: 'Older dogs sleep more, but restlessness or pacing at night can be a sign of pain or canine cognitive decline.' },
        { icon: '💧', title: 'Drinking more', body: 'Increased thirst can point to kidney disease, diabetes or hormone problems, all of which are easier to manage when caught early.' },
        { icon: '🦷', title: 'Bad breath', body: 'Strong breath usually means dental disease, which causes pain and can affect the heart and kidneys.' },
      ],
    },
  ],
  faq: [
    {
      question: 'Is one dog year really seven human years?',
      answer:
        'No. Dogs age very fast in the first two years and more slowly after that. A one-year-old dog is roughly like a 15-year-old person, and a two-year-old like a 24-year-old. After that, each year adds about 4 to 7 human years depending on size.',
    },
    {
      question: 'Why do small dogs live longer than big dogs?',
      answer:
        'Large breeds grow much faster and seem to age faster as a result. Studies suggest that every 4 to 5 lb of extra body weight takes about a month off a dog\'s life expectancy. Giant breeds often live 8 to 10 years, while many small breeds live 14 to 16 years.',
    },
    {
      question: 'What is the DNA-clock dog age formula?',
      answer:
        'In 2020, researchers at UC San Diego compared chemical changes on DNA in Labrador Retrievers and people. Their formula is human age = 16 × ln(dog age) + 31. It ages young dogs very quickly (a one-year-old comes out at 31) and slows down a lot later. It was based on one breed, so we show it as a second estimate next to the size-based result.',
    },
    {
      question: 'At what age is a dog considered a senior?',
      answer:
        'Vets usually call a dog senior in the last quarter of its expected lifespan. That is around 11 for small dogs, 10 for medium dogs, 8 for large dogs and 6 to 7 for giant breeds. From then on, check-ups every six months are recommended.',
    },
    {
      question: 'How can I tell my dog\'s age if I adopted it?',
      answer:
        'A vet can estimate age from the teeth, eyes, coat and joints. Puppies are the easiest: adult teeth come in by about 6 months. In adults, tartar build-up, worn teeth, grey hair around the muzzle and cloudy lenses all give clues, though the estimate is usually a range of a few years.',
    },
  ],
  schemaDescription:
    'Free calculator that converts a dog\'s age to human years using a size-based formula and the UC San Diego epigenetic formula, and shows the dog\'s life stage with care tips.',
}
