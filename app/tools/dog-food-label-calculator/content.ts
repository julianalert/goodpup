import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-food-label-calculator',
  metaTitle: 'Dog Food Label Calculator: kcal/kg to Cups and Dry Matter',
  metaDescription:
    'Convert the kcal/kg on a dog food bag into calories per cup and cups a day, and turn the guaranteed analysis into dry matter, carbs and estimated calories.',
  h1: 'Make sense of your',
  h1Accent: 'dog food label',
  intro:
    'Turn the calorie statement into calories per cup and cups a day. Or turn the guaranteed analysis into dry matter numbers you can compare across wet and dry food.',
  micro: 'Modified Atwater calorie estimate · AAFCO dry matter minimums · Cups to the nearest eighth',
  proof: [
    { strong: '2 converters', text: 'calories and dry matter' },
    { strong: 'Wet vs dry', text: 'compared on equal terms' },
    { strong: 'Carbs and calories', text: 'even when the label skips them' },
  ],
  sections: [
    {
      kind: 'prose',
      label: 'The basics',
      heading: 'As fed vs dry matter:',
      headingAccent: 'why labels mislead',
      paragraphs: [
        'The percentages on a dog food label are "as fed". They describe the food straight out of the bag or can, water included. That is fine for one food on its own, but it makes comparisons misleading, because water has no protein, no fat and no calories.',
        'Kibble is about 10% water. Canned food is often 75 to 80% water. So a can that lists 9% protein looks far weaker than a kibble that lists 26%, when the can may actually hold more protein once the water is taken out.',
        'Dry matter basis fixes this. You divide each nutrient by the share of the food that is not water, then multiply by 100. The formula is: nutrient % ÷ (100 − moisture %) × 100. Now every food is compared as if it were bone dry, and the numbers mean the same thing for kibble, cans, fresh and freeze-dried food.',
      ],
    },
    {
      kind: 'table',
      label: 'Worked example',
      heading: 'The same nutrients,',
      headingAccent: 'wet and dry',
      lead: 'A typical kibble and a typical canned food, as the label shows them and on a dry matter basis.',
      columns: ['Nutrient', 'Kibble as fed', 'Kibble dry matter', 'Wet as fed', 'Wet dry matter'],
      rows: [
        ['Moisture', '10%', '0%', '78%', '0%'],
        ['Protein', '26%', '28.9%', '9%', '40.9%'],
        ['Fat', '16%', '17.8%', '6%', '27.3%'],
        ['Fiber', '4%', '4.4%', '1.5%', '6.8%'],
        ['Ash (estimate)', '7%', '7.8%', '2%', '9.1%'],
        ['Carbohydrate (by difference)', '37%', '41.1%', '3.5%', '15.9%'],
        ['Estimated calories', '3,565 kcal/kg', '3,961 kcal/kg', '948 kcal/kg', '4,307 kcal/kg'],
      ],
      note: 'Example values for illustration. The canned food looks lower in protein on the label but is much higher once the water is removed. Calories use the modified Atwater factors: 3.5 kcal per gram of protein and carbohydrate, 8.5 per gram of fat.',
    },
    {
      kind: 'steps',
      label: 'Calories to cups',
      heading: 'How to turn kcal/kg',
      headingAccent: 'into cups a day',
      lead: 'Feeding guides on bags are broad ranges for a whole population of dogs. Working from calories is more precise.',
      steps: [
        {
          title: 'Find the calorie statement',
          body: 'Look near the guaranteed analysis for a line such as "3,650 kcal/kg, 390 kcal/cup". ME stands for metabolizable energy, the calories your dog can actually use.',
        },
        {
          title: 'Get the weight of a cup',
          body: 'If the bag gives kcal per cup, you already have what you need. If not, weigh one level 8 fl oz measuring cup of the kibble on a kitchen scale. Kibble varies a lot in density, so do not guess.',
        },
        {
          title: 'Do the math',
          body: 'Calories per cup = kcal/kg × grams per cup ÷ 1,000. A food with 3,650 kcal/kg and 105 g per cup has about 383 kcal per cup.',
        },
        {
          title: 'Divide your dog\'s daily target',
          body: 'Divide the calories your dog needs by the calories per cup. A dog that needs 950 kcal a day eats about 2½ cups of that food, minus room for treats.',
        },
        {
          title: 'Weigh, then watch',
          body: 'Weigh the daily amount in grams for accuracy, then check your dog\'s weight every two to four weeks and adjust by about 10% if needed.',
        },
      ],
    },
    {
      kind: 'cards',
      label: 'Guaranteed analysis',
      heading: 'What the label tells you',
      headingAccent: 'and what it hides',
      lead: 'The guaranteed analysis is required on US pet food, but it is a set of limits, not a full nutrient breakdown.',
      cards: [
        {
          icon: '📏',
          title: 'Minimums and maximums',
          body: 'Protein and fat are minimums: the food has at least that much. Fiber and moisture are maximums. The real values can be higher or lower, which is why any calculation from them is an estimate.',
        },
        {
          icon: '🍞',
          title: 'Carbohydrates are missing',
          body: 'US labels do not list carbohydrate. You can estimate it by difference: 100 minus protein, fat, fiber, moisture and ash. Nutritionists call this the nitrogen-free extract, or NFE.',
        },
        {
          icon: '🪨',
          title: 'Ash is usually missing too',
          body: 'Ash is the mineral content left after burning a sample. Dry foods are often around 5 to 8% and wet foods around 1 to 3%. The calculator uses 7% and 2% unless you enter a value.',
        },
        {
          icon: '🔥',
          title: 'Calories can be estimated',
          body: 'Pet food uses modified Atwater factors: 3.5 kcal per gram of protein and carbohydrate and 8.5 per gram of fat. They are lower than the 4, 9 and 4 used for people because pet food is assumed to be a little less digestible.',
          tone: 'amber',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Common mistakes',
      heading: 'Label mistakes that',
      headingAccent: 'add pounds',
      items: [
        {
          icon: '🥫',
          title: 'Comparing wet and dry as fed',
          body: 'A can that says 8% fat is not leaner than a kibble that says 15%. Convert both to dry matter first, or compare calories per day instead.',
        },
        {
          icon: '🥄',
          title: 'Feeding by the scoop',
          body: 'Free scoops and coffee mugs are rarely a true 8 oz cup. A heaped scoop can hold 20 to 30% more than a level cup. A kitchen scale removes the guesswork.',
        },
        {
          icon: '🔄',
          title: 'Switching foods without recalculating',
          body: 'Moving from a 3,400 kcal/kg food to a 4,200 kcal/kg food means about 24% more calories in the same cup. Recalculate every time you change food.',
        },
        {
          icon: '🦴',
          title: 'Forgetting the treats',
          body: 'Treats, chews and table scraps all come out of the same calorie budget. Keep them to about 10% of the day and feed a little less of the main food.',
        },
        {
          icon: '📄',
          title: 'Skipping the adequacy statement',
          body: 'A line such as "formulated to meet the nutritional levels established by the AAFCO Dog Food Nutrient Profiles for all life stages" tells you whether the food is complete. Toppers and treats often are not.',
        },
      ],
    },
  ],
  faq: [
    {
      question: 'How do I convert kcal/kg to calories per cup?',
      answer:
        'Multiply the kcal/kg by the weight of one cup in grams, then divide by 1,000. For example, a food with 3,650 kcal/kg and 105 g per cup has about 383 kcal per cup. If the bag already lists kcal per cup, use that number directly.',
    },
    {
      question: 'What does dry matter basis mean in dog food?',
      answer:
        'It is the nutrient content with all the water removed. Divide the as-fed percentage by (100 minus the moisture percentage) and multiply by 100. A kibble with 26% protein and 10% moisture has 28.9% protein on a dry matter basis.',
    },
    {
      question: 'How do I compare wet and dry dog food?',
      answer:
        'Convert both to dry matter basis, then compare. Wet food is often 75 to 80% water, so its label numbers look low. A can with 9% protein and 78% moisture has about 41% protein on a dry matter basis, well above a typical kibble.',
    },
    {
      question: 'How do I work out the carbohydrates in dog food?',
      answer:
        'Subtract protein, fat, fiber, moisture and ash from 100. What is left is the carbohydrate, also called nitrogen-free extract. If ash is not listed, use about 7% for dry food and 2% for wet food. Convert the result to dry matter to compare foods.',
    },
    {
      question: 'How many calories are in a cup of dog food?',
      answer:
        'Most dry dog foods have somewhere around 300 to 500 kcal per cup, and the difference between brands is large. Weight-control foods sit at the low end and performance foods at the high end. Always check the calorie statement on your own bag rather than relying on an average.',
    },
    {
      question: 'Why is the calorie estimate different from my bag?',
      answer:
        'The guaranteed analysis gives minimums and maximums, not exact amounts, and the modified Atwater factors assume average digestibility. Highly digestible foods often have more usable calories than the estimate. If the bag has a calorie statement, use it.',
    },
  ],
  schemaDescription:
    'Free dog food label calculator that converts kcal/kg into calories per cup or can and cups per day, and converts the guaranteed analysis into dry matter percentages, carbohydrates and estimated calories using modified Atwater factors.',
}
