import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-omega-3-calculator',
  metaTitle: 'Fish Oil Dosage for Dogs Calculator: EPA + DHA by Weight',
  metaDescription:
    'Find the right EPA and DHA dose of fish oil for your dog\'s weight and health goal, and how many capsules, pumps or teaspoons of your product that works out to.',
  h1: 'How much fish oil',
  h1Accent: 'should my dog get?',
  intro:
    'Enter your dog\'s weight and the reason for omega-3. Add the EPA and DHA from your product label to see how many capsules, pumps or teaspoons to give.',
  micro: 'Typical veterinary EPA + DHA doses · NRC 2006 safe upper limit · Not a substitute for your vet',
  proof: [
    { strong: '5 health goals', text: 'from wellness to heart disease' },
    { strong: 'NRC upper limit', text: 'checked for every dose' },
    { strong: 'Capsules to teaspoons', text: 'rounded to real amounts' },
  ],
  sections: [
    {
      kind: 'table',
      label: 'Dose chart',
      heading: 'Omega-3 dose for dogs',
      headingAccent: 'by weight',
      lead: 'Milligrams of EPA and DHA combined per day for common goals, next to the NRC safe upper limit.',
      columns: ['Dog weight', 'Wellness', 'Kidney', 'Heart', 'Skin and coat', 'Joints', 'NRC upper limit'],
      rows: [
        ['10 lb (4.5 kg)', '230 mg', '270 mg', '290 mg', '340 mg', '450 mg', '1,150 mg'],
        ['20 lb (9.1 kg)', '450 mg', '540 mg', '590 mg', '680 mg', '910 mg', '1,930 mg'],
        ['30 lb (13.6 kg)', '680 mg', '820 mg', '880 mg', '1,020 mg', '1,360 mg', '2,620 mg'],
        ['50 lb (22.7 kg)', '1,130 mg', '1,360 mg', '1,470 mg', '1,700 mg', '2,270 mg', '3,850 mg'],
        ['70 lb (31.8 kg)', '1,590 mg', '1,910 mg', '2,060 mg', '2,380 mg', '3,180 mg', '4,950 mg'],
        ['90 lb (40.8 kg)', '2,040 mg', '2,450 mg', '2,650 mg', '3,060 mg', '4,080 mg', '5,980 mg'],
        ['120 lb (54.4 kg)', '2,720 mg', '3,270 mg', '3,540 mg', '4,080 mg', '5,440 mg', '7,410 mg'],
      ],
      note: 'Doses per kg: wellness 50 mg, kidney 60 mg, heart 65 mg (about 40 EPA + 25 DHA), skin and coat 75 mg, joints 100 mg. Rounded to the nearest 10 mg. The NRC 2006 safe upper limit is 370 mg × body weight in kg to the power 0.75.',
    },
    {
      kind: 'steps',
      label: 'Reading the label',
      heading: 'Find the real dose',
      headingAccent: 'on any fish oil',
      lead: 'The big number on the front of the bottle is almost never the number that matters. Here is how to find the one that does.',
      steps: [
        {
          title: 'Turn to the facts panel',
          body: 'Skip the front label. Look for the Supplement Facts or guaranteed analysis panel, where EPA and DHA are listed on their own lines in milligrams.',
        },
        {
          title: 'Check the serving size',
          body: 'A serving may be two capsules, one pump or one teaspoon. If the serving is two capsules, halve the EPA and DHA to get the amount in one.',
        },
        {
          title: 'Add EPA and DHA together',
          body: 'Ignore "total fish oil" and "total omega-3", which can include other fats. EPA plus DHA for one capsule, pump or teaspoon is the number to enter in the calculator.',
        },
        {
          title: 'Divide your dog\'s target',
          body: 'Divide the daily EPA + DHA target by that number. The calculator rounds to amounts you can actually give: whole capsules, half pumps and quarter teaspoons.',
        },
        {
          title: 'Check for extras',
          body: 'Avoid flavored human gummies, which can contain xylitol. Cod liver oil also carries vitamins A and D, which build up at high doses, so it is a poor choice for large omega-3 doses.',
        },
      ],
    },
    {
      kind: 'cards',
      label: 'Why dogs take it',
      heading: 'What omega-3s are',
      headingAccent: 'used for in dogs',
      lead: 'EPA and DHA are long-chain omega-3 fats that help control inflammation. Vets use different doses for different jobs.',
      cards: [
        {
          icon: '🐾',
          title: 'Skin and coat',
          body: 'Often used for itchy, allergic skin and dry, dull coats, usually alongside other treatment. It takes several weeks for changes to show.',
        },
        {
          icon: '🦴',
          title: 'Joints and arthritis',
          body: 'One of the better-supported supplements for dogs with osteoarthritis, and some prescription joint diets are enriched with it. It works alongside pain relief from your vet, not instead of it.',
        },
        {
          icon: '❤️',
          title: 'Heart disease',
          body: 'Veterinary cardiologists often add fish oil for dogs with heart disease, especially when appetite or muscle mass starts to drop. Your cardiologist may set a specific dose.',
          tone: 'amber',
        },
        {
          icon: '🫘',
          title: 'Kidney disease',
          body: 'Omega-3s are part of most kidney diets for dogs. If your dog already eats a prescription kidney diet, ask before adding more, because the food may already supply plenty.',
          tone: 'amber',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Safety',
      heading: 'Side effects and',
      headingAccent: 'when to ask first',
      items: [
        {
          icon: '🐟',
          title: 'Fishy breath and burps',
          body: 'The most common complaint. Giving the oil with a meal, splitting it over two meals or freezing capsules before giving them usually helps.',
        },
        {
          icon: '💩',
          title: 'Loose stools',
          body: 'Fish oil is fat, and a sudden large dose can upset the gut. Start with about half the dose for a week, then build up to the full amount.',
        },
        {
          icon: '🩸',
          title: 'Slower blood clotting',
          body: 'At high doses, omega-3s can slow clotting. Tell your vet your dog takes fish oil before any surgery or dental work, and ask before combining it with blood thinners.',
        },
        {
          icon: '🔥',
          title: 'A history of pancreatitis',
          body: 'Extra fat can be a trigger for dogs prone to pancreatitis. Ask your vet before starting fish oil if your dog has had it.',
        },
        {
          icon: '⚖️',
          title: 'Hidden calories',
          body: 'A teaspoon of fish oil is about 40 kcal, close to a small dog\'s whole treat budget. Trim a little food or treats to make room for it.',
        },
        {
          icon: '👃',
          title: 'Rancid oil',
          body: 'Oxidized oil smells strongly fishy or like paint and can do more harm than good. Store it cool and dark, close the cap, and buy a bottle you will finish in a couple of months.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'Sources',
      heading: 'Fish, krill, algae',
      headingAccent: 'or flax?',
      paragraphs: [
        'Fish oil is the most studied source of EPA and DHA for dogs and usually the cheapest per milligram. Standard fish oil holds about 30% EPA + DHA, so a 1,000 mg capsule gives about 300 mg. Concentrated products can hold twice that or more, which means fewer capsules.',
        'Krill oil carries its omega-3s in a different form, but most krill capsules hold far less EPA and DHA than fish oil, so you may need many of them to reach a therapeutic dose. Algae oil is a fish-free option that is mostly DHA with little EPA.',
        'Plant oils such as flaxseed, chia and hemp contain ALA, a shorter omega-3. Dogs turn only a small fraction of ALA into EPA and DHA, so plant oils do not count toward the doses in this calculator. They can still add healthy fat, but not the anti-inflammatory effect vets are after.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much fish oil should I give my dog?',
      answer:
        'Dose fish oil by EPA + DHA, not by the total oil. For general wellness, a common target is about 50 mg of EPA + DHA per kg of body weight a day. A 50 lb (22.7 kg) dog needs about 1,130 mg, which is roughly four standard 1,000 mg capsules that each hold 300 mg of EPA + DHA.',
    },
    {
      question: 'Can I give my dog human fish oil capsules?',
      answer:
        'Usually yes, if it is plain fish oil. Check the EPA and DHA per capsule, avoid flavored gummies that can contain xylitol, and avoid cod liver oil for large doses because of its vitamin A and D. Pet products in pumps are easier to dose for small dogs.',
    },
    {
      question: 'What is the maximum amount of omega-3 for a dog?',
      answer:
        'The NRC (2006) set a safe upper limit of 370 mg of EPA + DHA × body weight in kg to the power 0.75 per day for adult dogs. That is about 3,850 mg for a 50 lb dog. Vets sometimes go higher for specific conditions, but only under supervision.',
    },
    {
      question: 'How long does fish oil take to work in dogs?',
      answer:
        'Omega-3s build up in the body slowly. Many owners notice changes in skin and coat after about a month. For joints, give it at least two to three months at a steady dose before you judge whether it helps, and ask your vet before stopping other treatment.',
    },
    {
      question: 'Is flaxseed oil as good as fish oil for dogs?',
      answer:
        'No. Flaxseed oil contains ALA, which dogs convert to EPA and DHA very poorly. To reach the doses vets use for skin, joints, heart or kidneys, you need a direct source of EPA and DHA such as fish, krill or algae oil.',
    },
    {
      question: 'Can fish oil be bad for dogs?',
      answer:
        'At normal doses it is generally well tolerated. The usual side effects are fishy breath, loose stools and an upset stomach. High doses can slow blood clotting, add a lot of calories and upset dogs prone to pancreatitis. Start at half the dose and talk to your vet if your dog takes other medicines.',
    },
  ],
  schemaDescription:
    'Free omega-3 calculator that works out a dog\'s daily EPA + DHA dose from body weight and health goal, checks it against the NRC 2006 safe upper limit, and converts it into capsules, pumps, milliliters or teaspoons of a specific fish oil product.',
}
