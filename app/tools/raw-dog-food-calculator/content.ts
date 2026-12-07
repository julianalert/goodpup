import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/raw-dog-food-calculator',
  metaTitle: 'Raw Dog Food Calculator: How Much Raw to Feed Your Dog',
  metaDescription:
    'Work out how much raw food your dog or puppy needs per day, per meal and per week, split into muscle meat, bone, liver and organ for PMR or BARF feeding.',
  h1: 'How much raw food',
  h1Accent: 'should my dog eat?',
  intro:
    'Enter your dog\'s weight, age and activity. You get the daily raw portion split into meat, bone, liver and organ, per meal and per week for batch prep.',
  micro: 'Common raw-feeding percentages · PMR and BARF ratios · Amounts in oz, lb and grams',
  proof: [
    { strong: 'PMR and BARF', text: 'ratios side by side' },
    { strong: 'Puppy to adult', text: 'percentages by age' },
    { strong: 'Day, meal and week', text: 'ready for batch prep' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'How it works',
      heading: 'From body weight to',
      headingAccent: 'a weekly shopping list',
      lead: 'Raw feeding starts with a simple rule: a set share of your dog\'s body weight in food each day. These are the steps the calculator follows.',
      steps: [
        {
          title: 'Start from the right weight',
          body: 'Adults are fed on their ideal weight, not the weight they are now. Feeding an overweight dog 2.5% of its current weight keeps it overweight. Puppies are fed on their current weight, because they need fuel for growth.',
        },
        {
          title: 'Pick a percentage',
          body: 'Most adults do well on 2.5% of ideal weight a day. Drop to 2% for a senior, a quiet dog or a dog that needs to lose weight. Go up to 3% for working dogs, sport dogs and big hikers.',
        },
        {
          title: 'Choose a model',
          body: 'PMR uses only animal parts: muscle meat, bone, liver and other organs. BARF uses the same parts plus 10% vegetables and fruit. Both put bone at about 10% and organs at about 10% in total.',
        },
        {
          title: 'Split into meals and batch-prep a week',
          body: 'Divide the daily amount by the number of meals. Then multiply by seven, weigh out the week in portions and freeze them. Thaw a day or two of meals at a time in the fridge.',
        },
        {
          title: 'Adjust by the waistline',
          body: 'Weigh your dog every two weeks. If it is gaining when it should not be, cut the portion by about 10%. If it is losing or the ribs show, add 10%. The percentage is a starting point, not a rule.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Raw feeding chart',
      heading: 'How much raw food',
      headingAccent: 'by age and activity',
      lead: 'The daily amount as a share of body weight, and what that works out to for every 10 lb (4.5 kg) of dog.',
      columns: ['Dog', 'Daily amount', 'Per 10 lb (4.5 kg) of weight'],
      rows: [
        ['Adult, low activity, senior or losing weight', '2% of ideal weight', '3.2 oz (91 g)'],
        ['Adult, typical activity', '2.5% of ideal weight', '4 oz (113 g)'],
        ['Adult, very active or working', '3% of ideal weight', '4.8 oz (136 g)'],
        ['Puppy, 2–4 months', '8–10% of current weight', '12.8–16 oz (363–454 g)'],
        ['Puppy, 4–6 months', '6–8% of current weight', '9.6–12.8 oz (272–363 g)'],
        ['Puppy, 6–9 months', '4–6% of current weight', '6.4–9.6 oz (181–272 g)'],
        ['Puppy, 9–12 months', '3–4% of current weight', '4.8–6.4 oz (136–181 g)'],
      ],
      note: 'These are common raw-feeding rules of thumb, not fixed requirements. Puppy amounts fall as a share of weight, but the total usually keeps rising because the puppy keeps getting heavier.',
    },
    {
      kind: 'cards',
      label: 'PMR and BARF',
      heading: 'What goes in each part',
      headingAccent: 'of the bowl',
      lead: 'Both models are built from the same building blocks. Knowing which cut belongs where is what keeps a raw diet on track.',
      cards: [
        {
          icon: '🥩',
          title: 'Muscle meat: 70–80%',
          body: 'The base of the diet. Heart, gizzards, tongue and green tripe count here too, even though a butcher calls them organs, because they work like muscle rather than producing anything.',
        },
        {
          icon: '🦴',
          title: 'Raw edible bone: 10%',
          body: 'Soft bones your dog can chew up fully, such as chicken necks, wings and backs. Hard, white, crumbly stools mean too much bone. Loose stools can mean too little.',
        },
        {
          icon: '🍖',
          title: 'Liver: 5%',
          body: 'Very rich in vitamin A and copper. More than about 5% often causes loose stools, and over months it can mean too much vitamin A. Feed it in small pieces a few times a week.',
        },
        {
          icon: '🫘',
          title: 'Other secreting organs: 5%',
          body: 'Organs that make something, such as kidney, spleen, pancreas and brain. Lung and heart do not count here. Rotate between them if you can.',
        },
        {
          icon: '🥦',
          title: 'Vegetables and fruit: 10% (BARF)',
          body: 'Purée or lightly cook them so your dog can digest them. Leafy greens, squash, broccoli and berries are common choices. Never use onion, garlic, grapes or raisins.',
          tone: 'amber',
        },
        {
          icon: '🐟',
          title: 'The extras that fill gaps',
          body: 'Meat, bone and organ alone often fall short on a few nutrients. Oily fish, eggs and a vitamin E source are common add-ins. A vet nutritionist can tell you what your recipe is missing.',
          tone: 'amber',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Safety',
      heading: 'Handle raw food',
      headingAccent: 'like raw chicken',
      lead: 'Because that is what it is. The biggest risks of raw feeding are to the people in your home, not just to your dog.',
      items: [
        {
          icon: '🔥',
          title: 'Never feed cooked bones',
          body: 'Cooking makes bones hard and brittle. They splinter into sharp pieces that can cut the mouth or block or tear the gut. Only raw bones belong in a raw diet.',
        },
        {
          icon: '📏',
          title: 'Size every bone to your dog',
          body: 'A bone should be too big to swallow whole. Gulpers do better with ground bone. Skip the leg bones of cattle, which are hard enough to break teeth, and always supervise bone meals.',
        },
        {
          icon: '🧼',
          title: 'Clean up every time',
          body: 'Raw meat often carries Salmonella and Listeria. Wash hands, knives, boards, bowls and counters in hot soapy water after each meal, and keep dog food prep away from your own food.',
        },
        {
          icon: '🧊',
          title: 'Thaw in the fridge',
          body: 'Keep portions frozen and move one or two days\' worth to the fridge at a time. Never thaw on the counter, and pick up anything your dog has not eaten within about 30 minutes.',
        },
        {
          icon: '👶',
          title: 'Know who is most at risk',
          body: 'Dogs can carry and shed these germs while looking healthy. Young children, pregnant people, older adults and anyone with a weak immune system are most at risk. Talk to your doctor and vet if that includes your home.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'Balance',
      heading: 'The hard part is',
      headingAccent: 'getting it complete',
      paragraphs: [
        'Getting the amount right is easy. Getting the nutrients right is the hard part. When researchers have checked home-made dog food recipes against nutrient standards, most fell short on at least one essential nutrient. Raw recipes are no exception.',
        'The usual gaps are predictable. Muscle meat, bone and organ often leave a diet short on vitamin E, zinc and iodine. Chicken and pork are high in omega-6 fats, which need omega-3 from fish or fish oil to balance them. Vitamin D and manganese can also come up short.',
        'You do not need perfect balance in every bowl. Raw feeders aim for balance over a week or two by rotating proteins and organs. But "it averages out" only works if the ingredients can add up to complete in the first place.',
        'The American Veterinary Medical Association and the FDA both advise against feeding raw meat to pets because of the infection risk. If you choose raw anyway, the safest routes are a commercial raw food labeled complete and balanced, or a recipe written for your dog by a board-certified veterinary nutritionist.',
      ],
      bullets: [
        'Vitamin E: often added as a supplement, since fresh meat holds little.',
        'Zinc: higher in red meat and some shellfish than in poultry.',
        'Iodine: usually needs a measured source such as a kelp product your vet approves.',
        'Omega-3: oily fish such as sardines, or a fish oil dosed by EPA and DHA.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much raw food should I feed my dog a day?',
      answer:
        'Most adult dogs eat 2 to 3% of their ideal body weight in raw food a day, with 2.5% a good starting point. A 50 lb dog at 2.5% eats about 1.25 lb (567 g) a day. Use 2% for seniors, quiet dogs and dogs that need to lose weight, and 3% for very active dogs.',
    },
    {
      question: 'How much raw food should a puppy eat?',
      answer:
        'Puppies eat a bigger share of their current weight: about 8 to 10% at 2 to 4 months, 6 to 8% at 4 to 6 months, 4 to 6% at 6 to 9 months and 3 to 4% at 9 to 12 months. Split it into three meals while your puppy is young. Because growing bones are sensitive to calcium and phosphorus, have your vet or a vet nutritionist check the recipe.',
    },
    {
      question: 'What is the difference between PMR and BARF?',
      answer:
        'PMR (prey model raw) uses only animal parts: about 80% muscle meat, 10% raw edible bone, 5% liver and 5% other secreting organ. BARF (biologically appropriate raw food) adds plants: about 70% meat, 10% bone, 5% liver, 5% other organ and 10% vegetables and fruit. Neither is complete on its own without attention to the nutrients that are often missing.',
    },
    {
      question: 'Does heart count as an organ in raw feeding?',
      answer:
        'No. Heart is a muscle, so raw feeders count it as muscle meat, along with gizzards, tongue and green tripe. The organ share is for secreting organs such as liver, kidney, spleen, pancreas and brain. Counting heart as organ is one of the most common mistakes in homemade raw diets.',
    },
    {
      question: 'Can I give my dog cooked bones?',
      answer:
        'No. Cooked bones become brittle and splinter into sharp pieces that can damage the mouth, throat and gut. That includes bones from roasts, chicken dinners and barbecue. Raw, non-weight-bearing bones sized so your dog cannot swallow them whole are the only bones used in raw feeding, and only with supervision.',
    },
    {
      question: 'Does my dog need supplements on a raw diet?',
      answer:
        'Often, yes. Home raw diets made of meat, bone and organ are commonly low in vitamin E, zinc and iodine, and can be short on omega-3 fats. A commercial raw food labeled complete and balanced is formulated to cover these. For a homemade diet, ask a board-certified veterinary nutritionist which supplements your recipe needs.',
    },
  ],
  schemaDescription:
    'Free raw dog food calculator that works out a dog\'s or puppy\'s daily raw portion from body weight, age and activity, and splits it into muscle meat, bone, liver, organ and vegetables for PMR or BARF, per day, per meal and per week.',
}
