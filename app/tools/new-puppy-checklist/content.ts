import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/new-puppy-checklist',
  metaTitle: 'New Puppy Checklist: What to Buy and What It Will Cost',
  metaDescription:
    'An interactive new puppy checklist sorted by when you need each item, with 2026 US price estimates for your dog\'s size and budget. Tick items off as you go.',
  h1: 'New puppy checklist',
  h1Accent: 'with a real budget',
  intro:
    'Tell us about your dog and your home. You get a shopping and to-do list sorted by when you need each item, with a price for each and live totals as you tick things off.',
  micro: '2026 US price estimates · Adjusts for size, home and budget · Ticks saved on this device',
  wide: true,
  proof: [
    { strong: 'Over 30 items', text: 'sorted by when you need them' },
    { strong: 'Puppy or adult', text: 'each list fits the dog' },
    { strong: 'Live totals', text: 'as you tick things off' },
  ],
  sections: [
    {
      kind: 'table',
      label: 'Startup costs',
      heading: 'What a new puppy costs',
      headingAccent: 'in the first month',
      lead: 'The essentials on the checklist for a puppy in a house with a yard, by adult size and budget.',
      columns: ['Adult size', 'Basic', 'Mid-range', 'Premium'],
      rows: [
        ['Small (up to 20 lb)', 'about $550', 'about $920', 'about $1,690'],
        ['Medium (21–50 lb)', 'about $600', 'about $1,020', 'about $1,890'],
        ['Large (51–100 lb)', 'about $660', 'about $1,120', 'about $2,110'],
        ['Giant (over 100 lb)', 'about $750', 'about $1,270', 'about $2,420'],
      ],
      note: 'Includes supplies, the first vet visit, puppy vaccines, a microchip, a license and a puppy class. Pet insurance, spay or neuter and nice-to-have items are extra, and so is the adoption fee or purchase price. 2026 US estimates: prices vary by brand, store and city.',
    },
    {
      kind: 'steps',
      label: 'Before day one',
      heading: 'Puppy-proof your home',
      headingAccent: 'in an afternoon',
      lead: 'A puppy explores with its mouth. A little setup now saves chewed cables, ruined shoes and an emergency vet bill later.',
      steps: [
        {
          title: 'Get down to puppy height',
          body: 'Sit on the floor in each room your puppy will use. Anything you can reach from there, your puppy can reach too: cables, shoes, socks, kids\' toys and the trash can.',
        },
        {
          title: 'Lock away the dangerous stuff',
          body: 'Medicines, sugar-free gum with xylitol, chocolate, cleaning products, rat bait and antifreeze all go up high or behind a closed door. Check your houseplants too: sago palm is very toxic to dogs.',
        },
        {
          title: 'Set up a safe zone',
          body: 'Put the crate or playpen in a room where the family spends time, not in a garage or basement. Add the bed, a water bowl and a couple of chew toys.',
        },
        {
          title: 'Pick a potty spot',
          body: 'Choose one spot outside and take your puppy there every time. In an apartment, plan the quickest route down, and keep pads for nights if you need them.',
        },
        {
          title: 'Agree on house rules',
          body: 'Decide as a family whether the dog is allowed on the sofa or upstairs and which word means potty. Mixed messages slow training more than anything else.',
        },
      ],
    },
    {
      kind: 'cards',
      label: 'Puppy or adult',
      heading: 'What changes when',
      headingAccent: 'you adopt an adult dog',
      lead: 'Most of the list is the same. These are the items the checklist swaps when you choose an adult dog.',
      cards: [
        {
          icon: '🏠',
          title: 'House training gear',
          body: 'Puppies need a crate divider, often a playpen and, in apartments, pads for the night. Most adult dogs are at least partly house trained, so a crate and a baby gate are usually enough.',
        },
        {
          icon: '💉',
          title: 'Vet care',
          body: 'Puppies need a series of vaccines every 3 to 4 weeks until about 16 weeks. Adult dogs usually need only boosters, and most shelter dogs are already microchipped and spayed or neutered.',
        },
        {
          icon: '🦴',
          title: 'Chews and beds',
          body: 'Teething puppies destroy beds and need soft rubber chews. Adult dogs can usually have a good bed from day one and tougher chew toys sized so they cannot be swallowed.',
          tone: 'amber',
        },
        {
          icon: '🎓',
          title: 'Training',
          body: 'A puppy class teaches social skills during the best window for learning them. Adult dogs do better in a basic manners class, or with a private trainer if they are nervous around other dogs.',
          tone: 'amber',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Spend smart',
      heading: 'Where to save and',
      headingAccent: 'where to spend',
      items: [
        {
          icon: '💸',
          title: 'Save on the first bed',
          body: 'Puppies chew and have accidents. A cheap washable pad does the job until your puppy is past teething and reliably house trained.',
        },
        {
          icon: '📦',
          title: 'Buy one crate, not two',
          body: 'A wire crate sized for the adult dog, with a divider, lasts for years. A secondhand crate is fine too, as long as you clean it well.',
        },
        {
          icon: '🧸',
          title: 'Rotate a few toys',
          body: 'Five toys rotated every few days feel newer than twenty left in a pile. Add a puzzle toy once you know what your dog enjoys.',
        },
        {
          icon: '🚗',
          title: 'Spend on car safety',
          body: 'A loose dog in a crash is a danger to everyone in the car. Choose a harness or crate that has been crash-tested, not just labeled for travel.',
        },
        {
          icon: '🎓',
          title: 'Spend on early training',
          body: 'A good puppy or manners class costs less than fixing problem behavior later. It is the best value on the whole list.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The first week',
      heading: 'Your first week',
      headingAccent: 'together',
      paragraphs: [
        'Keep the first few days quiet. A new home is a lot to take in, even for a confident dog. Hold off on visitors and busy outings, and let your dog explore one or two rooms at a time.',
        'Start a routine on day one: meals, potty breaks, play and naps at about the same times each day. Young puppies need to go out after waking, after eating, after play and every hour or two in between. Praise and reward every success outside.',
        'Book the first vet visit within the first few days, even if your dog seems healthy. Bring the records from the breeder or shelter, a stool sample if the clinic asks for one, and your questions about food, vaccines and parasite prevention.',
      ],
      bullets: [
        'Expect a few accidents. Clean them with enzyme cleaner and never punish.',
        'Let your dog sleep a lot. Puppies need most of the day to rest and grow.',
        'Hand out treats for calm behavior, not just for tricks.',
        'Practice short alone times from the start so leaving later is not a shock.',
      ],
    },
  ],
  faq: [
    {
      question: 'What do I need before bringing a puppy home?',
      answer:
        'At minimum: a crate with a divider, a washable bed, bowls, the same food the breeder or shelter used, a collar with an ID tag, a leash and harness, poop bags, enzyme cleaner, training treats, chew toys and a safe way to travel home. A playpen or baby gate makes the first weeks much easier.',
    },
    {
      question: 'How much does it cost to bring home a new puppy?',
      answer:
        'The essentials for the first month usually cost about $550 to $2,400 in the US, depending on your dog\'s size and how much you spend on gear. That covers supplies, the first vet visit, vaccines, a microchip, a license and a puppy class, but not the adoption fee or purchase price, insurance or spay and neuter surgery.',
    },
    {
      question: 'Do I really need a crate for my puppy?',
      answer:
        'It is not required, but most trainers recommend one. A crate gives your puppy a safe place to sleep, helps with house training because dogs avoid soiling their bed, and keeps your puppy out of trouble when you cannot watch. Introduce it slowly with treats and never use it as punishment.',
    },
    {
      question: 'When should a new puppy see the vet?',
      answer:
        'Within the first few days, even if it seems healthy. Many breeder and shelter contracts ask for an early vet check. The vet will examine your puppy, plan the rest of the vaccine series and start parasite prevention. Bring every record you were given.',
    },
    {
      question: 'Do I need puppy pads?',
      answer:
        'Not always. They help in apartments, on high floors and overnight with very young puppies. If you have a yard and can get outside quickly, skipping pads often makes house training faster, because your puppy learns one rule: potty happens outside.',
    },
    {
      question: 'What should I not buy for a new puppy yet?',
      answer:
        'Hold off on an expensive bed until teething is over, a retractable leash while you are training, a huge toy haul before you know what your dog likes, and a large bag of new food before you know it suits your puppy. Collars and harnesses will need resizing as your puppy grows, so buy adjustable ones.',
    },
  ],
  schemaDescription:
    'Free interactive new puppy checklist that builds a shopping and to-do list for a puppy or adult dog, adjusted for size, home and budget, with 2026 US price estimates per item and live totals that are saved in the browser.',
}
