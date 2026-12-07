import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-treat-calculator',
  metaTitle: 'Dog Treat Calculator: How Many Treats Can My Dog Have a Day?',
  metaDescription:
    'Find your dog\'s daily treat allowance under the 10% rule, see how many biscuits, chews or carrots that is, and how much to trim meals to keep weight steady.',
  h1: 'How many treats',
  h1Accent: 'can my dog have a day?',
  intro:
    'Enter your dog\'s weight and life stage to get a daily treat budget in calories. Add the treats you give to see whether you are over, and how much to take off the meals.',
  micro: 'Uses the 10% treat rule vets recommend · 11 common treats and foods · Shows how much to trim meals',
  proof: [
    { strong: '10% rule', text: 'the treat limit vets recommend' },
    { strong: '11 common treats', text: 'from training bites to cheese' },
    { strong: 'Meal trim', text: 'so the day\'s total stays the same' },
  ],
  sections: [
    {
      kind: 'prose',
      label: 'The 10% rule',
      heading: 'Why treats get',
      headingAccent: 'a budget',
      paragraphs: [
        'Your dog\'s main food is built to be complete: the right protein, fat, vitamins and minerals in every bowl. Most treats are not. Vets and nutrition guidelines suggest keeping treats and extras to no more than 10% of the day\'s calories, so the balanced food still makes up at least 90%.',
        'The rule also protects your dog\'s waistline. Treats are small, so they are easy to underestimate. A medium dental chew can hold as many calories as a fifth of a small dog\'s daily food, and a spoonful of peanut butter is close to 100 kcal.',
        'The budget is a ceiling, not a target. If your dog gets close to it every day, take the same number of calories off the meals so the total stays where it should be.',
      ],
      bullets: [
        'Count everything that is not the main meal: biscuits, chews, cheese for pills, table scraps and lick mats.',
        'Training days use more treats. Break them small or use kibble from the day\'s portion.',
        'A dog on a diet still gets 10%, but of a smaller total, so swap to low-calorie options.',
      ],
    },
    {
      kind: 'table',
      label: 'Quick reference',
      heading: 'Daily treat budget',
      headingAccent: 'by weight',
      lead: 'For a typical spayed or neutered adult dog. Puppies, working dogs and very active dogs get more; inactive dogs and dogs on a diet get less.',
      columns: ['Dog weight', 'Daily calories', 'Treat budget', 'Equals about'],
      rows: [
        ['5 lb (2.3 kg)', '205 kcal', '21 kcal', '1 small biscuit or 7 training treats'],
        ['10 lb (4.5 kg)', '350 kcal', '35 kcal', '1½ small biscuits or 11 training treats'],
        ['20 lb (9.1 kg)', '585 kcal', '59 kcal', '2½ small biscuits or 19 training treats'],
        ['30 lb (13.6 kg)', '795 kcal', '80 kcal', '4 small biscuits or 26 training treats'],
        ['40 lb (18.1 kg)', '985 kcal', '99 kcal', '4½ small biscuits or 33 training treats'],
        ['50 lb (22.7 kg)', '1,165 kcal', '117 kcal', '5½ small biscuits or 39 training treats'],
        ['60 lb (27.2 kg)', '1,335 kcal', '134 kcal', '6½ small biscuits or 44 training treats'],
        ['70 lb (31.8 kg)', '1,500 kcal', '150 kcal', '7½ small biscuits or 50 training treats'],
        ['80 lb (36.3 kg)', '1,655 kcal', '166 kcal', '8 small biscuits or 55 training treats'],
        ['100 lb (45.4 kg)', '1,960 kcal', '196 kcal', '9½ small biscuits or 65 training treats'],
      ],
      note: 'Daily calories = 1.6 × resting energy (70 × kg^0.75). A small biscuit is taken as 20 kcal and a tiny training treat as 3 kcal. Check your own pack, since treats vary widely.',
    },
    {
      kind: 'list',
      label: 'Hidden calories',
      heading: 'Treats people',
      headingAccent: 'forget to count',
      lead: 'When a dog gains weight on the "right" amount of food, one of these is usually the reason.',
      items: [
        { icon: '🦷', title: 'Dental chews', body: 'A daily dental chew for a medium dog often has 60 to 80 kcal. Given every day, that alone can be most of the treat budget.' },
        { icon: '🥜', title: 'Peanut butter in toys', body: 'A stuffed chew toy can hold two or three tablespoons. At around 95 kcal each, that is a small meal. Check the jar for xylitol, too.' },
        { icon: '💊', title: 'Pill pockets and cheese', body: 'Hiding medicine in cheese, ham or a soft treat adds up quickly, especially for a dog on twice-daily tablets.' },
        { icon: '🍽️', title: 'Table scraps and plate licking', body: 'A crust, a bit of fat trimmed off a steak or a licked plate can add 50 to 100 kcal without anyone noticing.' },
        { icon: '🦴', title: 'Long-lasting chews', body: 'Bully sticks, yak chews and other long-lasting chews are dense in calories. Count them by the inch or by weight.' },
      ],
    },
    {
      kind: 'cards',
      label: 'Lighter options',
      heading: 'Treats that go',
      headingAccent: 'a long way',
      lead: 'Low-calorie treats let you reward often without blowing the budget. Introduce new foods in small amounts.',
      cards: [
        { icon: '🥕', title: 'Baby carrots', body: 'About 4 kcal each, crunchy and cheap. Cut them lengthwise for small dogs to avoid choking.' },
        { icon: '🫐', title: 'Blueberries', body: 'Under 1 kcal per berry. Easy to toss, easy to count and a good size for training.' },
        { icon: '🍎', title: 'Apple slices', body: 'Around 12 kcal a slice. Remove the core and seeds first.' },
        { icon: '🍗', title: 'Plain cooked chicken', body: 'About 47 kcal per ounce. Cut into tiny cubes it makes a high-value reward for hard training work.' },
        { icon: '🍇', title: 'Never grapes or raisins', body: 'Even small amounts can cause kidney failure in some dogs. Onions, garlic, chocolate and xylitol are also off the list.', tone: 'red' },
      ],
    },
    {
      kind: 'steps',
      label: 'Making it work',
      heading: 'How to fit treats into',
      headingAccent: 'your dog\'s day',
      steps: [
        { title: 'Find the budget', body: 'Use the calculator above. The budget is 10% of your dog\'s estimated daily calories for its weight and life stage.' },
        { title: 'Count a normal day', body: 'Write down every treat, chew and extra for one typical day. Most people are surprised by the total.' },
        { title: 'Trim the meals', body: 'Take the same number of calories off the main meals. The calculator shows how much that is, and roughly how many tablespoons per cup.' },
        { title: 'Check the waist monthly', body: 'Use the Body Condition Score Checker once a month. If the waist is fading, cut treats first, then meals.' },
      ],
    },
  ],
  faq: [
    {
      question: 'How many treats can I give my dog a day?',
      answer:
        'Keep treats under 10% of your dog\'s daily calories. For a typical 30 lb neutered adult that is about 80 kcal: roughly four small biscuits, 26 tiny training treats or 20 baby carrots. Use the calculator for your dog\'s weight and lifestyle, and check the calories on your own treats.',
    },
    {
      question: 'Do dental chews count as treats?',
      answer:
        'Yes. Dental chews have calories like any other treat, often 60 to 80 kcal for a medium chew and more for large ones. If your dog gets one daily, count it in the treat budget and trim meals or other treats to match.',
    },
    {
      question: 'Can treats make my dog overweight?',
      answer:
        'Yes, and they are one of the most common reasons. An extra 10% of calories every day, kept up for months, is enough to cause steady weight gain. If your dog is already heavy, the Dog Weight Loss Planner sets a lower calorie target that includes treats.',
    },
    {
      question: 'What are good low-calorie treats for dogs?',
      answer:
        'Baby carrots, green beans, cucumber, blueberries and apple slices without seeds are all low in calories. Tiny pieces of plain cooked chicken are a good high-value option. Avoid grapes, raisins, onions, garlic, chocolate, macadamia nuts and anything sweetened with xylitol.',
    },
    {
      question: 'Is it OK to use my dog\'s kibble as treats?',
      answer:
        'Yes, and it is one of the easiest ways to train without extra calories. Measure out the day\'s food in the morning, set aside a handful for training and rewards, and serve the rest as meals. Some dogs work happily for kibble; save tastier treats for hard tasks.',
    },
    {
      question: 'My puppy gets a lot of treats during training. Is that a problem?',
      answer:
        'Puppies need more calories, so their budget is larger, but treats should still stay around 10% so growth stays balanced. Use pea-sized pieces, count part of the puppy\'s kibble as rewards and keep sessions short. If your puppy looks round rather than lean, check portions with your vet.',
    },
  ],
  schemaDescription:
    'Free dog treat calculator that sets a daily treat allowance under the 10% rule from weight and life stage, compares the treats you give with it and shows how much to trim meals.',
}
