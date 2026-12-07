import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-symptom-checker',
  metaTitle: 'Dog Symptom Checker: Should I Take My Dog to the Vet?',
  metaDescription:
    'Tick your dog\'s symptoms to see how urgent they are, from watch at home to emergency now, with common causes, what to do meanwhile and what to tell your vet.',
  eyebrow: '🩺 Free triage tool · not a diagnosis',
  h1: 'Should I take my dog',
  h1Accent: 'to the vet?',
  intro:
    'Tick the signs you see and answer three quick questions. You will get an urgency level, from watch at home to emergency, plus the usual causes and what to do while you wait.',
  micro: 'Rule-based triage, not AI · 33 signs in 9 groups · Not a diagnosis: when in doubt, call your vet',
  wide: true,
  proof: [
    { strong: '33 signs', text: 'grouped by body system' },
    { strong: '5 urgency levels', text: 'from watch at home to emergency' },
    { strong: 'Vet-ready summary', text: 'copy it before you call' },
  ],
  sections: [
    {
      kind: 'cards',
      label: 'Reading the result',
      heading: 'What each',
      headingAccent: 'urgency level means',
      lead: 'The checker gives one of five levels. It always picks the most urgent level that any of your answers points to.',
      cards: [
        {
          icon: '🚨',
          title: 'Emergency: go now',
          body: 'Drive to your vet or the nearest emergency clinic straight away and call on the way. Minutes matter for bloat, breathing trouble, poisoning, heatstroke and blocked bladders.',
          tone: 'red',
        },
        {
          icon: '🔴',
          title: 'Same day',
          body: 'Call your vet now and ask to be seen today. If they cannot fit you in, or it is a night or weekend, go to an emergency clinic rather than wait.',
          tone: 'red',
        },
        {
          icon: '🟠',
          title: 'Within 24 to 48 hours',
          body: 'Book a visit for today or tomorrow. Keep a close eye on your dog, and call sooner if anything gets worse or new signs appear.',
          tone: 'amber',
        },
        {
          icon: '🟢',
          title: 'Routine visit',
          body: 'Not urgent, but worth a vet\'s opinion in the next week or so. Lumps, increased thirst and a long-running itch belong here.',
        },
        {
          icon: '✅',
          title: 'Watch at home',
          body: 'Mild, short-lived signs in a bright dog often settle on their own. Watch for 24 hours and call your vet if things do not improve within a day or two.',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Red flags',
      heading: 'Signs that always mean',
      headingAccent: 'go to a vet now',
      lead: 'Do not wait, and do not use a checker first, if you see any of these.',
      items: [
        {
          icon: '🫁',
          title: 'Struggling to breathe',
          body: 'Fast breathing at rest, the belly pushing with each breath, the neck stretched out, or open-mouth breathing in a cool room.',
        },
        {
          icon: '👅',
          title: 'Pale, blue or gray gums',
          body: 'Healthy gums are pink. Pale, blue or gray gums point to shock, blood loss or a lack of oxygen.',
        },
        {
          icon: '🎈',
          title: 'Retching with nothing coming up and a swollen belly',
          body: 'The classic signs of bloat (gastric dilatation-volvulus). It is most common in large, deep-chested breeds and can kill within hours.',
        },
        {
          icon: '⚡',
          title: 'A long seizure, or several in a day',
          body: 'A seizure lasting more than 5 minutes, two or more in 24 hours, or a dog that does not return to normal afterward.',
        },
        {
          icon: '🚽',
          title: 'A male dog straining with no urine',
          body: 'A blocked urethra stops the bladder from emptying. Without treatment it becomes life-threatening within a day.',
        },
        {
          icon: '☠️',
          title: 'Poisoning, injury, heat or bleeding',
          body: 'Anything toxic eaten, a car accident or fall, heatstroke on a hot day, or bleeding that will not stop with pressure. Collapse and vomiting blood belong here too.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Common symptoms',
      heading: 'Common dog symptoms',
      headingAccent: 'and how urgent they are',
      lead: 'Most everyday signs start mild. This is when each one usually needs a vet, and what makes it more urgent.',
      columns: ['Symptom', 'Usually', 'More urgent if'],
      rows: [
        ['Vomiting once or twice', 'Watch at home', '3+ times in a day, blood, cannot keep water down, puppy, very tired'],
        ['Diarrhea', 'Watch for 24 hours', 'Blood, a puppy, very tired, lasts more than a day'],
        ['Not eating', 'Watch for 24 hours in adults', 'A puppy, more than a day, with vomiting'],
        ['Coughing', 'Routine visit if it lingers', 'Breathing with effort, an older dog, a puppy'],
        ['Limping', 'Rest for 24–48 hours', 'No weight on the leg, swelling, after a fall'],
        ['Itching', 'Routine visit', 'Face swelling, hives, raw or wet patches'],
        ['Head shaking', 'Vet within 24–48 hours', 'Head tilt, circling, loss of balance'],
        ['Drinking more', 'Routine visit', 'With vomiting or not eating, or an unspayed female'],
      ],
      note: 'These are general patterns, not rules for every dog. A puppy, an old dog or a dog with a known illness may need to be seen sooner.',
    },
    {
      kind: 'steps',
      label: 'Before you call',
      heading: 'Four quick checks',
      headingAccent: 'you can do at home',
      lead: 'These take a few minutes and give your vet far more to go on than "something is off".',
      steps: [
        {
          title: 'Look at the gums',
          body: 'Lift the upper lip. Gums should be moist and pink. Press a fingertip on them: the pale spot should turn pink again within about 2 seconds. Pale, gray, blue, bright red or sticky gums are worth mentioning straight away.',
        },
        {
          title: 'Take the temperature',
          body: 'A rectal reading of 101.0 to 102.5°F (38.3 to 39.2°C) is normal. Our temperature checker tells you what other readings mean.',
        },
        {
          title: 'Count the breathing',
          body: 'While your dog rests or sleeps, count the breaths for 30 seconds and double it. Under 30 a minute asleep is normal. Our breathing rate checker has a tap counter.',
        },
        {
          title: 'Note what changed and when',
          body: 'When the signs started, how often they happen, what your dog ate and drank, and when it last peed and pooped. Photos of vomit or stool, and a video of any seizure, help a lot.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'Limits',
      heading: 'What a symptom checker',
      headingAccent: 'can and cannot do',
      paragraphs: [
        'This checker uses fixed rules, written from standard veterinary triage guidance. It looks at the signs you tick, how long they have lasted, your dog\'s age and how your dog seems, and picks the most urgent level that any of them points to. When the answer is unclear, it leans toward caution.',
        'What it cannot do is examine your dog. A vet can feel the belly, listen to the heart and lungs, look at the eyes and gums, and run tests. Two dogs with the same signs can have very different problems, which is why the result is a guide to how fast to act, not a diagnosis.',
        'A few things are worth knowing whatever the result says.',
      ],
      bullets: [
        'You know your dog best. If it seems seriously unwell to you, call your vet even if the checker says to wait.',
        'Puppies, very old dogs and tiny breeds can go downhill quickly, so act sooner for them.',
        'Never give a dog medicine made for people unless a vet tells you to. Ibuprofen, naproxen, acetaminophen and aspirin can all poison dogs.',
        'If a sign gets worse, or a new one appears, run the checker again or call your vet.',
      ],
    },
  ],
  faq: [
    {
      question: 'When should I take my dog to the emergency vet?',
      answer:
        'Go now for breathing trouble, pale, blue or gray gums, collapse, a seizure over 5 minutes or more than one in a day, retching with nothing coming up and a swollen belly, a male dog straining without passing urine, suspected poisoning, a car accident or fall, heatstroke, bleeding that will not stop or vomiting blood. If your regular vet is closed, go to an emergency clinic.',
    },
    {
      question: 'Is this dog symptom checker a diagnosis?',
      answer:
        'No. It is a rule-based guide to how quickly your dog should be seen, built from common veterinary triage advice. It does not use AI and cannot examine your dog. The causes it lists are the usual possibilities a vet considers, not an answer for your dog.',
    },
    {
      question: 'My dog vomited once but seems fine. Should I worry?',
      answer:
        'A single vomit in an adult dog that is bright, drinking and acting normally often settles on its own. Offer small amounts of water and watch for 24 hours. Call your vet if it vomits 3 or more times in a day, cannot keep water down, seems tired, or if there is blood. Puppies should be seen the same day.',
    },
    {
      question: 'What are the signs of bloat in dogs?',
      answer:
        'Retching or trying to vomit with nothing coming up, a belly that looks swollen or feels tight, restlessness, pacing, drooling and looking at the belly. It is most common in large, deep-chested breeds such as Great Danes, German Shepherds and Standard Poodles. Bloat is an emergency: go to a vet immediately.',
    },
    {
      question: 'Why is a puppy with diarrhea more urgent than an adult?',
      answer:
        'Puppies have small fluid reserves and can dehydrate within hours. Vomiting or diarrhea in a puppy can also be parvovirus, a serious viral infection that is most common before the vaccine course is finished. A puppy with vomiting or diarrhea should be seen the same day, and straight away if it is lethargic or there is blood.',
    },
    {
      question: 'Can I give my dog something from my medicine cabinet?',
      answer:
        'Not without asking your vet first. Common painkillers such as ibuprofen (Advil, Motrin), naproxen (Aleve), acetaminophen (Tylenol) and aspirin can cause stomach ulcers, kidney failure or liver damage in dogs, even at small doses. Your vet can tell you what is safe and at what dose.',
    },
  ],
  schemaDescription:
    'Free rule-based dog symptom checker that turns the signs you tick, your dog\'s age and how long it has been unwell into an urgency level, with common causes and next steps.',
}
