import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-weight-loss-calculator',
  metaTitle: 'Dog Weight Loss Calculator: Daily Calories and a Safe Plan',
  metaDescription:
    'Get a safe daily calorie target for an overweight dog, cups of food, a treat allowance and a week-by-week plan with check-in dates down to the goal weight.',
  h1: 'Your dog\'s weight loss plan,',
  h1Accent: 'week by week',
  intro:
    'Enter your dog\'s weight and goal. You will get a daily calorie target, a treat allowance, a realistic timeline and dated check-ins to keep you on track.',
  micro: 'Uses the RER formula vets start from · Safe pace of 1–2% a week · Check-in table with dates',
  wide: true,
  proof: [
    { strong: '1–2% a week', text: 'the safe pace vets aim for' },
    { strong: '10% treat rule', text: 'built into the calorie target' },
    { strong: 'Check-ins every 2 weeks', text: 'with dates and target weights' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'How the plan works',
      heading: 'Four steps from',
      headingAccent: 'heavy to healthy',
      lead: 'This is the same logic most vets use to start a weight-loss plan. Knowing how it works makes it easier to adjust along the way.',
      steps: [
        {
          title: 'Set the goal weight',
          body: 'The best goal comes from your vet or from your dog\'s weight as a lean young adult. If you have neither, the calculator estimates it from the body condition score: each point above 5 on the 9-point scale is roughly 10% extra weight.',
        },
        {
          title: 'Feed for the goal, not the current weight',
          body: 'Calories are based on the resting energy requirement at the goal weight: 70 × (goal weight in kg) raised to the power 0.75. Feeding that amount creates a gentle daily gap that your dog fills from its fat stores.',
        },
        {
          title: 'Keep room for treats',
          body: 'Treats are part of the total, not extra. The plan sets aside 10% of the day\'s calories for them and gives the other 90% to meals, so training and rewards can carry on.',
        },
        {
          title: 'Lose 1 to 2% a week',
          body: 'The timeline assumes 1.5% of body weight a week, the middle of the safe range. Each week\'s loss is a share of that week\'s weight, so the pounds come off a little more slowly toward the end. That is normal.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Quick reference',
      heading: 'Daily calories for weight loss',
      headingAccent: 'by goal weight',
      lead: 'Find your dog\'s goal weight to see the usual starting calorie target. Compare it with what a typical neutered adult at that weight eats to see the size of the cut.',
      columns: ['Goal weight', 'Weight-loss calories', 'Of which treats', 'Typical maintenance'],
      rows: [
        ['10 lb (4.5 kg)', '220 kcal', '22 kcal', '350 kcal'],
        ['20 lb (9.1 kg)', '365 kcal', '37 kcal', '585 kcal'],
        ['30 lb (13.6 kg)', '495 kcal', '50 kcal', '795 kcal'],
        ['40 lb (18.1 kg)', '615 kcal', '62 kcal', '985 kcal'],
        ['50 lb (22.7 kg)', '725 kcal', '73 kcal', '1,165 kcal'],
        ['60 lb (27.2 kg)', '835 kcal', '84 kcal', '1,335 kcal'],
        ['70 lb (31.8 kg)', '935 kcal', '94 kcal', '1,500 kcal'],
        ['80 lb (36.3 kg)', '1,035 kcal', '104 kcal', '1,655 kcal'],
        ['100 lb (45.4 kg)', '1,225 kcal', '123 kcal', '1,960 kcal'],
      ],
      note: 'Weight-loss calories = 1.0 × resting energy at the goal weight. Typical maintenance = 1.6 × resting energy, the usual figure for a neutered adult. Every dog is different, so treat these as starting points and adjust after each weigh-in.',
    },
    {
      kind: 'cards',
      label: 'Plateaus',
      heading: 'When the scale',
      headingAccent: 'stops moving',
      lead: 'Almost every diet stalls at some point. Work through these in order before you change anything else.',
      cards: [
        {
          icon: '🔍',
          title: '1. Recount the extras',
          body: 'After 2 to 3 weeks with no loss, write down everything your dog eats for a week: treats, chews, scraps, the cat\'s food, the kids\' crusts. Hidden extras are the most common reason a diet stalls.',
        },
        {
          icon: '✂️',
          title: '2. Cut 10%',
          body: 'If the count is honest and the weight is still flat, lower the daily calories by 10%. Give it another 2 to 3 weeks before judging the result.',
          tone: 'amber',
        },
        {
          icon: '⚖️',
          title: '3. Check the scale',
          body: 'Home scales can be off by a pound or more. Weigh at the vet clinic, or weigh yourself with and without your dog on the same scale each time.',
        },
        {
          icon: '🩺',
          title: '4. Ask your vet',
          body: 'Vets sometimes go down to 0.8 × resting energy, but not lower without supervision. A stall can also point to an underactive thyroid or a medicine that affects appetite.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Habits that help',
      heading: 'Small changes that make',
      headingAccent: 'the diet stick',
      lead: 'Calories decide whether your dog loses weight. Habits decide whether you can keep it up for months.',
      items: [
        { icon: '🥄', title: 'Measure every meal', body: 'Use a real measuring cup, or better, weigh the food on a kitchen scale. A loosely heaped scoop can hold far more than a level cup.' },
        { icon: '🥕', title: 'Swap the treats', body: 'Baby carrots, green beans, cucumber slices and blueberries are crunchy and low in calories. Break biscuits into small pieces: dogs care about how often, not how big.' },
        { icon: '🧩', title: 'Slow the eating down', body: 'Puzzle feeders, snuffle mats and scatter feeding stretch a meal from one minute to several, which helps a hungry dog feel it has eaten.' },
        { icon: '👨‍👩‍👧', title: 'Get everyone on board', body: 'One person who slips the dog toast can undo the whole plan. Keep the day\'s treats in one jar so everyone shares the same allowance.' },
        { icon: '🚶', title: 'Add movement slowly', body: 'Add five to ten minutes to a daily walk and build up. Swimming and sniff walks are kind to heavy joints. Food still matters more than exercise.' },
      ],
    },
    {
      kind: 'prose',
      label: 'Slow and steady',
      heading: 'Why faster',
      headingAccent: 'is not better',
      paragraphs: [
        'Cutting food hard can make the scale drop quickly, but much of the early loss is water and muscle. A dog that loses muscle burns fewer calories, gets hungrier and tends to put the weight back on as soon as portions go up again.',
        'A pace of 1 to 2% of body weight a week protects muscle and keeps hunger manageable. For a 70 lb dog that is about 0.7 to 1.4 lb a week, which can feel slow. Over three months that adds up to roughly 8 to 16 lb, often enough to see a difference in how your dog moves.',
        'Feeding far less of the usual food is another trap. Regular adult food is balanced for a full portion, so a deep cut can leave your dog short of protein, vitamins and minerals. If the plan needs a big reduction, ask your vet about a weight-loss diet built to be fed in smaller amounts.',
      ],
      bullets: [
        'Not sure your dog is overweight? The Body Condition Score Checker tells you in two minutes.',
        'Once your dog reaches the goal, use the Dog Food Calculator to find a maintenance amount.',
        'The Treat Calculator shows how many of your dog\'s favorite treats fit in the allowance.',
      ],
    },
  ],
  faq: [
    {
      question: 'How many calories should my dog eat to lose weight?',
      answer:
        'A common starting point is the resting energy requirement at the goal weight: 70 × (goal weight in kg) to the power 0.75. For a dog with a 60 lb goal, that is about 835 kcal a day, treats included. Your vet may lower it to 0.8 times that figure if weight loss stalls, but should supervise anything lower.',
    },
    {
      question: 'How fast should a dog lose weight?',
      answer:
        'Aim for 1 to 2% of body weight a week. For a 50 lb dog that is half a pound to a pound a week. Faster loss usually means muscle is being lost along with fat, and the weight comes back more easily.',
    },
    {
      question: 'How long will it take my dog to lose weight?',
      answer:
        'It depends on how much there is to lose. At 1.5% a week, losing 10% of body weight takes about 7 weeks and losing 20% takes about 15 weeks. Most plans take two to six months.',
    },
    {
      question: 'Can I just feed my dog less of its normal food?',
      answer:
        'For a small cut, yes. If the plan means feeding much less than the bag suggests for your dog\'s weight, your dog could miss out on protein, vitamins and minerals. In that case ask your vet about a food made for weight loss, which packs the nutrients into fewer calories.',
    },
    {
      question: 'My dog acts hungry all the time on a diet. What can I do?',
      answer:
        'Split the day\'s food into three or four small meals, use a puzzle feeder, and add a handful of green beans or other plain low-calorie vegetables. Many dogs beg for attention as much as food, so a short play or training session can work as well as a snack.',
    },
    {
      question: 'When should my dog lose weight under a vet\'s care?',
      answer:
        'If your dog needs to lose more than 20% of its body weight, scores 8 or 9 on the body condition scale, has a health condition, or is a puppy, pregnant or nursing. Your vet can rule out thyroid problems, check the joints and adjust the plan at regular weigh-ins.',
    },
  ],
  schemaDescription:
    'Free dog weight loss calculator that sets a daily calorie target from the goal weight, a treat allowance and a two-weekly check-in plan at a safe pace of 1 to 2% a week.',
}
