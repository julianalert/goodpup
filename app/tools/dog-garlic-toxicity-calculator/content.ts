import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-garlic-toxicity-calculator',
  metaTitle: 'Dog Ate Garlic? Garlic Toxicity Calculator: How Much Is Toxic',
  metaDescription:
    'Your dog ate garlic? Enter cloves, powder, garlic salt or garlic bread and your dog\'s weight to see the dose per kilo, the risk level and what to do next.',
  eyebrow: '🧄 Free emergency tool',
  h1: 'My dog ate garlic.',
  h1Accent: 'How much is too much?',
  intro:
    'Garlic is several times stronger than onion and can damage your dog\'s red blood cells. Enter the form, the amount and your dog\'s weight to see the dose and what to do next.',
  micro: 'Based on published garlic research in dogs · Cloves, powder, garlic salt and garlic bread · Not a substitute for your vet',
  emergency: true,
  proof: [
    { strong: '6 garlic forms', text: 'from cloves to garlic bread' },
    { strong: 'Dose in g/kg', text: 'of fresh garlic, for your vet' },
    { strong: 'Daily use', text: 'from supplements and scraps counted' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Using the calculator',
      heading: 'Get the amount right,',
      headingAccent: 'even in a hurry',
      lead: 'Garlic comes in many forms, and a spoonful of one can be ten times stronger than a spoonful of another. Here is how to get each answer right.',
      steps: [
        {
          title: 'Your dog\'s weight',
          body: 'The figure from your last vet visit is ideal. Otherwise, weigh yourself holding your dog and subtract your own weight. Being a few pounds out will not change the advice much.',
        },
        {
          title: 'The form of garlic',
          body: 'Pick cloves, a whole bulb, fresh garlic by weight, garlic powder, garlic salt or garlic bread. The calculator turns each one into the same amount of fresh garlic so doses can be compared. Roasted, fried or cooked garlic counts the same as raw.',
        },
        {
          title: 'How much',
          body: 'Count the cloves or spoonfuls, or weigh what is left. Cloves and slices of garlic bread vary a lot, so you can change the grams per unit to match yours. If you are not sure, use the higher number.',
        },
        {
          title: 'Once, or every day',
          body: 'Garlic given daily as a supplement or a home flea remedy adds up over time. Choose the several-days option and enter how long your dog has been getting it.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Garlic by form',
      heading: 'How strong is',
      headingAccent: 'each form of garlic?',
      lead: 'Dried garlic is concentrated, so a spoonful of powder goes much further than a clove. This is what each form adds up to, and how little it takes for a 20 lb (9 kg) dog to reach each level.',
      columns: ['Form', 'One unit', 'Same as fresh garlic', '20 lb dog: call your vet from', '20 lb dog: high risk from'],
      rows: [
        ['Fresh clove', 'About 4 g', '4 g', 'About 2 cloves', 'About 11 cloves'],
        ['Whole bulb', 'About 40 g', '40 g', 'About 1/4 bulb', 'About 1 bulb'],
        ['Garlic powder', '1 tsp, about 3 g', 'About 15 g', 'About 1/2 tsp', 'About 3 tsp (1 tbsp)'],
        ['Garlic salt', '1 tsp, about 6 g', 'About 10 g', 'About 1 tsp', 'About 4 1/2 tsp'],
        ['Garlic bread', '1 slice', 'About 2 g (varies a lot)', '4 to 5 slices', 'About 23 slices'],
      ],
      note: 'Estimates. Cloves range from about 2 g to over 6 g. We count 1 g of garlic powder as 5 g of fresh garlic, which errs on the cautious side. Garlic salt is about one third garlic powder and two thirds salt. "Call your vet from" is 1 g per kilo and "high risk" is 5 g per kilo of fresh garlic.',
    },
    {
      kind: 'cards',
      label: 'Reading the result',
      heading: 'What each dose level',
      headingAccent: 'means for your dog',
      lead: 'The result is the amount of fresh garlic per kilo of your dog\'s weight. These are the levels the calculator uses.',
      cards: [
        {
          icon: '🟢',
          title: 'Under 1 g/kg: low risk',
          body: 'A bite of garlic bread or a seasoned scrap is unlikely to harm your dog. Watch for five days and keep garlic off the menu from now on.',
        },
        {
          icon: '🟠',
          title: '1 to 5 g/kg: moderate',
          body: 'One meal at this level does not usually cause anemia, but it is enough to call your vet. Watch closely for five days, because signs are delayed.',
          tone: 'amber',
        },
        {
          icon: '🔴',
          title: '5 to 15 g/kg: high',
          body: 'In a published study, 5 g/kg a day damaged red blood cells in healthy dogs within a week. A single large dose can do harm too. See a vet now.',
          tone: 'red',
        },
        {
          icon: '🚨',
          title: '15 g/kg and above: critical',
          body: 'A dose this large can cause serious anemia. Go to your vet or an emergency clinic now. Early treatment and blood checks give the best outcome.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Common myths',
      heading: 'Garlic myths that',
      headingAccent: 'put dogs at risk',
      lead: 'Garlic has a reputation as a healthy extra for dogs. The evidence does not back that up, and the risks are real.',
      items: [
        {
          icon: '🪲',
          title: '"Garlic keeps fleas away"',
          body: 'There is no good evidence that garlic repels fleas or ticks. Your vet can recommend a flea product that actually works, without any risk to red blood cells.',
        },
        {
          icon: '💊',
          title: '"A daily supplement is harmless"',
          body: 'Garlic tablets, oils and powders given every day expose red blood cells to the same compounds again and again. The damage can build up over weeks.',
        },
        {
          icon: '🍲',
          title: '"Cooked garlic is safe"',
          body: 'Roasting, frying and baking do not destroy the compounds that harm dogs. Dried and powdered garlic are the most concentrated forms of all.',
        },
        {
          icon: '🥖',
          title: '"It was only a little in the food"',
          body: 'One slice of garlic bread rarely matters for a large dog. Garlicky scraps every day for a small dog are a different story.',
        },
        {
          icon: '🦴',
          title: '"Some dog treats contain it, so it must be fine"',
          body: 'A few pet products list small amounts of garlic. Low amounts may not cause harm, but there is no proven benefit, so there is no reason to add more on top.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why garlic is',
      headingAccent: 'harder on dogs than onion',
      paragraphs: [
        'Garlic, onion, leeks and chives all contain sulfur compounds that damage the hemoglobin inside red blood cells. The damaged cells form small clumps called Heinz bodies and are removed by the body. If a dog loses enough of them it becomes anemic: weak, pale and short of breath.',
        'Garlic carries more of these compounds than onion. It is commonly described as about three to five times as potent, which is why a few cloves can matter for a small dog. Dried and powdered garlic are stronger again, because the water has been removed.',
        'The best-known study (Lee and colleagues, American Journal of Veterinary Research, 2000) gave healthy dogs garlic extract equal to 5 g of whole garlic per kilo every day for a week. Their red blood cells showed clear damage, although none of the dogs became anemic. That is why the calculator treats 5 g/kg as a high dose and sets the call-your-vet level well below it.',
      ],
      bullets: [
        'Signs are delayed: vomiting can happen on the first day, but weakness, pale gums and red or brown urine usually show 1 to 5 days later.',
        'Akitas and Shiba Inus are reported to be more sensitive to garlic and onion.',
        'Garlic bread and buttery dishes add fat, which can upset the stomach or trigger pancreatitis.',
        'Garlic salt is mostly salt. A lot of it can cause salt poisoning in a small dog.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much garlic is toxic to a dog?',
      answer:
        'There is no single cut-off. In a published study, 5 g of fresh garlic per kilo a day damaged red blood cells in healthy dogs within a week. We suggest calling your vet from 1 g per kilo, which for a 20 lb (9 kg) dog is about two average cloves. A few cloves eaten once by a large dog are less of a worry than garlic given every day to a small one.',
    },
    {
      question: 'Is a little garlic good for dogs?',
      answer:
        'There is no good evidence that garlic improves a dog\'s health, boosts its immune system or repels fleas. Because it can damage red blood cells and the effect builds up, most vets advise against giving it on purpose, even in small amounts.',
    },
    {
      question: 'My dog ate garlic bread. What should I do?',
      answer:
        'One slice usually holds only a small amount of garlic, so a medium or large dog is unlikely to be poisoned by it. The butter and oil can upset the stomach. Enter the number of slices in the calculator. Small dogs, whole loaves and very garlicky breads are worth a call to your vet.',
    },
    {
      question: 'Is garlic powder worse than fresh garlic?',
      answer:
        'Yes, gram for gram. With the water removed, garlic powder is several times stronger than fresh garlic. We count each gram of powder as 5 g of fresh garlic, which is a cautious estimate. That makes one teaspoon of powder roughly equal to four fresh cloves.',
    },
    {
      question: 'How long after eating garlic will my dog show symptoms?',
      answer:
        'Vomiting, drooling or diarrhea can start within a day. Signs of anemia, such as weakness, pale gums, fast breathing and red or brown urine, usually show 1 to 5 days later. After a moderate or larger dose, your vet may want to recheck a blood sample during that window.',
    },
    {
      question: 'What will the vet do for garlic poisoning?',
      answer:
        'If your dog ate the garlic recently, the vet may make it vomit and give activated charcoal to soak up what is left. Over the next few days they may check its blood for anemia. Dogs that become anemic can need fluids, oxygen and, in rare severe cases, a blood transfusion. Most dogs make a full recovery.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates the dose of garlic a dog has eaten from cloves, bulbs, garlic powder, garlic salt or garlic bread and the dog\'s weight, and gives the risk level, delayed signs and next steps.',
}
