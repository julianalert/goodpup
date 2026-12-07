import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-grape-raisin-toxicity-calculator',
  metaTitle: 'Dog Ate Grapes or Raisins? Grape and Raisin Toxicity Checker',
  metaDescription:
    'Your dog ate grapes, raisins or raisin bread? Enter the amount, the time and your dog\'s weight to see the dose, why any amount is urgent and what to do now.',
  eyebrow: '🍇 Free emergency tool',
  h1: 'My dog ate grapes.',
  h1Accent: 'What do I do now?',
  intro:
    'Grapes, raisins, sultanas and currants have no known safe amount. Enter what your dog ate and when. You will see the dose your vet will ask about and the right next step for the time that has passed.',
  micro: 'Uses the lowest doses reported in kidney injury cases · Works in lb, kg, oz and g · Not a substitute for your vet',
  emergency: true,
  proof: [
    { strong: 'No safe dose', text: 'so every result says call your vet' },
    { strong: 'Grapes, raisins or baking', text: 'counted or weighed' },
    { strong: 'Next steps', text: 'matched to how long ago it happened' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Using the checker',
      heading: 'Four quick answers,',
      headingAccent: 'one clear next step',
      lead: 'Speed matters more than precision here. Answer what you can in a minute, then call your vet.',
      steps: [
        {
          title: 'What your dog ate',
          body: 'Pick grapes, raisins or a food that contains raisins. Sultanas and currants are dried grapes too, so count them as raisins. Fresh grapes of any color, seeded or seedless, all count.',
        },
        {
          title: 'How much',
          body: 'Count the grapes or raisins that are missing, or weigh what is left and subtract it from the pack weight. For bread, cookies or trail mix, enter how much of the food is gone and pick how fruity it is. If unsure, assume the most your dog could have eaten.',
        },
        {
          title: 'Your dog\'s weight',
          body: 'Use the weight from your last vet visit if you know it. A rough figure is fine. Small dogs reach the doses seen in reported cases with far less fruit.',
        },
        {
          title: 'When it happened',
          body: 'The time since eating changes what your vet can do. In the first couple of hours, making your dog vomit can remove much of the fruit. Later on, the focus moves to protecting the kidneys.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Amounts by dog size',
      heading: 'The smallest amounts seen in',
      headingAccent: 'kidney injury cases',
      lead: 'These are the lowest amounts reported in dogs that developed kidney injury. They are not safe limits. Dogs have become ill after eating amounts close to these, while others ate far more and were fine.',
      columns: ['Dog weight', 'Grapes', 'Raisins'],
      rows: [
        ['5 lb (2.3 kg)', 'About 9 grapes (44 g)', 'About 0.2 oz (6 g), roughly 13 raisins'],
        ['10 lb (4.5 kg)', 'About 18 grapes (89 g)', 'About 0.45 oz (13 g), roughly 25 raisins'],
        ['20 lb (9 kg)', 'About 36 grapes (178 g)', 'About 0.9 oz (25 g), roughly 50 raisins'],
        ['30 lb (13.6 kg)', 'About 53 grapes (267 g)', 'About 1.3 oz (38 g), roughly 75 raisins'],
        ['50 lb (22.7 kg)', 'About 89 grapes (445 g)', 'About 2.2 oz (64 g), roughly 125 raisins'],
        ['70 lb (31.8 kg)', 'About 125 grapes (622 g)', 'About 3.1 oz (89 g), roughly 180 raisins'],
        ['100 lb (45.4 kg)', 'About 178 grapes (889 g)', 'About 4.5 oz (127 g), roughly 250 raisins'],
      ],
      note: 'Based on the lowest reported doses of about 19.6 g of grapes and 2.8 g of raisins per kilo of body weight (Merck Veterinary Manual), with a 5 g grape and a 0.5 g raisin. Any amount below these still needs a call to your vet.',
    },
    {
      kind: 'cards',
      label: 'What to watch for',
      heading: 'Signs of grape poisoning,',
      headingAccent: 'and when they appear',
      lead: 'Signs can take hours or days to show, and by then the kidneys may already be hurt. That is why vets treat first rather than wait to see.',
      cards: [
        {
          icon: '🤢',
          title: 'First 6 to 24 hours',
          body: 'Vomiting is usually the first sign, sometimes with pieces of grape or raisin in it. Diarrhea, drooling and loss of appetite can follow.',
          tone: 'amber',
        },
        {
          icon: '😴',
          title: '24 to 72 hours',
          body: 'Tiredness, belly pain, not eating and drinking more or less than usual. These can mean the kidneys are struggling.',
          tone: 'red',
        },
        {
          icon: '🚱',
          title: 'Peeing less, or not at all',
          body: 'Little or no urine is a sign of serious kidney injury. Your dog needs emergency care straight away.',
          tone: 'red',
        },
        {
          icon: '🟢',
          title: 'No signs at all',
          body: 'Many dogs never get sick. But there is no way to know in advance which ones will, so a dog with no signs still needs a call to the vet.',
        },
      ],
    },
    {
      kind: 'list',
      label: 'The next hour',
      heading: 'What to do if your dog',
      headingAccent: 'ate grapes or raisins',
      items: [
        {
          icon: '📞',
          title: 'Call your vet now',
          body: 'Do not wait for signs. Tell them what your dog ate, how much, when, and how much it weighs. The checker gives you all four.',
        },
        {
          icon: '⏱️',
          title: 'Earlier is better',
          body: 'In the first couple of hours, your vet can usually bring the fruit back up with an injection. This is often the most useful step of all, so go in quickly.',
        },
        {
          icon: '🚫',
          title: 'Do not make your dog sick at home',
          body: 'Salt, mustard and fingers down the throat are dangerous, and hydrogen peroxide can damage the stomach lining. Leave it to your vet unless they tell you otherwise.',
        },
        {
          icon: '💧',
          title: 'Expect a hospital stay',
          body: 'Many dogs go on a drip for about 48 to 72 hours to support the kidneys, with blood tests to track kidney values. It works best when started before signs appear.',
        },
        {
          icon: '🧾',
          title: 'Check the rest of the food',
          body: 'Raisin bread, cookies and trail mix can also contain chocolate, xylitol or macadamia nuts. Bring the packaging so your vet can check every ingredient.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why grapes hurt',
      headingAccent: 'some dogs and not others',
      paragraphs: [
        'For decades no one knew what in grapes harmed dogs. Research from the ASPCA Animal Poison Control Center now points to tartaric acid as the leading suspect. Dogs appear to be unusually sensitive to it, and it can injure the parts of the kidney that filter the blood.',
        'Tartaric acid levels vary with grape variety, ripeness and growing conditions. That may explain a puzzle vets have seen for years: one dog eats a bunch of grapes with no trouble, while another becomes seriously ill after a handful of raisins.',
        'Because no one can predict how a given dog will react, vets treat any grape or raisin ingestion as potentially serious. The good news is that dogs treated early, before signs appear, usually do well.',
      ],
      bullets: [
        'Red, green, seeded, seedless, organic and homegrown grapes are all included.',
        'Raisins, sultanas and currants are dried grapes, so they are more concentrated by weight.',
        'Baking does not make raisins safe: bread, cookies, muffins and fruitcake still count.',
        'Homemade playdough made with cream of tartar, a form of tartaric acid, has caused similar kidney problems.',
      ],
    },
  ],
  faq: [
    {
      question: 'How many grapes can kill a dog?',
      answer:
        'There is no reliable number. The smallest amounts reported to cause kidney injury are about 19.6 g of grapes and 2.8 g of raisins per kilo of body weight. For a 10 lb dog that is roughly 18 grapes or just under half an ounce of raisins. Some dogs have been fine after eating much more, and no one can yet predict which dogs will react, so treat any amount as urgent.',
    },
    {
      question: 'My dog ate one grape. Should I worry?',
      answer:
        'A single grape is well below the doses seen in reported cases, especially for a medium or large dog. Still, call your vet. Because reactions are unpredictable, many vets prefer to make the dog vomit as a precaution, which is quick and simple compared with treating kidney injury.',
    },
    {
      question: 'How long after eating grapes will a dog get sick?',
      answer:
        'Vomiting usually starts within 6 to 24 hours. Signs of kidney injury, such as tiredness, not eating and peeing less, tend to appear 24 to 72 hours after eating. Do not wait for signs: treatment works best before they appear.',
    },
    {
      question: 'Are raisins worse than grapes?',
      answer:
        'Gram for gram, yes. Raisins are dried grapes, so the same fruit is packed into a much smaller, lighter piece. The lowest reported toxic dose for raisins is about 2.8 g per kilo, compared with about 19.6 g per kilo for fresh grapes.',
    },
    {
      question: 'What will the vet do if my dog ate grapes?',
      answer:
        'If it was recent, the vet will usually make your dog vomit and may give activated charcoal. Many dogs then go on IV fluids for about 48 to 72 hours, with blood tests to watch kidney values. Dogs that already have kidney injury may need longer, more intensive care.',
    },
    {
      question: 'Is raisin bread dangerous for dogs?',
      answer:
        'It can be. Baking does not remove the risk, so the raisins in bread, bagels, cookies and fruitcake count just like loose ones. Use the "food with raisins" option above to estimate how many your dog ate, and call your vet.',
    },
  ],
  schemaDescription:
    'Free checker that estimates how much grape or raisin a dog has eaten per kilo of body weight, compares it with the lowest doses reported in kidney injury cases, and gives next steps based on the time since eating.',
}
