import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-grooming-schedule',
  metaTitle: 'Dog Grooming Schedule: Brushing, Bathing, Nails & Teeth',
  metaDescription:
    'Get a grooming routine for your dog\'s coat: how often to brush, bathe, trim nails, clean ears and brush teeth, plus the right tools and a weekly checklist.',
  h1: 'A grooming routine',
  h1Accent: 'built for your dog\'s coat',
  intro:
    'Tell us about your dog\'s coat, ears, lifestyle and age. You get how often to brush, bathe, trim nails and clean teeth and ears, the tool for each job and a checklist for this week.',
  micro: 'Covers 5 coat types · Teeth care follows the AAHA dental guidelines · Weekly checklist included',
  wide: true,
  proof: [
    { strong: '5 coat types', text: 'from smooth to wire' },
    { strong: 'Every grooming job', text: 'with how often, how and which tool' },
    { strong: 'A weekly checklist', text: 'to tick off as you go' },
  ],
  sections: [
    {
      kind: 'table',
      label: 'By coat type',
      heading: 'How often to brush and bathe,',
      headingAccent: 'by coat type',
      lead: 'The coat decides most of the routine. Find your dog\'s coat below, or use the tool above for a routine that also covers ears, face, age and lifestyle.',
      columns: ['Coat', 'Examples', 'Brushing', 'Bathing', 'Extra care'],
      rows: [
        ['Smooth or short', 'Boxer, Dalmatian, Greyhound', 'Weekly', 'Every 6–8 weeks', 'A rubber brush lifts loose hair'],
        ['Double coat', 'Husky, German Shepherd, Lab', '2–3 times a week, daily when shedding', 'Every 6–12 weeks', 'Never shave it'],
        ['Long and silky', 'Yorkie, Maltese, Shih Tzu', 'Daily', 'Every 3–4 weeks', 'A trim every 6–8 weeks'],
        ['Curly', 'Poodle, Bichon, Doodles', 'Every 1–2 days', 'Every 3–4 weeks', 'Professional groom every 4–6 weeks'],
        ['Wire', 'Schnauzer, Border Terrier', 'Weekly', 'Every 6–8 weeks', 'Hand-stripping a few times a year'],
      ],
      note: 'Dogs with skin allergies should be bathed as their vet directs. Swimmers need a fresh-water rinse after every swim.',
    },
    {
      kind: 'cards',
      label: 'Beyond the coat',
      heading: 'The grooming jobs',
      headingAccent: 'people forget',
      lead: 'A shiny coat is the easy part. These four jobs matter more for your dog\'s health, and they are the ones most often skipped.',
      cards: [
        { icon: '🦷', title: 'Teeth', body: 'Most dogs have some dental disease by middle age. Daily brushing is best, and at least three times a week makes a real difference. Use dog toothpaste only.', tone: 'red' },
        { icon: '💅', title: 'Nails', body: 'Long nails change the way a dog stands and can strain its joints. If you hear clicking on the floor, it is time for a trim.', tone: 'amber' },
        { icon: '👂', title: 'Ears', body: 'Floppy ears trap warmth and moisture, which yeast and bacteria love. A weekly look catches infections early.' },
        { icon: '🐾', title: 'Paws', body: 'Mud, grit, road salt and grass seeds collect between the toes. A quick wipe and check after walks prevents sore skin.' },
      ],
    },
    {
      kind: 'steps',
      label: 'Nail trims',
      heading: 'How to trim your dog\'s nails',
      headingAccent: 'without a struggle',
      steps: [
        { title: 'Get your dog used to it first', body: 'Touch the paws, hold a toe, show the clippers, give a treat. Do this for a few days before you cut anything.' },
        { title: 'Find the quick', body: 'On light nails, the quick is the pink part inside. On dark nails you cannot see it, so take tiny slices and stop when a dark dot appears in the middle of the cut end.' },
        { title: 'Trim a little, often', body: 'Taking a sliver every week or two lets the quick shrink back over time, so the nails can get shorter.' },
        { title: 'Have a plan for nicks', body: 'If you cut the quick, press styptic powder or cornstarch on the nail for a minute. Stay calm, give a treat and stop for the day.' },
      ],
    },
    {
      kind: 'list',
      label: 'Health checks',
      heading: 'When grooming turns up',
      headingAccent: 'something for the vet',
      lead: 'Grooming is the most regular health check your dog gets. Book a vet visit if you find any of these.',
      items: [
        { icon: '🔍', title: 'A new lump', body: 'Most are harmless, but only a vet can tell. Note the size and the date you found it.' },
        { icon: '👃', title: 'Smelly or red ears', body: 'Head shaking, scratching, a yeasty smell or brown discharge often mean an ear infection.' },
        { icon: '🦷', title: 'Bleeding gums or broken teeth', body: 'Along with bad breath or chewing on one side, these point to dental pain.' },
        { icon: '🩹', title: 'Hair loss, scabs or hot spots', body: 'Allergies, parasites and skin infections often show up here first.' },
        { icon: '🪲', title: 'Fleas or flea dirt', body: 'Black specks that turn red on a damp paper towel are flea droppings. Treat every pet in the home.' },
      ],
    },
    {
      kind: 'prose',
      label: 'Why it matters',
      heading: 'Regular grooming is about',
      headingAccent: 'health, not looks',
      paragraphs: [
        'Grooming keeps a dog comfortable. Mats pull on the skin and hide sores, long nails make walking awkward, and dirty ears itch. A few minutes a day is far kinder than a big rescue session once things have gone wrong.',
        'It is also the best health check you will ever do. Running your hands over your dog every week means you notice a new lump, a tick, a sore spot or a change in weight long before anyone else would.',
        'Start young if you can, but it is never too late. Short sessions, plenty of treats and stopping while your dog is still relaxed turn grooming into something most dogs accept and many enjoy.',
      ],
    },
  ],
  faq: [
    {
      question: 'How often should I groom my dog?',
      answer:
        'It depends on the coat. Smooth and wire coats need brushing once a week, double coats 2 to 3 times a week, curly coats every 1 to 2 days and long, silky coats every day. Every dog also needs regular nail trims, ear checks and tooth brushing, whatever its coat.',
    },
    {
      question: 'How often should I bathe my dog?',
      answer:
        'Most dogs need a bath every 3 to 12 weeks depending on the coat: every 6 to 8 weeks for smooth and wire coats, 6 to 12 weeks for double coats and 3 to 4 weeks for long and curly coats. Bathe sooner if your dog rolls in something. Dogs with skin allergies should follow their vet\'s plan.',
    },
    {
      question: 'How often should I brush my dog\'s teeth?',
      answer:
        'Every day is best. Vets consider at least three times a week the minimum that makes a difference. Use a soft brush and a toothpaste made for dogs: human toothpaste can contain xylitol, which is toxic to dogs.',
    },
    {
      question: 'How do I know if my dog\'s nails are too long?',
      answer:
        'If you hear clicking on hard floors or the nails touch the ground when your dog stands, they are too long. Most dogs need a trim every 3 to 4 weeks. Dogs that walk a lot on pavement may need fewer trims, but the dewclaws never wear down.',
    },
    {
      question: 'Should I shave my double-coated dog in summer?',
      answer:
        'No. The undercoat helps keep a dog cool as well as warm, and the outer coat protects the skin from sunburn. Shaving can also make the coat grow back patchy. Brushing out the loose undercoat is the better way to help your dog in the heat.',
    },
    {
      question: 'Can I use human shampoo on my dog?',
      answer:
        'Best not. Dog skin is less acidic than human skin, so shampoos made for people can dry it out and cause itching. Use a mild dog shampoo, or a medicated one if your vet prescribes it.',
    },
  ],
  schemaDescription:
    'Free tool that builds a dog grooming and dental routine from coat type, ears, face shape, lifestyle, allergies and age, with how often to brush, bathe, trim nails and clean teeth, plus a weekly checklist.',
}
