import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-heart-rate-checker',
  metaTitle: 'Dog Heart Rate Checker: Normal Resting BPM by Size and Age',
  metaDescription:
    'Count your dog\'s heartbeats with our 15-second timer and see if the resting heart rate is normal for its size and age, too slow or too fast, and what to do.',
  h1: 'What is a normal heart rate',
  h1Accent: 'for my dog?',
  intro:
    'Count the beats with our built-in timer, then add your dog\'s size and age. You will see whether the resting rate is normal, slow or fast, and when to call the vet.',
  micro: 'Resting ranges from the Merck Veterinary Manual · Built-in 15-second timer · Not a diagnosis',
  proof: [
    { strong: '3 size groups', text: 'plus a separate puppy range' },
    { strong: 'Built-in timer', text: 'count for 15 seconds, we do the math' },
    { strong: '5 rate levels', text: 'from very slow to very fast' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Step by step',
      heading: 'How to check your dog\'s',
      headingAccent: 'heart rate',
      lead: 'You do not need a stethoscope. A quiet room, a calm dog and your hand are enough.',
      steps: [
        {
          title: 'Wait until your dog is resting',
          body: 'The number only means something at rest. Wait until your dog has been lying down for at least 5 minutes, or better, is asleep. After a walk or a game, the heart can run twice as fast for a while.',
        },
        {
          title: 'Find the heartbeat on the chest',
          body: 'Gently fold your dog\'s left front leg back. The point where the elbow touches the chest is right over the heart. Lay your flat hand there and wait a few seconds until you feel the beat.',
        },
        {
          title: 'Or feel the pulse inside the back leg',
          body: 'Slide two fingers into the inside of the back thigh, high up where the leg meets the body. You will feel the femoral artery pulse in a groove there. Do not use your thumb: it has its own pulse.',
        },
        {
          title: 'Count for 15 seconds and multiply by 4',
          body: 'Press start on the timer above and count every beat until it stops. If the beat is very fast, as in small dogs and puppies, count for 30 seconds and multiply by 2 instead. It is easier to keep up.',
        },
        {
          title: 'Repeat and write it down',
          body: 'Count two or three times and use the average. Note the date, the time and whether your dog was asleep. Knowing your dog\'s healthy number makes any change easy to spot later.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Heart rate chart',
      heading: 'Normal dog heart rate',
      headingAccent: 'by size and age',
      lead: 'Small dogs have faster hearts than big dogs, and puppies faster still. Find your dog in the first column.',
      columns: ['Dog', 'Normal at rest', 'Asleep can read', 'Go to a vet now if resting rate is over'],
      rows: [
        ['Puppy, under 1 year', '120–160 bpm', 'about 96–160 bpm', '200 bpm'],
        ['Toy or small adult, under 20 lb', '100–140 bpm', 'about 80–140 bpm', '180 bpm'],
        ['Medium adult, 20–50 lb', '80–120 bpm', 'about 64–120 bpm', '160 bpm'],
        ['Large or giant adult, over 50 lb', '60–100 bpm', 'about 50–100 bpm', '160 bpm'],
      ],
      note: 'Resting ranges from the Merck Veterinary Manual. Newborn puppies can reach about 220 bpm. Fit, athletic dogs often sit lower. Any rate with fainting, collapse, pale gums or hard breathing is an emergency, and so is a rate below about 50 bpm with weakness.',
    },
    {
      kind: 'cards',
      label: 'What changes the rate',
      heading: 'Why a dog\'s heart',
      headingAccent: 'speeds up or slows down',
      lead: 'A single number is only part of the picture. These are the usual reasons a heart rate moves out of the normal range.',
      cards: [
        {
          icon: '🏃',
          title: 'Faster for a good reason',
          body: 'Exercise, play, excitement, a car ride or a trip to the vet all push the heart up. It should settle within 10 to 15 minutes of rest.',
        },
        {
          icon: '🌡️',
          title: 'Faster because something is wrong',
          body: 'Pain, fever, heatstroke, dehydration, blood loss, shock and heart disease all speed the heart at rest. A fast resting rate is worth a call to your vet the same day.',
          tone: 'amber',
        },
        {
          icon: '😴',
          title: 'Slower for a good reason',
          body: 'Deep sleep and good fitness slow the heart. Working and sporting dogs can rest well below the usual range and be perfectly healthy.',
        },
        {
          icon: '⚡',
          title: 'Slower because something is wrong',
          body: 'Problems with the heart\'s electrical system, some medicines, low body temperature and certain illnesses can slow the heart. A slow rate with weakness or fainting is an emergency.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'When to act',
      heading: 'When to call the vet',
      headingAccent: 'about your dog\'s heart',
      items: [
        {
          icon: '🚨',
          title: 'Go now',
          body: 'Fainting or collapse, pale, gray or blue gums, hard breathing at rest, a resting rate above 160 to 180 bpm, or a very slow rate with weakness.',
        },
        {
          icon: '📞',
          title: 'Call today',
          body: 'A resting rate clearly above the normal range, a slow rate in a puppy, or a rhythm that feels chaotic with no pattern.',
        },
        {
          icon: '🗓️',
          title: 'Book a check-up',
          body: 'A cough that is worse at night, tiring sooner on walks, a swollen belly or a heart murmur found at a past visit. These can be early signs of heart disease.',
        },
        {
          icon: '📝',
          title: 'Track at home',
          body: 'If your dog has heart disease, your vet will usually ask you to count the sleeping breathing rate. It changes earlier than most other signs when the heart starts to struggle.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'Rhythm',
      heading: 'Is an irregular heartbeat',
      headingAccent: 'normal in dogs?',
      paragraphs: [
        'Often, yes. Many healthy, relaxed dogs have a heart rate that rises each time they breathe in and falls each time they breathe out. Vets call this sinus arrhythmia. You will feel it as a gentle speeding up and slowing down that repeats with every breath. It is a sign of a calm dog with a healthy nervous system, not a heart problem.',
        'A rhythm that is irregular with no pattern at all, like shoes tumbling in a dryer, is different. So are long pauses, or beats you feel on the chest that do not come through as a pulse in the back leg. These can be signs of an abnormal rhythm and should be checked by your vet.',
        'Some breeds are more prone to heart rhythm and heart muscle problems, so it pays to know their normal numbers.',
      ],
      bullets: [
        'Large breeds such as Doberman Pinschers, Boxers and Great Danes are prone to heart muscle disease and abnormal rhythms.',
        'Small breeds such as Cavalier King Charles Spaniels, Dachshunds and Chihuahuas often develop leaky heart valves as they age.',
        'Some small terriers and Miniature Schnauzers can develop a slow, pausing rhythm that causes fainting.',
      ],
    },
  ],
  faq: [
    {
      question: 'What is a normal heart rate for a dog?',
      answer:
        'It depends on size and age. At rest, large and giant dogs usually run 60 to 100 beats per minute, medium dogs 80 to 120 and small dogs 100 to 140. Puppies under a year run 120 to 160, and newborns can reach about 220. Asleep, the rate can be 10 to 20% lower.',
    },
    {
      question: 'What heart rate is too high for a dog?',
      answer:
        'Anything clearly above the normal range for your dog\'s size while it is resting is worth a call to your vet the same day. A resting rate above about 180 bpm in a small dog or 160 bpm in a medium or large dog needs a vet right away, as does any fast rate with weakness, collapse or pale gums.',
    },
    {
      question: 'What is a dangerously low heart rate for a dog?',
      answer:
        'A rate below about 50 bpm in a dog that is weak, wobbly or has fainted is an emergency. Without those signs, a slow rate in a fit, sleeping large dog can be normal, but a rate well below the range for your dog\'s size should still be checked by your vet.',
    },
    {
      question: 'Is it normal for my dog\'s heartbeat to be irregular?',
      answer:
        'A heartbeat that speeds up as your dog breathes in and slows as it breathes out is normal. It is called sinus arrhythmia. A rhythm with no pattern, long pauses, or a pulse that does not match the heartbeat on the chest is not normal and needs a vet check.',
    },
    {
      question: 'Why is my dog\'s heart beating fast while sleeping?',
      answer:
        'Short bursts while a dog dreams can happen. A heart that stays fast for minutes while your dog is deeply asleep is not normal. Count it twice, a few minutes apart, and check the breathing rate too. If both stay high, call your vet.',
    },
    {
      question: 'Where is the best place to check my dog\'s pulse?',
      answer:
        'The easiest spots are the left side of the chest, just behind the elbow, and the femoral artery on the inside of the back thigh, high up where the leg joins the body. Use your fingers, not your thumb, and count while your dog is lying down calmly.',
    },
  ],
  schemaDescription:
    'Free checker with a built-in 15-second timer that compares a dog\'s resting heart rate with normal ranges for its size and age, and says when to call the vet.',
}
