import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-sleep-calculator',
  metaTitle: 'How Much Should a Dog Sleep? Dog Sleep Calculator by Age',
  metaDescription:
    'See how many hours a day your dog or puppy should sleep for its age, size and activity, with a night and nap split, a puppy nap schedule and signs to watch for.',
  h1: 'How many hours should',
  h1Accent: 'my dog sleep?',
  intro:
    'Choose your dog\'s age, size and activity level to see a healthy daily sleep range, how it splits between night and naps, and what to do if your dog sleeps a lot more or less.',
  micro: 'Typical ranges from veterinary and behavior guidance · Puppy nap schedule included · Compare with your own dog',
  proof: [
    { strong: '4 life stages', text: 'from young puppy to senior' },
    { strong: 'Night and naps', text: 'split for your dog' },
    { strong: 'A puppy nap schedule', text: 'built around short awake windows' },
  ],
  sections: [
    {
      kind: 'table',
      label: 'Quick reference',
      heading: 'Hours of sleep by age',
      headingAccent: 'and size',
      lead: 'Find your dog\'s life stage on the left and its adult size across the top. Totals count naps and dozing, not just the night.',
      columns: ['Age', 'Toy, small, medium', 'Large', 'Giant'],
      rows: [
        ['Puppy under 4 months', '18–20 h', '18–20 h', '18–20 h'],
        ['Puppy 4–12 months', '15–18 h', '16–19 h', '17–20 h'],
        ['Adult', '12–14 h', '13–15 h', '14–16 h'],
        ['Senior', '14–18 h', '15–19 h', '16–20 h'],
      ],
      note: 'Large: 51 to 100 lb (23 to 45 kg). Giant: over 100 lb (45 kg). Working dogs may sleep about an hour less. These are typical ranges, not targets.',
    },
    {
      kind: 'prose',
      label: 'The why',
      heading: 'Why dogs sleep',
      headingAccent: 'so much more than we do',
      paragraphs: [
        'Dogs sleep in many short bouts spread over the day and night instead of one long block. They also spend a lot of time dozing: lying still with their eyes half closed, ready to jump up if the doorbell rings. Add it all up and an adult dog rests for half the day or more.',
        'Sleep does real work. Puppies grow and sort through what they learned while they sleep, and a well-rested puppy finds it easier to learn. Older dogs need more rest to recover, and big dogs spend more energy simply moving their bodies around.',
        'How much a dog sleeps also depends on its day. Dogs with little to do sleep out of boredom, while dogs in busy homes may not get enough deep rest at all. The goal is not a number but a dog that settles easily and wakes up bright.',
      ],
    },
    {
      kind: 'cards',
      label: 'Life stages',
      heading: 'What healthy sleep looks like',
      headingAccent: 'at each age',
      cards: [
        { icon: '🐶', title: 'Young puppies', body: 'Up to 20 hours a day, in short naps between bursts of play. They need help switching off: a crate or pen in a quiet spot works well.' },
        { icon: '🐕', title: 'Adolescents', body: 'Awake for longer and full of energy, but still need 15 to 18 hours. Skipped naps show up as mouthing, zoomies and selective hearing.', tone: 'amber' },
        { icon: '🦮', title: 'Adults', body: 'About 12 to 14 hours, mostly at night plus a few naps. Many dogs match their sleep to the rhythm of the household.' },
        { icon: '🐾', title: 'Seniors', body: 'Back up to 14 to 18 hours, often with lighter, more broken nights. New restlessness or pacing at night deserves a vet check.', tone: 'amber' },
      ],
    },
    {
      kind: 'list',
      label: 'Better rest',
      heading: 'How to help your dog',
      headingAccent: 'sleep better',
      items: [
        { icon: '🛏️', title: 'A bed in a calm spot', body: 'Away from doorways and foot traffic, warm and free of drafts. Many dogs like a bed with raised sides to lean on.' },
        { icon: '⏰', title: 'The same times every day', body: 'A steady routine for meals, walks and bedtime makes it easier for your dog to wind down.' },
        { icon: '🧠', title: 'Tire the brain, not just the legs', body: 'Sniffing walks, puzzle feeders and short training games tire a dog in a calmer way than more running.' },
        { icon: '🌙', title: 'A late, boring last potty break', body: 'Keep the final trip outside short and quiet, right before bed, so your dog goes back to sleep easily.' },
        { icon: '🔇', title: 'Protect nap time', body: 'Teach children to leave a sleeping dog alone. A dog woken suddenly can startle and snap.' },
      ],
    },
  ],
  faq: [
    {
      question: 'How many hours a day should a dog sleep?',
      answer:
        'Most adult dogs sleep 12 to 14 hours a day, counting naps and dozing. Puppies under 4 months need 18 to 20 hours, older puppies 15 to 18, and seniors 14 to 18. Large and giant breeds tend to sleep 1 to 2 hours more than small dogs.',
    },
    {
      question: 'Is it normal for my puppy to sleep all day?',
      answer:
        'Yes. Young puppies can sleep up to 20 hours a day, waking for short bursts of play, food and potty breaks. That is fine as long as your puppy is lively and eating well when awake. A puppy that is hard to wake, floppy or not eating needs a vet the same day.',
    },
    {
      question: 'Why does my puppy bite more when it is tired?',
      answer:
        'Overtired puppies lose what little self-control they have. Instead of slowing down, they get wired: more biting, zoomies and grabbing at clothes. A nap after every 1 to 2 hours awake, in a crate or pen in a quiet room, usually calms the evening chaos.',
    },
    {
      question: 'Why is my senior dog awake at night?',
      answer:
        'Joint pain, needing to pee more often, failing eyesight or hearing, and canine cognitive decline can all break up an older dog\'s sleep. Many of these can be treated or eased, so talk to your vet, especially if your dog paces, pants or seems confused at night.',
    },
    {
      question: 'Do working and very active dogs need less sleep?',
      answer:
        'A little less at night, sometimes. But they still need real downtime to recover, ideally a quiet spot where they are off duty. A busy dog that never settles is not tougher, just tired.',
    },
    {
      question: 'Do dogs dream?',
      answer:
        'Very likely. Dogs go through the same broad sleep stages as people, including REM sleep, when twitching paws, soft woofs and moving eyes are common. Let a dreaming dog sleep: waking it suddenly can startle it.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates how many hours a day a dog or puppy should sleep from its age, size and activity level, with a night and nap split, a puppy nap schedule and warning signs.',
}
