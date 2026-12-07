import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-xylitol-toxicity-calculator',
  metaTitle: 'Dog Ate Gum or Xylitol? Dog Xylitol Toxicity Calculator',
  metaDescription:
    'Your dog ate sugar-free gum, mints, candy or peanut butter? Enter the product, amount and weight to see the xylitol dose, the risk level and what to do now.',
  eyebrow: '🍬 Free emergency tool',
  h1: 'My dog ate sugar-free gum.',
  h1Accent: 'Is it an emergency?',
  intro:
    'Enter your dog\'s weight, the product and how much is missing. You will see the xylitol dose per kilo, how serious it is, and what to do right now.',
  micro: 'Based on published xylitol thresholds · Works in lb and kg · Not a substitute for your vet',
  emergency: true,
  proof: [
    { strong: '6 product types', text: 'or the exact grams from a label' },
    { strong: 'Dose in g/kg', text: 'the figure vets use to judge risk' },
    { strong: '4 risk levels', text: 'with next steps for each' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Using the calculator',
      heading: 'Find the xylitol,',
      headingAccent: 'then count what is gone',
      lead: 'Xylitol works fast, so do not spend long on this. A rough answer in two minutes beats a perfect one in twenty.',
      steps: [
        {
          title: 'Check the label',
          body: 'Xylitol can also be listed as birch sugar or E967. If you find it, look at the Nutrition Facts panel: sugar-free products often list grams of sugar alcohol per serving. If xylitol is the only sugar alcohol in the ingredients, that figure is the xylitol. If several are listed, use the full figure to be safe.',
        },
        {
          title: 'Count what is missing',
          body: 'Count the empty spaces in the gum pack, or compare the jar or bag with what is left. If you are not sure, assume the most your dog could have eaten. Over-estimating is far safer than missing a dangerous dose.',
        },
        {
          title: 'Enter your dog\'s weight',
          body: 'Use the weight from your last vet visit if you know it. A rough figure is fine. Small dogs are at the greatest risk, because a single piece of gum can be a toxic dose for them.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Where xylitol hides',
      heading: 'How much xylitol is in',
      headingAccent: 'common sugar-free products',
      lead: 'Typical amounts, and how little it takes to put a 22 lb (10 kg) dog at risk. For that dog, 1 g of xylitol can crash blood sugar and 5 g can damage the liver.',
      columns: ['Product', 'Typical xylitol', 'Low blood sugar risk, 22 lb dog', 'Liver risk, 22 lb dog'],
      rows: [
        ['Sugar-free gum', '0.2–1 g per piece', '1 to 5 pieces', '5 to 25 pieces'],
        ['Xylitol breath mints', 'Up to about 1 g per mint (estimate)', 'From 1 mint', 'From 5 mints'],
        ['Xylitol sweetener (granules)', 'About 4 g per teaspoon', '¼ teaspoon', '1¼ teaspoons'],
        ['Sugar-free candy and lozenges', 'None to most of the piece', '1 g of xylitol', '5 g of xylitol'],
        ['Nut butters made with xylitol', 'Varies by brand', '1 g of xylitol', '5 g of xylitol'],
        ['Sugar-free baked goods', 'Varies by recipe', '1 g of xylitol', '5 g of xylitol'],
        ['Chewable vitamins, gummies, toothpaste, some liquid medicines', 'Varies', '1 g of xylitol', '5 g of xylitol'],
      ],
      note: 'Typical figures are estimates: brands vary and many do not print the xylitol content. The 22 lb columns use 0.1 g per kilo for low blood sugar and 0.5 g per kilo for liver failure.',
    },
    {
      kind: 'cards',
      label: 'Reading the result',
      heading: 'What each dose level',
      headingAccent: 'means for your dog',
      lead: 'Vets judge xylitol poisoning by grams of xylitol per kilo of body weight. These are the levels the calculator uses.',
      cards: [
        {
          icon: '🟢',
          title: 'Under 0.05 g/kg: low',
          body: 'Below the levels linked to poisoning, but still call your vet. Many vets treat any xylitol ingestion, because product contents are uncertain and dogs vary.',
        },
        {
          icon: '🟠',
          title: '0.05 to 0.1 g/kg: moderate',
          body: 'Close to the level where blood sugar can crash. Your vet will likely want to see your dog and may make it vomit while it is still alert.',
          tone: 'amber',
        },
        {
          icon: '🔴',
          title: '0.1 to 0.5 g/kg: high',
          body: 'Enough to cause dangerously low blood sugar: weakness, wobbliness, collapse or seizures. Go to an emergency vet now. Dogs at this dose usually stay in for blood sugar checks.',
          tone: 'red',
        },
        {
          icon: '🚨',
          title: 'Over 0.5 g/kg: critical',
          body: 'Risk of acute liver failure on top of low blood sugar. Your dog needs hospital treatment straight away and liver blood tests over the following days.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'The next hour',
      heading: 'What to do if your dog',
      headingAccent: 'ate xylitol',
      items: [
        {
          icon: '🚗',
          title: 'Go now, call on the way',
          body: 'Xylitol acts within minutes, so there is no time to wait and see. Call your vet or a pet poison hotline as you head out, so the clinic is ready when you arrive.',
        },
        {
          icon: '🍯',
          title: 'Sugar on the gums, only if told',
          body: 'If your dog turns weak or wobbly, a poison line may tell you to rub a little corn syrup or honey on its gums on the way. Rub it on. Do not pour liquid into the mouth.',
        },
        {
          icon: '🚫',
          title: 'Do not make a weak dog vomit',
          body: 'A dog that is weak, wobbly or collapsed can choke. Only make your dog sick if a vet tells you to and explains how.',
        },
        {
          icon: '🧾',
          title: 'Bring the packaging',
          body: 'The ingredient list and Nutrition Facts panel help your vet work out the real dose. Bring the pack, jar or wrapper, even if it is empty.',
        },
        {
          icon: '👀',
          title: 'Watch for three days',
          body: 'Liver failure can appear 12 to 72 hours after eating, even in a dog that seemed fine. Tiredness, not eating, vomiting, yellow gums or eyes, or unusual bruising mean your dog needs to be seen again.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why xylitol is',
      headingAccent: 'so dangerous for dogs',
      paragraphs: [
        'Xylitol is a sugar alcohol used to sweeten gum, mints, candy and sugar-free baking. In people it barely changes insulin levels. In dogs it triggers a large, fast release of insulin, which pulls sugar out of the blood. Blood sugar can fall low enough to cause weakness, collapse and seizures within an hour.',
        'Larger doses can also cause acute liver failure. Exactly why is not fully understood, and liver damage can happen even in dogs that never had low blood sugar. That is why vets repeat liver blood tests for a few days after a big dose.',
        'Because the dose is measured per kilo, small dogs are most at risk. A piece of gum that barely registers for a Labrador can be a high dose for a Chihuahua.',
      ],
      bullets: [
        'On labels, xylitol can appear as xylitol, birch sugar or E967.',
        'Other sugar alcohols such as erythritol, sorbitol and maltitol are not known to cause the same blood sugar crash, though large amounts can cause diarrhea.',
        'Xylitol also turns up in chewable vitamins, gummies, toothpaste, mouthwash and some liquid medicines.',
        'Most peanut butter is xylitol-free, but check the jar before using it as a treat or to hide a pill.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much xylitol is toxic to dogs?',
      answer:
        'About 0.1 g of xylitol per kilo of body weight can cause dangerously low blood sugar, and about 0.5 g per kilo can cause acute liver failure. For a 22 lb (10 kg) dog, that is 1 g and 5 g. A piece of sugar-free gum can hold up to about 1 g, so a single piece can be enough for a small dog.',
    },
    {
      question: 'My dog ate one piece of gum. Is that dangerous?',
      answer:
        'It depends on the gum and the size of your dog. A piece with 1 g of xylitol is about 0.22 g/kg for a 10 lb dog, which is a high dose, but about 0.03 g/kg for a 70 lb dog. Gum makers rarely print the xylitol content, so call your vet whatever size your dog is.',
    },
    {
      question: 'How long does xylitol take to affect a dog?',
      answer:
        'Signs of low blood sugar usually begin within 10 to 60 minutes: vomiting, weakness, wobbliness, collapse or seizures. They can sometimes start later, so a dog that seems fine is not yet out of danger. Liver failure, when it happens, shows up 12 to 72 hours after eating.',
    },
    {
      question: 'What will the vet do for xylitol poisoning?',
      answer:
        'If your dog ate it very recently and is still alert, the vet may make it vomit. Then they check blood sugar, often again and again over several hours, and give sugar through a drip if it drops. After a larger dose your dog will have liver blood tests over the next few days and medicines to support the liver. Dogs treated quickly for low blood sugar alone usually recover well. Liver failure is much harder to treat, which is why speed matters.',
    },
    {
      question: 'Is there xylitol in peanut butter?',
      answer:
        'Most peanut butter has none, but a few nut butters do, often ones sold as sugar-free or high-protein. Check the ingredients for xylitol, birch sugar or E967 before giving any to your dog. Our Peanut Butter Safety Checker can read an ingredient list for you.',
    },
    {
      question: 'Is birch sugar the same as xylitol?',
      answer:
        'Yes. Birch sugar is another name for xylitol, and E967 is its food additive code. All three names mean the same compound, and it is just as dangerous to dogs whatever the label calls it.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates the xylitol dose a dog has eaten from sugar-free gum, mints, candy, sweetener, nut butter or baking, and gives the risk level and next steps.',
}
