import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/peanut-butter-safety-checker',
  metaTitle: 'Is Peanut Butter Safe for Dogs? Free Xylitol Label Checker',
  metaDescription:
    'Paste the ingredient list from any jar to check if the peanut butter is safe for your dog. Spots xylitol under all its names, plus chocolate, raisins and more.',
  eyebrow: '🥜 Free safety checker',
  h1: 'Is this peanut butter',
  h1Accent: 'safe for my dog?',
  intro:
    'Most plain peanut butter is fine for dogs, but some jars contain xylitol, which is poisonous to them. Paste the ingredient list from the label and get a clear answer in seconds.',
  micro: 'Finds xylitol under 5 names · Also flags chocolate, raisins, onion, garlic and more · No brand lists, just the label in your hand',
  emergency: true,
  proof: [
    { strong: 'Xylitol by 5 names', text: 'including birch sugar and E967' },
    { strong: '3 clear verdicts', text: 'safe, check, or do not give' },
    { strong: 'Daily allowance', text: 'from your dog\'s weight' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Checking a jar',
      heading: 'Four steps to',
      headingAccent: 'a safe spoonful',
      lead: 'It takes less than a minute, and it is worth doing every time you buy a new jar.',
      steps: [
        {
          title: 'Find the ingredient list',
          body: 'It is usually on the back or side of the jar, under the nutrition panel. Ignore the front: words like "natural" or "no sugar added" tell you nothing about xylitol.',
        },
        {
          title: 'Paste or type it in',
          body: 'Copy it from the store\'s website or type it from the label. Commas, brackets and capital letters do not matter. You can also try one of the examples to see how the checker works.',
        },
        {
          title: 'Read the verdict',
          body: 'Each ingredient that matters gets a short note. If the result says to check with the maker, call or email the company and ask whether the product contains xylitol.',
        },
        {
          title: 'Check again when the label changes',
          body: 'Recipes change. A jar you have bought for years can switch sweeteners, so look at the list again whenever the packaging looks different.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'What we look for',
      heading: 'Ingredients that make',
      headingAccent: 'peanut butter unsafe',
      lead: 'These are the ingredients the checker flags, from the most serious down.',
      columns: ['On the label', 'Why it matters', 'Verdict'],
      rows: [
        ['Xylitol, birch sugar, birch bark sugar, wood sugar, E967', 'A sweetener that crashes a dog\'s blood sugar and can damage the liver', 'Do not give'],
        ['Chocolate, cocoa, cacao', 'Theobromine, which dogs clear very slowly', 'Do not give'],
        ['Raisins, grapes, currants', 'Linked to sudden kidney failure in dogs', 'Do not give'],
        ['Macadamia nuts', 'Cause weakness, tremors and fever', 'Do not give'],
        ['Onion, garlic, chives', 'Damage red blood cells (found in savory spreads)', 'Do not give'],
        ['Coffee, espresso, caffeine', 'Overstimulate the heart and nervous system', 'Do not give'],
        ['Nutmeg', 'Contains myristicin, which affects the nervous system', 'Do not give'],
        ['"Sweetener", "natural sweetener", "sugar alcohol"', 'Could be xylitol; the label does not say', 'Check with the maker'],
        ['Erythritol, stevia, monk fruit, sucralose, allulose', 'Not known to poison dogs, but sometimes blended with xylitol', 'Check with the maker'],
        ['Salt, sugar, honey, palm oil, hydrogenated oil', 'Not toxic; they add calories or sodium', 'Fine in small amounts'],
      ],
      note: 'The checker reads words, not amounts. A very long or unusual list can include something we do not look for, so ask your vet if anything is unclear.',
    },
    {
      kind: 'cards',
      label: 'Reading the verdict',
      heading: 'What each verdict',
      headingAccent: 'means',
      lead: 'The checker gives one of three answers, based on the most serious ingredient it finds.',
      cards: [
        {
          icon: '✅',
          title: 'Looks safe',
          body: 'None of the problem ingredients are listed. Plain peanuts with a little salt, sugar or oil are fine in treat-sized amounts.',
        },
        {
          icon: '🟠',
          title: 'Check with the maker',
          body: 'The list includes an unnamed sweetener or a sugar substitute that is sometimes blended with xylitol. Ask the company before you share it.',
          tone: 'amber',
        },
        {
          icon: '🔴',
          title: 'Do not give',
          body: 'The jar contains xylitol, chocolate, raisins, macadamias, onion, garlic or another ingredient that can harm dogs. Pick a plainer spread.',
          tone: 'red',
        },
        {
          icon: '🥄',
          title: 'How much is sensible',
          body: 'Even a safe jar is rich, at about 95 calories per tablespoon. Add your dog\'s weight to see a sensible daily maximum.',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Using it well',
      heading: 'Smart ways to use',
      headingAccent: 'peanut butter',
      lead: 'Peanut butter is one of the most useful training and care tools you have. A little goes a long way.',
      items: [
        {
          icon: '🧊',
          title: 'Freeze it in a toy',
          body: 'A thin smear inside a rubber toy, frozen overnight, keeps a dog busy far longer than a spoonful from your hand.',
        },
        {
          icon: '🛁',
          title: 'Make grooming easier',
          body: 'A lick mat with a little peanut butter helps many dogs stay calm for nail trims, baths and ear cleaning.',
        },
        {
          icon: '💊',
          title: 'Hide a pill',
          body: 'A small dab hides most tablets. Ask your vet first about medicines that must be given on an empty stomach.',
        },
        {
          icon: '⚖️',
          title: 'Count it as a treat',
          body: 'Treats should stay under 10% of daily calories. For a 20 lb dog that gets no other treats, that is about two teaspoons of peanut butter a day.',
        },
        {
          icon: '🩺',
          title: 'Know when to skip it',
          body: 'Dogs with pancreatitis, a sensitive stomach or a weight-loss goal may need to skip it. Ask your vet if you are unsure.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why xylitol is',
      headingAccent: 'so dangerous for dogs',
      paragraphs: [
        'Xylitol is a sugar alcohol used to sweeten sugar-free and "keto" foods. In people it barely touches blood sugar. In dogs it triggers a large release of insulin, and blood sugar can crash within 10 to 60 minutes. Weakness, wobbliness, collapse and seizures can follow.',
        'Larger doses can also damage the liver over the next one to three days. Doses from about 0.1 g per kilo can cause low blood sugar, and around 0.5 g per kilo has been linked to liver failure. Makers do not list how much xylitol is in a jar, so there is no safe amount to share.',
        'Xylitol is also sold as birch sugar or wood sugar, and in Europe it carries the code E967. Some labels use only these names, which is why the checker looks for all of them.',
      ],
      bullets: [
        'Sugar-free gum, mints, protein bars, baked goods and some medicines can also contain xylitol.',
        'Erythritol, stevia and monk fruit are not known to poison dogs, but they are sometimes blended with xylitol.',
        'Chocolate, raisins and macadamia nuts turn up in flavored spreads and are dangerous in their own right.',
        'If your dog ate a xylitol product, treat it as an emergency even if your dog seems fine.',
      ],
    },
  ],
  faq: [
    {
      question: 'Can dogs eat peanut butter?',
      answer:
        'Yes, most dogs can have plain peanut butter in small amounts. Choose a jar with peanuts and perhaps salt, with no xylitol or other sweeteners. Because it is high in fat and calories, keep it as an occasional treat.',
    },
    {
      question: 'Which peanut butter brands contain xylitol?',
      answer:
        'Only a few products do, and recipes change, so we do not keep a brand list. The label is the only reliable check. Paste the ingredient list into the checker each time you buy a new jar or the packaging changes.',
    },
    {
      question: 'What is birch sugar?',
      answer:
        'Birch sugar is another name for xylitol. It was first made from birch trees and is now often made from corn cobs or hardwood. It is just as dangerous for dogs as anything labeled xylitol.',
    },
    {
      question: 'How much peanut butter can I give my dog?',
      answer:
        'Keep all treats under 10% of your dog\'s daily calories. A tablespoon of peanut butter has about 95 calories, which is roughly the full daily treat allowance for a 40 lb dog. Enter your dog\'s weight in the checker to get its own number.',
    },
    {
      question: 'My dog ate peanut butter with xylitol. What should I do?',
      answer:
        'Treat it as an emergency, even if your dog seems fine. Call your vet or a pet poison hotline straight away, because blood sugar can drop within an hour. Do not make your dog vomit unless you are told to, and bring the jar so the vet can see the label.',
    },
    {
      question: 'Is peanut butter with palm oil or sugar safe for dogs?',
      answer:
        'Yes, in small amounts. Palm oil, hydrogenated oils, sugar and honey are not toxic to dogs. They add calories, so a plain jar is a better everyday choice. The ingredients to avoid are xylitol and extras such as chocolate, raisins or macadamia nuts.',
    },
  ],
  schemaDescription:
    'Free checker that reads a peanut butter ingredient list and flags xylitol under all its names, plus chocolate, raisins, macadamia nuts, onion, garlic and other ingredients unsafe for dogs, with a daily serving guide.',
}
