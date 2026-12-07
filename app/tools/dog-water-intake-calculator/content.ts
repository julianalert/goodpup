import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-water-intake-calculator',
  metaTitle: 'Dog Water Intake Calculator: How Much Should a Dog Drink?',
  metaDescription:
    'See how much water your dog should drink a day in cups, fl oz and ml, adjusted for activity, weather, life stage and diet, and when thirst means a vet visit.',
  h1: 'How much water should',
  h1Accent: 'my dog drink a day?',
  intro:
    'Enter your dog\'s weight and a few details about its day. You will see the daily amount in cups, fluid ounces and milliliters, and the point where thirst becomes a worry.',
  micro: 'Based on 40–60 ml per kg a day · Adjusts for activity, heat and diet · Flags excessive thirst',
  proof: [
    { strong: '40–60 ml per kg', text: 'the normal daily range' },
    { strong: '4 adjustments', text: 'activity, weather, life stage and diet' },
    { strong: '100 ml/kg line', text: 'where thirst needs a vet' },
  ],
  sections: [
    {
      kind: 'prose',
      label: 'The numbers',
      heading: 'Where the daily amount',
      headingAccent: 'comes from',
      paragraphs: [
        'A healthy adult dog needs roughly 50 ml of water per kilogram of body weight each day, with a normal range of 40 to 60 ml/kg. In US units, that is about 0.6 to 0.9 fluid ounces per pound. The popular "one ounce per pound" rule is a slightly generous version of the same idea.',
        'That total covers all the water your dog takes in, not just what it drinks. Dry kibble is only about 10% water, so a kibble-fed dog gets nearly everything from the bowl. Wet, fresh and raw foods are mostly water, so dogs eating them can drink half as much and still be well hydrated.',
        'From that baseline, the calculator adjusts for how active your dog is, how warm it is and its life stage. These adjustments are estimates. Your dog will not drink the same amount every day, and that is normal.',
      ],
      bullets: [
        'Activity: up to about 40% more for hard-working or very active dogs.',
        'Weather: up to about 35% more on hot or humid days.',
        'Puppies: about 10% more per pound than adults.',
        'Nursing mothers: two to three times as much, rising as the litter grows.',
      ],
    },
    {
      kind: 'table',
      label: 'Quick reference',
      heading: 'Daily water by',
      headingAccent: 'dog weight',
      lead: 'Typical daily water for a healthy adult on dry food in cool weather, and the amount that counts as excessive thirst.',
      columns: ['Dog weight', 'Normal day (cups)', 'Normal day (fl oz)', 'Too much if over'],
      rows: [
        ['5 lb (2.3 kg)', 'About ½ cup', '3–5 fl oz', '1 cup (8 fl oz)'],
        ['10 lb (4.5 kg)', '¾–1¼ cups', '6–9 fl oz', '2 cups (15 fl oz)'],
        ['20 lb (9.1 kg)', '1½–2¼ cups', '12–18 fl oz', '3¾ cups (31 fl oz)'],
        ['30 lb (13.6 kg)', '2¼–3½ cups', '18–28 fl oz', '5¾ cups (46 fl oz)'],
        ['40 lb (18.1 kg)', '3–4½ cups', '25–37 fl oz', '7¾ cups (61 fl oz)'],
        ['50 lb (22.7 kg)', '3¾–5¾ cups', '31–46 fl oz', '9½ cups (77 fl oz)'],
        ['60 lb (27.2 kg)', '4½–7 cups', '37–55 fl oz', '11½ cups (92 fl oz)'],
        ['80 lb (36.3 kg)', '6¼–9¼ cups', '49–74 fl oz', '15¼ cups (123 fl oz)'],
        ['100 lb (45.4 kg)', '7¾–11½ cups', '61–92 fl oz', '19¼ cups (153 fl oz)'],
      ],
      note: 'Normal range: 40 to 60 ml per kg a day. Too much: over 100 ml per kg a day, about 1.5 fl oz per pound. 1 US cup = 8 fl oz = about 237 ml.',
    },
    {
      kind: 'cards',
      label: 'What changes thirst',
      heading: 'Why your dog drinks more',
      headingAccent: 'on some days',
      lead: 'Most changes in thirst have an everyday explanation. These are the common ones, and the point where it stops being everyday.',
      cards: [
        { icon: '🏃', title: 'Exercise', body: 'Dogs cool down by panting, which loses water with every breath. A long run or a day of fetch can easily add a third to what your dog drinks.' },
        { icon: '☀️', title: 'Heat and humidity', body: 'Warm days mean more panting and more drinking. Humid heat is harder on dogs than dry heat because panting cools them less.' },
        { icon: '🥣', title: 'Food and salt', body: 'Switching from wet to dry food raises how much your dog drinks from the bowl. Salty treats, jerky and table scraps do the same.' },
        { icon: '🍼', title: 'Puppies and mothers', body: 'Puppies are small and lose water fast. Nursing mothers turn a lot of water into milk and need it within easy reach all day.' },
        { icon: '🩺', title: 'Thirst that keeps rising', body: 'Drinking more week after week, with no change in weather or routine, can be an early sign of kidney disease, diabetes or Cushing\'s disease. It is worth a vet visit.', tone: 'amber' },
        { icon: '🚨', title: 'Sudden heavy thirst in an unspayed female', body: 'Heavy drinking with tiredness or vaginal discharge a few weeks after a heat can mean a womb infection called pyometra. That needs a vet the same day.', tone: 'red' },
      ],
    },
    {
      kind: 'steps',
      label: 'Measuring at home',
      heading: 'How to measure what',
      headingAccent: 'your dog drinks',
      lead: 'Guessing from the bowl is unreliable. Measuring for a day or two gives your vet a real number to work with.',
      steps: [
        { title: 'Start with a measured bowl', body: 'In the morning, pour a set amount into the bowl with a measuring cup or a marked jug. Write it down.' },
        { title: 'Top up with measured amounts', body: 'If the bowl gets low, add more in measured amounts and note each one. Keep other water sources such as toilets, ponds and the cat\'s bowl out of reach.' },
        { title: 'Measure what is left', body: 'Exactly 24 hours later, pour what remains back into the measuring cup. Everything you added minus what is left is what your dog drank, give or take some splashing.' },
        { title: 'Repeat on ordinary days', body: 'Measure on two or three normal days, not after a hot hike. Enter the average in the calculator above to compare it with the 100 ml/kg line.' },
      ],
    },
    {
      kind: 'list',
      label: 'Dehydration',
      heading: 'Signs your dog is',
      headingAccent: 'not drinking enough',
      lead: 'Dogs that are unwell, vomiting, have diarrhea or have been out in the heat can dehydrate quickly. Check for these.',
      items: [
        { icon: '👄', title: 'Dry or tacky gums', body: 'Healthy gums are wet and slippery. Press one with a finger: the pink should return within about 2 seconds. Slow return or sticky gums are a warning sign.' },
        { icon: '🤏', title: 'Skin that stays up', body: 'Gently lift the loose skin between the shoulder blades and let go. It should spring back at once. Skin that sinks back slowly or stays tented suggests dehydration.' },
        { icon: '👀', title: 'Sunken or dull eyes', body: 'Eyes that look sunken or dry, along with a tired, flat mood, point to moderate dehydration.' },
        { icon: '🚽', title: 'Less or darker urine', body: 'Fewer pees and dark yellow urine mean the body is saving water.' },
        { icon: '📞', title: 'When to call the vet', body: 'If your dog shows these signs and cannot keep water down, or is a puppy, a senior or has a health condition, call your vet today. Do not force water into a dog that is vomiting.' },
      ],
    },
  ],
  faq: [
    {
      question: 'How much water should a dog drink a day?',
      answer:
        'Most healthy adult dogs drink 40 to 60 ml per kg of body weight a day, or roughly 0.6 to 0.9 fl oz per pound. For a 40 lb dog on dry food that is about 3 to 4½ cups. Active dogs, hot weather, puppies and nursing mothers all push it higher, and dogs on wet food drink less.',
    },
    {
      question: 'How much water is too much for a dog?',
      answer:
        'Vets consider more than 100 ml per kg a day, about 1.5 fl oz per pound, to be excessive thirst. For a 40 lb dog that is anything over about 7¾ cups. Measure for a day or two on ordinary days before you worry, since heat and exercise can push a healthy dog higher.',
    },
    {
      question: 'Why is my dog suddenly drinking so much water?',
      answer:
        'Hot weather, exercise, salty food and a switch to dry food are the everyday reasons. If none of these apply, increased thirst can be a sign of kidney disease, diabetes, Cushing\'s disease, a liver problem or a side effect of medicine such as steroids. In unspayed females it can signal pyometra, which is an emergency.',
    },
    {
      question: 'Does wet food count toward my dog\'s water intake?',
      answer:
        'Yes. Wet and fresh foods are about 75 to 80% water, so a dog eating them gets a large share of its water from meals and may drink only about half as much from the bowl. That is normal and does not mean your dog is dehydrated.',
    },
    {
      question: 'Should I leave water out for my dog all day?',
      answer:
        'Yes, for almost every dog. Fresh water should always be available, and most dogs are good at drinking what they need when they can reach it. Only limit water if your vet tells you to, and never for a nursing mother.',
    },
    {
      question: 'How can I get my dog to drink more water?',
      answer:
        'Wash the bowl daily and refill it with fresh, cool water. Some dogs prefer a water fountain, a wider bowl or a second bowl in another room. You can also add warm water to kibble, offer ice cubes as a treat, or mix in some wet food. If your dog still drinks very little, ask your vet.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates how much water a dog needs a day in cups, fluid ounces and milliliters, adjusted for activity, weather, life stage and diet, and flags excessive thirst.',
}
