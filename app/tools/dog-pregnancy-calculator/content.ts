import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-pregnancy-calculator',
  metaTitle: 'Dog Pregnancy Calculator: Due Date and Week-by-Week Timeline',
  metaDescription:
    'Find your dog\'s due date from the mating, ovulation or LH surge date. See the due window, which week she is in and a dated checklist up to the birth.',
  h1: 'When is my dog',
  h1Accent: 'due to have puppies?',
  intro:
    'Enter the mating date, or the ovulation or LH date from your vet\'s tests. You will get the due window, the week she is in today and a dated checklist from the first scan to the birth.',
  micro: 'Gestation lengths from the Merck Veterinary Manual · Three ways to date a pregnancy · Not a substitute for your vet',
  wide: true,
  proof: [
    { strong: '63 days', text: 'on average from ovulation' },
    { strong: '3 starting points', text: 'mating, ovulation or LH surge' },
    { strong: '9 milestones', text: 'dated from implantation to birth' },
  ],
  sections: [
    {
      kind: 'prose',
      label: 'How it works',
      heading: 'Why your dog\'s due date',
      headingAccent: 'is a window, not a day',
      paragraphs: [
        'Dogs are pregnant for about 63 days, but that number is counted from ovulation, not from mating. Most owners only know the mating date, and that can sit several days away from the day the eggs were actually fertilized.',
        'Two things blur the picture. Sperm can survive in the female for several days, so a mating early in her heat can still lead to a pregnancy days later. And a dog\'s eggs need about two more days to mature after ovulation before they can be fertilized. Put together, puppies usually arrive 58 to 68 days after mating. If she was mated more than once, the window runs from 58 days after the first mating to 68 days after the last.',
        'Breeders who use hormone tests get a much tighter answer. With the ovulation date from progesterone testing, birth is expected 63 days later, give or take one day. With the date of the LH surge, it is 65 days, give or take one. The calculator handles all three.',
      ],
      bullets: [
        'From mating: 58 to 68 days.',
        'From ovulation (progesterone tests): 62 to 64 days.',
        'From the LH surge: 64 to 66 days.',
      ],
    },
    {
      kind: 'table',
      label: 'Week by week',
      heading: 'Dog pregnancy',
      headingAccent: 'week by week',
      lead: 'Most of the visible changes come in the second half. For the first month, your dog may look and act exactly the same.',
      columns: ['Week', 'Days', 'What is happening', 'What you can do'],
      rows: [
        ['Week 1', '0–6', 'Eggs are fertilized in the oviducts. No visible change.', 'Keep her routine normal. No new medicines without your vet.'],
        ['Week 2', '7–13', 'The embryos travel down to the uterus.', 'Normal food and normal exercise.'],
        ['Week 3', '14–20', 'Implantation starts around day 18 to 21. Some dogs go off their food for a day or two.', 'Book a vet visit for after day 25.'],
        ['Week 4', '21–27', 'Heartbeats can be seen on ultrasound from about day 25.', 'Ultrasound or relaxin blood test to confirm.'],
        ['Week 5', '28–34', 'Your vet may feel the swellings in the uterus. Nipples often look pinker and larger.', 'Vet check. Start planning the food change.'],
        ['Week 6', '35–41', 'Her belly starts to round out and her appetite goes up.', 'Move slowly to puppy food in smaller, more frequent meals.'],
        ['Week 7', '42–48', 'The puppies\' skeletons harden and show on X-ray from about day 45.', 'X-ray to count the puppies.'],
        ['Week 8', '49–55', 'You may see or feel the puppies move. Some dogs start nesting.', 'Set up the whelping box and save your vet\'s emergency number.'],
        ['Week 9 and after', '56+', 'Birth is close. Her temperature drops shortly before labor.', 'Take her temperature twice a day from day 57.'],
      ],
      note: 'Days are counted from ovulation, or from the mating date if that is all you know. Every pregnancy runs a little differently, so treat the days as a guide.',
    },
    {
      kind: 'cards',
      label: 'Confirming the pregnancy',
      heading: 'Four ways your vet can',
      headingAccent: 'confirm a pregnancy',
      lead: 'There is no reliable home pregnancy test for dogs, and a false pregnancy can look very real. These are the options, and when each one works.',
      cards: [
        { icon: '🩻', title: 'Ultrasound, from day 25', body: 'The usual first check. It shows the pregnancy and the heartbeats, which also tells you the puppies are alive. It often misses or double-counts puppies, so do not trust it for the number.' },
        { icon: '✋', title: 'Palpation, days 28 to 35', body: 'Your vet feels the belly for small, evenly spaced swellings. It is quick and cheap, but only works in this short window and is harder in tense or overweight dogs.' },
        { icon: '🧪', title: 'Relaxin test, from day 25 to 30', body: 'A blood test for a hormone made only during pregnancy. Handy for dogs that are hard to scan. An early negative can be wrong, so it may be repeated a week later.', tone: 'amber' },
        { icon: '📸', title: 'X-ray, from day 45', body: 'The best way to count puppies, because the skeletons show clearly. Knowing the number helps you tell when she has finished giving birth.', tone: 'amber' },
      ],
    },
    {
      kind: 'steps',
      label: 'Getting ready',
      heading: 'Preparing for',
      headingAccent: 'the birth',
      lead: 'Most dogs give birth without help. Your job is to have everything ready, keep things calm and know when to call for help.',
      steps: [
        { title: 'Set up a whelping box around day 55', body: 'Choose a box big enough for her to lie stretched out with room to spare, with sides low enough for her to step over and high enough to keep the puppies in. Put it in a quiet, warm room and let her sleep there.' },
        { title: 'Start temperature checks from day 57', body: 'Take her rectal temperature morning and evening and write it down, so you learn her normal reading. A drop below about 99°F (37.2°C) usually means labor within 24 hours.' },
        { title: 'Gather your supplies', body: 'Clean towels, a heat pad or lamp kept to one side of the box, a kitchen scale for weighing puppies, a notebook, and your vet\'s and the nearest emergency clinic\'s numbers.' },
        { title: 'Know the first stage of labor', body: 'Restlessness, panting, shivering, digging and refusing food are normal. This stage often lasts 6 to 12 hours. Once strong straining starts, a puppy usually follows within 30 minutes.' },
      ],
    },
    {
      kind: 'list',
      label: 'When to call the vet',
      heading: 'Signs she needs help',
      headingAccent: 'during labor',
      lead: 'Call your vet or an emergency clinic straight away if you see any of these. Do not wait to see if things improve.',
      items: [
        { icon: '⏱️', title: 'Straining with no puppy', body: 'Strong, steady straining for 30 minutes without a puppy appearing can mean a puppy is stuck.' },
        { icon: '⌛', title: 'A long gap between puppies', body: 'More than 2 to 4 hours between puppies when you know more are inside. The X-ray count tells you whether she is finished.' },
        { icon: '🟢', title: 'Green or black discharge before the first puppy', body: 'This can mean a placenta has separated. A little dark discharge after a puppy is born is normal; before the first one, it is not.' },
        { icon: '📅', title: 'No labor by the end of the due window', body: 'If she is still pregnant after the latest due date, your vet should check her and the puppies.' },
        { icon: '😟', title: 'A weak or distressed mother', body: 'Trembling, collapse, heavy bleeding, crying out in pain or seeming very unwell are emergencies at any stage.' },
      ],
    },
  ],
  faq: [
    {
      question: 'How long are dogs pregnant?',
      answer:
        'About 63 days, counted from ovulation. Because most owners count from the mating date instead, the birth usually falls between 58 and 68 days after mating. With an LH surge date from a blood test, expect birth 64 to 66 days later.',
    },
    {
      question: 'How accurate is a due date from the mating date?',
      answer:
        'It gives a window of about ten days, which is why the calculator shows a range. Sperm can survive several days and eggs need time to mature after ovulation, so the mating date can be several days off the real start of the pregnancy. Progesterone or LH testing narrows the window to about three days.',
    },
    {
      question: 'How can I tell if my dog is pregnant without a vet?',
      answer:
        'Not reliably in the first month. From about week 5 you may notice pinker, larger nipples, more appetite and a rounder belly, and from week 6 or 7 the belly is usually obvious. A false pregnancy can cause the same signs, even milk, so ask your vet to confirm with an ultrasound or blood test.',
    },
    {
      question: 'What should I feed my pregnant dog?',
      answer:
        'Her normal diet for the first five weeks or so. From about week 5 or 6, switch her gradually to a good puppy or growth food and raise the amount week by week, up to about 1.5 times her usual intake by the end. Do not give calcium supplements unless your vet asks you to, because they can make a dangerous drop in calcium after the birth more likely.',
    },
    {
      question: 'What temperature means my dog is going into labor?',
      answer:
        'A rectal temperature below about 99°F (37.2°C) usually means labor will start within 24 hours. Start checking twice a day from about day 57 so you know her normal reading. Our dog temperature checker can tell you whether a reading is normal.',
    },
    {
      question: 'When should I take my pregnant dog to the vet?',
      answer:
        'Book a visit from about day 25 to 35 to confirm the pregnancy and check her health, and another after day 45 for an X-ray to count the puppies. Call straight away if she strains for 30 minutes with no puppy, goes 2 to 4 hours between puppies, has green or black discharge before the first puppy or is past her due window.',
    },
  ],
  schemaDescription:
    'Free dog pregnancy calculator that estimates the due date window from the mating, ovulation or LH surge date, shows the current day and week of pregnancy, and lists dated milestones up to whelping.',
}
