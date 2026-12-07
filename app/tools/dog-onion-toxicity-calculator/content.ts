import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-onion-toxicity-calculator',
  metaTitle: 'Dog Ate Onion? Onion Toxicity Calculator: How Much Is Toxic',
  metaDescription:
    'Your dog ate onion? Enter raw, cooked or powdered onion, the amount and your dog\'s weight to see the dose, the risk level and what to do in the next 5 days.',
  eyebrow: '🧅 Free emergency tool',
  h1: 'My dog ate onion.',
  h1Accent: 'Is it dangerous?',
  intro:
    'Raw, cooked, fried or powdered, onion can damage your dog\'s red blood cells. Enter what was eaten and your dog\'s weight to see how close it comes to a toxic dose and what to do now.',
  micro: 'Based on published onion toxicity thresholds · Works in lb, kg, oz, g, cups and teaspoons · Not a substitute for your vet',
  emergency: true,
  proof: [
    { strong: '5 onion forms', text: 'from fresh to powder' },
    { strong: 'Dose in g/kg', text: 'the number your vet will ask for' },
    { strong: 'Daily eating', text: 'counted, because the damage adds up' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Using the calculator',
      heading: 'Four answers,',
      headingAccent: 'one clear result',
      lead: 'You do not need exact numbers. A sensible estimate, rounded up when you are unsure, gives your vet what they need.',
      steps: [
        {
          title: 'Your dog\'s weight',
          body: 'Use the weight from the last vet visit if you have it. If not, step on a bathroom scale holding your dog, then subtract your own weight. A rough figure is fine.',
        },
        {
          title: 'The form of onion',
          body: 'Raw, boiled, fried and roasted onion all count the same, because cooking does not make onion safe. Onion powder and dried minced onion are about nine times stronger by weight, since the water has been taken out. Leeks, shallots, scallions and chives are in the same plant family: enter them as fresh onion for a rough guide.',
        },
        {
          title: 'The amount',
          body: 'Weigh what is left if you can, or count onions, cups or teaspoons. For a dish cooked with onion, work out how much onion went into the portion your dog ate. When in doubt, use the higher guess.',
        },
        {
          title: 'Once, or every day',
          body: 'One snack and a little onion every day are different problems. Table scraps, gravy, stuffing and some baby foods contain onion or onion powder, and the damage builds up. If your dog has been eating it for days, choose that option.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Amounts by dog size',
      heading: 'How much onion it takes',
      headingAccent: 'to harm a dog',
      lead: 'Signs are seen consistently once a dog eats more than 0.5% of its body weight in onion at one time. That is 5 g per kilo. Here is what that looks like for different dogs.',
      columns: ['Dog weight', 'Raw or cooked onion', 'Medium onions', 'Onion powder'],
      rows: [
        ['10 lb (4.5 kg)', '0.8 oz (23 g)', 'About 1/7 of one', 'About 1 tsp'],
        ['20 lb (9 kg)', '1.6 oz (45 g)', 'About 1/3 of one', 'About 2 tsp'],
        ['40 lb (18 kg)', '3.2 oz (91 g)', 'A little over half', 'About 4 tsp'],
        ['60 lb (27 kg)', '4.8 oz (136 g)', 'About 1', 'About 2 tbsp'],
        ['80 lb (36 kg)', '6.4 oz (181 g)', 'About 1 1/4', 'About 2 3/4 tbsp'],
      ],
      note: 'A medium onion is taken as about 150 g (5.3 oz). Onion powder is about 2.4 g per teaspoon and roughly nine times as strong as fresh onion. Serious anemia is reported at about three times these amounts. Smaller amounts can still matter if eaten every day.',
    },
    {
      kind: 'cards',
      label: 'Reading the result',
      heading: 'What each dose level',
      headingAccent: 'means for your dog',
      lead: 'The calculator turns every form of onion into the same amount of fresh onion, then divides by your dog\'s weight. These are the levels it uses.',
      cards: [
        {
          icon: '🟢',
          title: 'Under 2 g/kg: low risk',
          body: 'A single snack this size is unlikely to cause anemia. Watch your dog for five days and call your vet if it seems weak or its gums look pale.',
        },
        {
          icon: '🟠',
          title: '2 to 5 g/kg: moderate',
          body: 'Below the level where problems are usually seen, but close enough to call your vet. They may want to make your dog vomit if it was recent, or check its blood in a few days.',
          tone: 'amber',
        },
        {
          icon: '🔴',
          title: '5 to 15 g/kg: high',
          body: 'Red blood cell damage is expected at this dose. Your dog should see a vet now, even if it seems fine. Signs often take days to appear.',
          tone: 'red',
        },
        {
          icon: '🚨',
          title: '15 g/kg and above: critical',
          body: 'This is the range where serious anemia is reported. Treat it as an emergency. With early treatment and blood monitoring, most dogs recover.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'The next five days',
      heading: 'Signs to watch for',
      headingAccent: 'after a dog eats onion',
      lead: 'Onion poisoning is slow. A dog can look completely normal for a day or more while its red blood cells are being damaged. These are the signs that mean your dog needs a vet.',
      items: [
        {
          icon: '🤢',
          title: 'Day one: an upset stomach',
          body: 'Vomiting, drooling, diarrhea or a sore belly can start within hours. Many dogs show nothing at all at this stage.',
        },
        {
          icon: '👅',
          title: 'Pale gums',
          body: 'Lift your dog\'s lip once a day and look at the gums. Check them today so you know what normal looks like. Pale, white or yellow gums mean a vet visit the same day.',
        },
        {
          icon: '🩸',
          title: 'Red or brown urine',
          body: 'Damaged red blood cells break apart and stain the urine. This usually shows up 1 to 5 days after eating.',
        },
        {
          icon: '😮‍💨',
          title: 'Fast breathing and tiredness',
          body: 'Fewer red blood cells means less oxygen. Panting at rest, a fast heartbeat, weakness and not wanting to walk are all warning signs.',
        },
        {
          icon: '🩺',
          title: 'Go back if signs appear',
          body: 'Even if your vet saw your dog on the first day, call again if any of these signs show up later. A blood test can pick up damage before it becomes dangerous.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why onion is',
      headingAccent: 'toxic to dogs',
      paragraphs: [
        'Onions contain sulfur compounds that dogs handle poorly. Once absorbed, they damage the hemoglobin inside red blood cells. The damaged hemoglobin clumps into small lumps called Heinz bodies, and the body then removes or bursts the affected cells. If enough are lost, the dog becomes anemic.',
        'Cooking, frying and drying do not destroy these compounds. That is why onion rings, gravy and soup are risks, and why onion powder is the strongest form of all: with the water removed, one teaspoon holds about as much as 0.8 oz (22 g) of fresh onion.',
        'The damage also builds up. The body replaces red blood cells slowly, so small amounts eaten every day can add up to a problem that one meal would not cause. Baby food, broth and table scraps seasoned with onion powder are common culprits.',
      ],
      bullets: [
        'Leeks, shallots, scallions and chives are in the same family and contain similar compounds.',
        'Garlic belongs to the same family and is several times stronger than onion.',
        'Akitas and Shiba Inus are reported to be more sensitive than other breeds.',
        'Dogs that are already anemic or unwell have less in reserve, so lower doses can matter.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much onion is toxic to a dog?',
      answer:
        'Problems are seen consistently when a dog eats more than 0.5% of its body weight in onion at once. That is about 5 g per kilo, or roughly 1.6 oz (a third of a medium onion) for a 20 lb dog. Serious anemia is reported at 15 to 30 g per kilo. Onion powder is about nine times stronger, so a 20 lb dog reaches 5 g per kilo with about 2 teaspoons.',
    },
    {
      question: 'My dog ate onion yesterday and seems fine. Is it safe?',
      answer:
        'Not necessarily. Signs of onion poisoning usually show 1 to 5 days after eating, once enough red blood cells have been destroyed. If the calculator shows a moderate or higher dose, call your vet even if your dog looks well, and keep checking its gums and urine for the rest of the week.',
    },
    {
      question: 'Is cooked onion safe for dogs?',
      answer:
        'No. Cooking, frying, roasting and drying do not destroy the compounds that damage red blood cells. Onion rings, gravy, soup, stuffing and pizza toppings are all risks. Dried and powdered onion are the most concentrated forms.',
    },
    {
      question: 'What if my dog ate food seasoned with onion powder?',
      answer:
        'A single bite of a seasoned food is unlikely to harm a medium or large dog. The real risk is repetition: a dog that gets onion-seasoned scraps, broth or baby food every day can slowly become anemic. If that sounds like your dog, choose the several-days option in the calculator and talk to your vet.',
    },
    {
      question: 'Are leeks, shallots, scallions and chives toxic to dogs?',
      answer:
        'Yes. They are in the same plant family as onion and garlic and contain similar compounds. Their strength varies, so enter the weight eaten as fresh onion for a rough guide, and call your vet if you are unsure.',
    },
    {
      question: 'What will the vet do for onion poisoning?',
      answer:
        'If your dog ate the onion recently, the vet may give an injection to make it vomit, followed by activated charcoal. They may check a blood sample over the following days to look for anemia. Dogs that become anemic may need fluids, oxygen or, in severe cases, a blood transfusion. Most dogs recover well when it is caught early.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates the dose of onion a dog has eaten from raw, cooked, powdered or dried onion and the dog\'s weight, and gives the risk level, the delayed signs to watch for and next steps.',
}
