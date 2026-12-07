import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-caffeine-toxicity-calculator',
  metaTitle: 'Dog Drank Coffee or Ate Grounds? Caffeine Toxicity Calculator',
  metaDescription:
    'Your dog drank coffee or ate grounds, tea bags, an energy drink or caffeine pills? Enter the amount and your dog\'s weight to see the dose, risk and next steps.',
  eyebrow: '☕ Free emergency tool',
  h1: 'My dog got into coffee.',
  h1Accent: 'How much is too much?',
  intro:
    'Coffee, grounds, tea, energy drinks or caffeine pills: pick the source, enter how much is gone and your dog\'s weight. You will see the caffeine dose per kilo, how urgent it is and what to do now.',
  micro: 'Based on published methylxanthine thresholds · Every caffeine figure is editable · Not a substitute for your vet',
  emergency: true,
  proof: [
    { strong: '13 caffeine sources', text: 'from cola to caffeine pills' },
    { strong: 'Dose in mg/kg', text: 'compared with the levels vets use' },
    { strong: '5 risk levels', text: 'with next steps for each' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Using the calculator',
      heading: 'Pick the source,',
      headingAccent: 'then the amount',
      lead: 'Caffeine acts fast, so a quick estimate now is worth more than a perfect one later.',
      steps: [
        {
          title: 'Choose the closest source',
          body: 'Pick what your dog got into. The calculator fills in a typical caffeine figure, which you can change if the label shows a different one. Coffee-shop drinks, cold brew and energy shots can be much stronger than the defaults.',
        },
        {
          title: 'Estimate the amount',
          body: 'For drinks, estimate how much is missing from the cup or can: half a cup is 0.5. For grounds, a tablespoon is about 5 g and a single-serve pod about 10 g. If you are not sure, round up.',
        },
        {
          title: 'Enter your dog\'s weight',
          body: 'A recent vet weight is best, but a rough figure is fine. Small dogs reach dangerous doses with very little: a spoonful of grounds can matter for a toy breed.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Caffeine by source',
      heading: 'How much caffeine is in',
      headingAccent: 'everyday drinks and products',
      lead: 'Approximate caffeine in common sources, and how much it takes for a 22 lb (10 kg) dog to reach the level where signs usually begin.',
      columns: ['Source', 'Caffeine (approx.)', 'Signs in a 22 lb dog from'],
      rows: [
        ['Brewed coffee', '95 mg per 8 fl oz cup', 'About 2 cups'],
        ['Espresso', '63 mg per shot', 'About 3 shots'],
        ['Instant coffee powder', '60 mg per teaspoon', 'About 3⅓ teaspoons'],
        ['Ground coffee or whole beans', '12 mg per gram', 'About 17 g (3½ tablespoons)'],
        ['Chocolate-covered espresso beans', '12 mg per bean, plus theobromine', 'About 17 beans, fewer with the chocolate'],
        ['Black tea, brewed', '47 mg per 8 fl oz cup', 'About 4 cups'],
        ['Green tea, brewed', '28 mg per 8 fl oz cup', 'About 7 cups'],
        ['Dry tea bag', '50 mg per bag', '4 bags'],
        ['Energy drink', '80 mg per 8.4 fl oz can, 160 mg per 16 fl oz can', '2½ small or 1¼ large cans'],
        ['Cola', '34 mg per 12 fl oz can', 'About 6 cans'],
        ['Caffeine pill', '200 mg per pill', '1 pill'],
        ['Pre-workout powder', 'Around 200 mg per scoop (check label)', 'About 1 scoop'],
      ],
      note: 'Approximate values: brands, brewing and serving sizes vary. "Signs from" uses 20 mg/kg, where mild signs usually begin. Seizures become possible at three times that amount.',
    },
    {
      kind: 'cards',
      label: 'Reading the result',
      heading: 'What each dose level',
      headingAccent: 'means for your dog',
      lead: 'Caffeine belongs to the same family as the theobromine in chocolate, and vets judge it the same way: milligrams per kilo of body weight.',
      cards: [
        {
          icon: '🟢',
          title: 'Under 20 mg/kg: low',
          body: 'Serious poisoning is unlikely. Between 10 and 20 mg/kg some dogs get restless or pant. Call your vet for advice if your dog is small, old or has a heart condition.',
        },
        {
          icon: '🟠',
          title: '20 to 40 mg/kg: moderate',
          body: 'Restlessness, panting, vomiting and a racing heart are likely. Your vet may want to make your dog vomit, which works best soon after.',
          tone: 'amber',
        },
        {
          icon: '🔴',
          title: '40 to 60 mg/kg: high',
          body: 'Severe effects on the heart: fast or irregular rhythms, high blood pressure and tremors. Your dog needs to be seen by a vet now.',
          tone: 'red',
        },
        {
          icon: '🚨',
          title: 'Over 60 mg/kg: critical',
          body: 'Seizures and collapse become possible, and doses from around 140 mg/kg can be fatal. This is an emergency that needs hospital treatment straight away.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'The next hour',
      heading: 'What to do if your dog',
      headingAccent: 'had caffeine',
      items: [
        {
          icon: '⚡',
          title: 'Act fast',
          body: 'Caffeine is absorbed quickly, and signs can start within 30 to 60 minutes. Call your vet or a pet poison hotline straight away rather than waiting to see.',
        },
        {
          icon: '🧾',
          title: 'Check the label',
          body: 'The caffeine per serving is often printed on the can, tub or bottle. Energy drinks and pre-workout powders can also contain other stimulants your vet needs to know about.',
        },
        {
          icon: '🚫',
          title: 'Do not make your dog sick at home',
          body: 'Home remedies are risky, and a dog that is already trembling or agitated should not be made to vomit at all. Leave it to your vet.',
        },
        {
          icon: '🤫',
          title: 'Keep your dog calm',
          body: 'Keep your dog quiet and cool while you arrange help, and skip walks and play. Excitement adds to the strain on a racing heart.',
        },
        {
          icon: '⏳',
          title: 'Expect a long night',
          body: 'The effects can last 12 hours or more. Dogs with signs often stay in hospital on a drip with heart monitoring until the caffeine wears off.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why caffeine hits dogs',
      headingAccent: 'harder than people',
      paragraphs: [
        'Caffeine is a methylxanthine, the same family of stimulants as the theobromine in chocolate. It speeds up the heart, overstimulates the brain and nervous system, and can make muscles twitch and tremble. Dogs are more sensitive to these compounds than people are.',
        'Caffeine works faster than chocolate. Coffee, grounds and pills are absorbed within about an hour, and signs can last 12 hours or more. Caffeine can also be reabsorbed from the bladder, so vets sometimes keep the bladder empty with frequent walks or a urinary catheter.',
        'Size matters as much as the amount. A single 200 mg caffeine pill barely registers for a 90 lb dog, but for a 6 lb dog it is a life-threatening dose.',
      ],
      bullets: [
        'Used coffee grounds hold less caffeine than fresh ones, but still enough to matter for a small dog.',
        'Chocolate-covered espresso beans combine caffeine with theobromine, so check both doses.',
        'Decaf coffee contains only small amounts of caffeine.',
        'Some headache tablets and diet pills also contain caffeine, often alongside other drugs.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much caffeine is toxic to dogs?',
      answer:
        'Mild signs usually begin around 20 mg of caffeine per kilo of body weight. Serious heart effects appear around 40 to 50 mg/kg, and seizures become possible from about 60 mg/kg. Doses around 140 to 150 mg/kg can be fatal. For a 22 lb (10 kg) dog, signs can start from about 200 mg: one caffeine pill or about two cups of brewed coffee.',
    },
    {
      question: 'My dog licked some coffee. Is that dangerous?',
      answer:
        'A few licks of brewed coffee hold very little caffeine and are unlikely to cause problems for most dogs. An 8 fl oz cup has about 95 mg, so even half a cup is under 5 mg/kg for a 22 lb dog. Grounds, beans and pills are far more concentrated, so take those more seriously.',
    },
    {
      question: 'Are coffee grounds dangerous for dogs?',
      answer:
        'Yes. Fresh grounds and whole beans hold roughly 12 mg of caffeine per gram, so a single-serve pod of about 10 g is enough to give a 10 lb dog a toxic dose. Used grounds contain less but are still a risk, and grounds in the trash or compost are a common source.',
    },
    {
      question: 'How long does caffeine poisoning last in dogs?',
      answer:
        'Signs usually start within 30 to 60 minutes and can last 12 hours or more, longer after very large doses. Restlessness, panting, a racing heart and vomiting tend to come first. Tremors and seizures can follow at higher doses.',
    },
    {
      question: 'What will the vet do for caffeine poisoning?',
      answer:
        'If your dog has no signs yet, your vet may make it vomit and give activated charcoal. Dogs with signs get IV fluids, heart monitoring and medicines to control the heart rate, tremors or seizures. Because caffeine can be reabsorbed from the bladder, your vet may also work to keep the bladder empty.',
    },
    {
      question: 'Is tea dangerous for dogs?',
      answer:
        'Brewed tea holds less caffeine than coffee, so a few laps are rarely a problem. Dry tea bags and loose leaves are more concentrated, and a dog that chews through several bags can take in a real dose. The strings and tags on tea bags can also cause a blockage.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates the caffeine dose a dog has taken in from coffee, grounds, tea, energy drinks, cola, caffeine pills or pre-workout powder, and gives the risk level and next steps.',
}
