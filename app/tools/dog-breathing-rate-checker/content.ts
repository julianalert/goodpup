import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-breathing-rate-checker',
  metaTitle: 'Dog Breathing Rate Checker: Normal Breaths Per Minute',
  metaDescription:
    'Count your dog\'s breaths with our tap counter and see if the sleeping or resting breathing rate is normal, high or an emergency. Save readings to track trends.',
  h1: 'Is my dog breathing',
  h1Accent: 'too fast?',
  intro:
    'Tap once for every breath for 30 seconds, or type your own count. You will see whether the resting breathing rate is normal, when to call the vet and when to go now.',
  micro: 'Sleeping-rate method used by veterinary cardiologists · Saves readings on your device only · Not a diagnosis',
  proof: [
    { strong: '30-second tap counter', text: 'no stopwatch or math needed' },
    { strong: 'Under 30 asleep', text: 'the number vets watch' },
    { strong: 'Reading log', text: 'to track a dog with heart disease' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Step by step',
      heading: 'How to count your dog\'s',
      headingAccent: 'breathing rate',
      lead: 'The most useful count is taken while your dog is fast asleep. It takes 30 seconds and you do not need to touch your dog.',
      steps: [
        {
          title: 'Wait until your dog is deeply asleep',
          body: 'Pick a moment when your dog is sound asleep in a cool, quiet room. Skip it if your dog is twitching, paddling or whimpering in a dream: breathing speeds up during dreams.',
        },
        {
          title: 'Watch the chest or the belly',
          body: 'Stand where you can see the side of the chest or the belly. One breath is one full rise and fall. Do not count the fall as a second breath.',
        },
        {
          title: 'Press start and tap for each breath',
          body: 'Use the tap counter above. After a 3-second warning, tap once for every rise and fall until the 30 seconds are up. We double it to get breaths per minute.',
        },
        {
          title: 'Check the details and get the result',
          body: 'Say whether your dog was asleep or awake, whether it has heart disease, and tick any signs of effort. The result tells you whether to relax, recount or call.',
        },
        {
          title: 'Save it and repeat',
          body: 'Save each reading to build a log on your device. For a dog with heart disease, count once a day at about the same time and bring the log to every vet visit.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Breathing rate chart',
      heading: 'Normal breathing rate',
      headingAccent: 'for dogs',
      lead: 'Breaths per minute at rest. These are the lines the checker uses.',
      columns: ['Situation', 'Normal', 'Call your vet', 'Go now'],
      rows: [
        ['Adult, asleep', 'Under 30, often 15–25', 'Over 30 on two counts', 'Over 60, or any effort'],
        ['Adult, awake and calm', 'About 15–35', 'Over 40', 'Over 60, or any effort'],
        ['Puppy under 1 year, at rest', 'Up to about 40', 'Over 40', 'Over 60, or any effort'],
        ['Dog with heart disease, asleep', 'Under 30, or your vet\'s target', 'Over 30: call the same day', 'Over 60, or any effort'],
        ['Panting from heat or excitement', 'Not a resting rate', 'Panting at rest in a cool room for 30+ minutes', 'With effort, collapse or blue or gray gums'],
      ],
      note: 'The sleeping rate under 30 comes from veterinary cardiology guidance on monitoring dogs at home. Some cardiologists set the alarm at 35, so follow your own vet\'s number if you have one. Puppy figures are a cautious estimate: puppies breathe faster than adults.',
    },
    {
      kind: 'cards',
      label: 'Warning signs',
      heading: 'Signs your dog is',
      headingAccent: 'working to breathe',
      lead: 'How your dog breathes matters as much as how fast. Any of these at rest means go to a vet now, whatever the count.',
      cards: [
        {
          icon: '🫁',
          title: 'The belly does the work',
          body: 'The belly pushes in hard with each breath, or the ribs suck in. Normal breathing at rest is quiet and barely moves the belly.',
          tone: 'red',
        },
        {
          icon: '👃',
          title: 'Flared nostrils, open mouth',
          body: 'Nostrils widen with each breath, or your dog breathes with its mouth open while resting in a cool room. Short-nosed breeds may snore, but they should not struggle.',
          tone: 'red',
        },
        {
          icon: '🐕',
          title: 'A strange posture',
          body: 'The neck is stretched out, the elbows are pushed away from the chest, or your dog will not lie down and keeps sitting or standing to breathe.',
          tone: 'red',
        },
        {
          icon: '👅',
          title: 'Blue, gray or pale gums',
          body: 'Lift the lip and look. Healthy gums are pink. Blue, gray or very pale gums or tongue mean the body is short of oxygen.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'Heart disease',
      heading: 'Why vets ask you to count',
      headingAccent: 'breaths while your dog sleeps',
      paragraphs: [
        'When a dog has heart disease, the heart can start to fall behind long before you see coughing or breathing trouble. Fluid then begins to build up in the lungs, and one of the first things that changes is the breathing rate during sleep.',
        'That is why veterinary cardiologists ask owners to count the sleeping breathing rate at home. A healthy dog usually stays under 30 breaths a minute while asleep. A rate that rises above 30, and stays there, can be the first warning that the medicines need adjusting. Catching it at home often means a phone call and a dose change instead of an emergency visit.',
        'A few habits make your log far more useful to your vet.',
      ],
      bullets: [
        'Count at about the same time each day, while your dog is deeply asleep.',
        'Use the same room, kept cool, so heat does not push the number up.',
        'Look at the trend: a rate creeping up over several days matters more than one odd count.',
        'If your vet gives you a personal target number, use theirs instead of ours.',
      ],
    },
    {
      kind: 'list',
      label: 'Common causes',
      heading: 'Why a dog might',
      headingAccent: 'breathe fast at rest',
      items: [
        {
          icon: '☀️',
          title: 'Heat, exercise and excitement',
          body: 'Panting is how dogs cool down. It is normal after activity or on a warm day, and should settle within 10 to 30 minutes of rest in a cool place.',
        },
        {
          icon: '😣',
          title: 'Pain, fear or stress',
          body: 'Dogs that hurt or feel anxious often breathe faster and pant without a clear reason. Restlessness, hiding or not wanting to lie down are other clues.',
        },
        {
          icon: '❤️',
          title: 'Heart disease',
          body: 'Fluid in or around the lungs makes each breath less effective, so the rate goes up. Older small dogs with a heart murmur are the most common group.',
        },
        {
          icon: '🦠',
          title: 'Lung and airway problems',
          body: 'Pneumonia, bronchitis, a collapsing windpipe, the airway of short-nosed breeds or something inhaled can all make breathing faster or harder.',
        },
        {
          icon: '🩸',
          title: 'Fever, anemia and other illness',
          body: 'A fever, a low red blood cell count, hormone diseases and some medicines such as steroids can raise the breathing rate. Your vet can sort these out with an exam and blood tests.',
        },
      ],
    },
  ],
  faq: [
    {
      question: 'What is a normal breathing rate for a dog?',
      answer:
        'A healthy adult dog usually takes fewer than 30 breaths a minute while asleep, often 15 to 25. Awake and lying calmly, about 15 to 35 is normal. Puppies breathe a little faster. Panting after exercise or in the heat can go well over 100 and does not count as a resting rate.',
    },
    {
      question: 'Why is my dog breathing fast while sleeping?',
      answer:
        'Dreaming and a warm room can both speed up breathing for a short time. If your dog is deeply asleep in a cool room and still breathes more than 30 times a minute on two counts, call your vet. If it is over 60, or your dog breathes with effort, go now.',
    },
    {
      question: 'How do I count my dog\'s breaths?',
      answer:
        'Watch the chest or belly while your dog sleeps. One breath is one full rise and fall. Count for 30 seconds and double it, or use the tap counter on this page, which does the timing and the math for you.',
    },
    {
      question: 'Is panting the same as fast breathing?',
      answer:
        'No. Panting is fast, shallow, open-mouth breathing that dogs use to cool down, and it is normal after exercise, in heat or with excitement. Panting that goes on for a long time while your dog rests in a cool room can be a sign of pain, stress or illness and is worth a call to your vet.',
    },
    {
      question: 'When is fast breathing an emergency?',
      answer:
        'Go to a vet now if your dog breathes more than 60 times a minute at rest, or shows any sign of effort: the belly pushing hard, flared nostrils, the neck stretched out, open-mouth breathing at rest in a cool room, or blue, pale or gray gums. Do not wait to see if it passes.',
    },
    {
      question: 'Why did my vet ask me to count my dog\'s sleeping breaths?',
      answer:
        'It is the simplest way to watch a heart condition at home. A sleeping breathing rate that rises above about 30 can be the first sign of fluid on the lungs, often before coughing or tiredness. Counting once a day and calling when it goes up lets your vet adjust treatment early.',
    },
  ],
  schemaDescription:
    'Free dog breathing rate checker with a 30-second tap counter that compares the sleeping or resting breathing rate with normal ranges, flags emergencies and saves readings on the device.',
}
