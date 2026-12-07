import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-parasite-prevention-planner',
  metaTitle: 'Dog Parasite Prevention Planner: Flea, Tick & Worm Schedule',
  metaDescription:
    'Plan your dog\'s flea, tick, heartworm and worm protection from where you live and how it spends its days. See the risk for each parasite and how often to treat.',
  h1: 'Which parasite protection',
  h1Accent: 'does my dog need?',
  intro:
    'Pick your region and tick what your dog gets up to. You get a plan for fleas, ticks, heartworm, worms and lungworm: the risk for your dog, how often to treat and what to watch for.',
  micro: 'Based on CAPC, ESCCAP and American Heartworm Society guidance · US, Canada, UK, Australia and Europe · Your vet picks the products',
  wide: true,
  proof: [
    { strong: '8 parasite groups', text: 'from fleas to lungworm' },
    { strong: '6 regions', text: 'with local risks built in' },
    { strong: 'A risk level for each', text: 'based on your dog\'s lifestyle' },
  ],
  sections: [
    {
      kind: 'cards',
      label: 'The usual suspects',
      heading: 'The parasites',
      headingAccent: 'that matter most',
      lead: 'Some live on the skin, some in the gut, and one in the heart. Each needs a different kind of protection, which is why one product rarely covers everything.',
      cards: [
        { icon: '🪲', title: 'Fleas', body: 'The most common parasite in dogs. They cause itching and skin allergies, pass on tapeworm and can fill a home with eggs within weeks.' },
        { icon: '🕷️', title: 'Ticks', body: 'They wait in grass and woods and spread Lyme disease, ehrlichiosis and anaplasmosis. In Australia, the paralysis tick can kill.', tone: 'amber' },
        { icon: '🦟', title: 'Heartworm', body: 'Spread by mosquitoes. The worms grow in the heart and lungs over months. Prevention is simple; treatment is long and hard on the dog.', tone: 'red' },
        { icon: '🪱', title: 'Intestinal worms', body: 'Roundworms, hookworms and whipworms steal nutrients, upset the gut and can pass to people, especially young children.' },
        { icon: '🐌', title: 'Lungworm', body: 'Caught from slugs and snails in the UK and Europe. It can cause coughing, tiredness and dangerous bleeding.', tone: 'amber' },
        { icon: '🍚', title: 'Tapeworm', body: 'Picked up by swallowing fleas or eating prey and raw meat. The segments look like grains of rice near the tail.' },
      ],
    },
    {
      kind: 'table',
      label: 'The general rules',
      heading: 'How often to treat',
      headingAccent: 'each parasite',
      lead: 'These are the starting points the main parasite guidelines use. The planner above adjusts them for your region and your dog.',
      columns: ['Parasite', 'Typical interval', 'Guidance'],
      rows: [
        ['Fleas', 'Monthly, all year', 'CAPC; all year in heated homes'],
        ['Ticks', 'Monthly or longer-acting, all year in warm areas', 'CAPC, ESCCAP'],
        ['Heartworm', 'Monthly, all year, plus a yearly test', 'American Heartworm Society'],
        ['Worms in puppies', 'Every 2 weeks from 2 to 8 weeks, then monthly to 6 months', 'CAPC'],
        ['Worms in adults', 'At least 4 times a year, monthly if high risk', 'ESCCAP'],
        ['Lungworm', 'Monthly in risk areas', 'ESCCAP (UK and Europe)'],
        ['Stool test', '4 times in the first year, then 1–2 times a year', 'CAPC'],
      ],
      note: 'Intervals also depend on the product: some flea and tick treatments last one month, others several. Your vet matches the product to the plan.',
    },
    {
      kind: 'list',
      label: 'Lifestyle risks',
      heading: 'What raises your dog\'s',
      headingAccent: 'parasite risk',
      items: [
        { icon: '🌲', title: 'Woods and long grass', body: 'Ticks wait on grass tips and brush for a passing host. A quick check after every walk catches them before they can pass on disease.' },
        { icon: '🐌', title: 'Scavenging and hunting', body: 'Slugs, snails, rodents, poop and carcasses carry worms, tapeworm and lungworm. Dogs that eat them need more frequent worming.' },
        { icon: '🥩', title: 'Raw food', body: 'Raw meat and organs can carry tapeworm cysts and other parasites. Regular stool tests help catch what wormers miss.' },
        { icon: '👶', title: 'Young children at home', body: 'Roundworm eggs in soil can infect children who put their hands in their mouths. Monthly worming and quick poop pickup protect them.' },
        { icon: '✈️', title: 'Travel', body: 'Warmer regions bring heartworm, sandflies and new kinds of ticks. Some countries also require a tapeworm treatment before you arrive.' },
        { icon: '🐈', title: 'Cats in the home', body: 'Fleas move freely between pets, so every animal needs treatment at the same time, each with a product made for its species.' },
      ],
    },
    {
      kind: 'steps',
      label: 'Doing it right',
      heading: 'Getting treatments',
      headingAccent: 'right every time',
      steps: [
        { title: 'Weigh your dog', body: 'Doses go by weight band. A dog that has grown or put on weight can end up underdosed, and the treatment then seems not to work.' },
        { title: 'Treat on the same date each month', body: 'Pick a date that is easy to remember, like the 1st, and set a repeating reminder. Late doses leave gaps, especially for heartworm.' },
        { title: 'Check the label on bathing and swimming', body: 'Spot-on products need time to spread through the skin oils. The label says how long to wait before a bath or a swim.' },
        { title: 'Treat the home and every pet', body: 'For fleas, wash bedding on hot, vacuum often and treat all dogs and cats at the same time.' },
        { title: 'Keep a record', body: 'Note the date, the product and your dog\'s weight. Your vet will ask, and so will kennels and pet travel checks.' },
      ],
    },
    {
      kind: 'prose',
      label: 'All year round',
      heading: 'Why vets now advise',
      headingAccent: 'protection all year',
      paragraphs: [
        'Parasite control used to follow the seasons: treat in summer, stop when it got cold. Two things changed. Central heating lets fleas breed indoors all winter, and milder winters keep ticks and mosquitoes active for longer.',
        'Gaps are where problems start. A flea population that takes hold in late fall can take months to clear from a home. A single missed heartworm dose can let an infection in that will not show up on a test for around six months.',
        'That is why CAPC and the American Heartworm Society recommend year-round protection across most of North America. In the UK and Europe, ESCCAP bases the plan on each dog\'s own risk, which is what this planner does too.',
      ],
    },
  ],
  faq: [
    {
      question: 'How often should I deworm my dog?',
      answer:
        'Adult dogs should be wormed at least four times a year, or monthly if they hunt, scavenge, eat raw food or live with young children, according to ESCCAP. Puppies need worming every 2 weeks from 2 to 8 weeks old, then monthly until 6 months (CAPC). In North America, most monthly heartworm preventives also treat the common gut worms.',
    },
    {
      question: 'Does my dog need flea and tick treatment in winter?',
      answer:
        'Usually, yes. Fleas keep breeding indoors in heated homes, and adult ticks become active on mild winter days. CAPC recommends protection all year. In very cold areas your vet may agree to a winter break, but restarting late often leads to a flea problem in spring.',
    },
    {
      question: 'Do dogs in the UK need heartworm prevention?',
      answer:
        'Not at home. Heartworm is not established in the UK. Dogs that travel to southern Europe, the US or other places where it is found do need it: usually monthly while away and for one month after coming home, as your vet directs.',
    },
    {
      question: 'Can I use my dog\'s flea treatment on my cat?',
      answer:
        'No. Some dog flea and tick products contain permethrin, which is highly toxic to cats. Even close contact with a freshly treated dog can make a cat ill. Use only products made for cats, and keep cats away from your dog until a spot-on has dried.',
    },
    {
      question: 'What are the signs my dog has worms?',
      answer:
        'Many dogs show no signs at all, which is why routine worming and stool tests matter. When there are signs, look for scooting, rice-like segments near the tail, a pot belly in puppies, diarrhea, vomiting, weight loss or a dull coat. Lungworm can cause coughing or unusual bleeding.',
    },
    {
      question: 'Can people catch parasites from dogs?',
      answer:
        'Some, yes. Roundworm and hookworm larvae can infect people, children most of all. Fleas bite people too, and the fox tapeworm found in parts of Europe can cause serious liver disease. Regular treatment, picking up poop quickly and washing hands keep the risk very low.',
    },
  ],
  schemaDescription:
    'Free planner that builds a flea, tick, heartworm, worm and lungworm prevention schedule for a dog from its region and lifestyle, following CAPC, ESCCAP and American Heartworm Society guidance.',
}
