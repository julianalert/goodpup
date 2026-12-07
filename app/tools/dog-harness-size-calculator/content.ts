import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-harness-size-calculator',
  metaTitle: 'Dog Harness Size Calculator: Size Chart by Chest and Neck',
  metaDescription:
    'Measure your dog\'s chest and neck to find its harness size from XXS to XXL, the right collar length, how to choose between two sizes and how to check the fit.',
  h1: 'What size harness',
  h1Accent: 'does my dog need?',
  intro:
    'Measure around the chest and the neck, then enter both numbers. You will get a harness size, what to do if your dog falls between two sizes, and the collar length to look for.',
  micro: 'Generic chest-girth chart · Inches or centimeters · Always confirm with the maker\'s size chart',
  proof: [
    { strong: '7 sizes', text: 'from XXS to XXL' },
    { strong: '2 measurements', text: 'chest and neck' },
    { strong: 'Collar size too', text: 'with the two-finger rule' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Measuring',
      heading: 'How to measure your dog',
      headingAccent: 'for a harness',
      lead: 'Use a soft tape measure, or a piece of string you then lay against a ruler. Have your dog standing, with a helper and some treats.',
      steps: [
        { title: 'Find the widest part of the chest', body: 'It is the deepest part of the ribcage, just behind the front legs. Wrap the tape all the way around there.' },
        { title: 'Keep the tape snug, not tight', body: 'It should lie flat against the coat without squashing it. For a very fluffy dog, press gently into the fur so you measure the body, not the hair.' },
        { title: 'Measure the neck', body: 'Wrap the tape around the neck where a collar would sit, about halfway between the ears and the shoulders.' },
        { title: 'Compare with the maker\'s chart', body: 'Use the calculator for a starting size, then check the chart of the harness you want to buy. Aim for a size where your dog\'s chest sits near the middle of the range.' },
      ],
    },
    {
      kind: 'table',
      label: 'Size chart',
      heading: 'Dog harness',
      headingAccent: 'size chart',
      lead: 'Sizes are set by chest girth. Neighboring sizes overlap, so many dogs fit two sizes.',
      columns: ['Size', 'Chest (inches)', 'Chest (cm)', 'Typical dog'],
      rows: [
        ['XXS', '10–14 in', '25–36 cm', 'Toy breeds and young puppies'],
        ['XS', '13–18 in', '33–46 cm', 'Very small dogs'],
        ['S', '17–22 in', '43–56 cm', 'Small dogs'],
        ['M', '21–28 in', '53–71 cm', 'Medium dogs'],
        ['L', '27–34 in', '69–86 cm', 'Large dogs'],
        ['XL', '32–40 in', '81–102 cm', 'Very large dogs'],
        ['XXL', '38–46 in', '97–117 cm', 'Giant breeds'],
      ],
      note: 'A generic chart. Every maker cuts its harnesses differently, so the same dog can be an M in one brand and an L in another. Always check the maker\'s size chart.',
    },
    {
      kind: 'cards',
      label: 'Harness types',
      heading: 'Which kind of harness',
      headingAccent: 'is right for your dog?',
      lead: 'The size has to be right, but the style decides how the harness works on the walk.',
      cards: [
        { icon: '🔙', title: 'Back-clip', body: 'The leash clips between the shoulder blades. Comfortable and easy to put on, and a good everyday choice for dogs that already walk nicely.' },
        { icon: '➡️', title: 'Front-clip', body: 'The leash clips on the chest. When your dog pulls, it gets turned to the side, which takes the power out of pulling. A useful tool while you train loose-leash walking.' },
        { icon: '🔁', title: 'Dual-clip', body: 'Rings on the back and the chest, so you can use either, or both with a double-ended leash. Handy for strong dogs and for training.', tone: 'amber' },
        { icon: '👣', title: 'Step-in', body: 'Your dog steps in with its front legs and you clip it on the back. Good for small dogs that dislike things going over the head, but easier to slip out of.', tone: 'amber' },
      ],
    },
    {
      kind: 'list',
      label: 'Fit check',
      heading: 'How to tell if a harness',
      headingAccent: 'fits properly',
      lead: 'Put the harness on, adjust it, then run through these checks. Do it again after the first few walks, as straps can loosen.',
      items: [
        { icon: '✌️', title: 'Two fingers under every strap', body: 'You should be able to slide two flat fingers under each strap. Tighter can rub and restrict breathing; looser lets your dog wriggle out.' },
        { icon: '💪', title: 'Nothing rubbing behind the elbows', body: 'The strap around the chest should sit a couple of fingers back from the armpits. Rubbing there causes sore, bald patches.' },
        { icon: '🐕', title: 'Shoulders free to move', body: 'A Y-shaped front, with the strap running down the breastbone, lets the shoulders move freely. Straps that cross the front of the shoulders can shorten your dog\'s stride.' },
        { icon: '🔒', title: 'No backing out', body: 'Gently pull the leash forward, toward your dog\'s head. If the harness slides over the shoulders, tighten it or try a different style.' },
        { icon: '🔎', title: 'Check the skin and coat', body: 'After the first few walks, look for redness, hair loss or matted fur under the straps. These are signs of rubbing.' },
      ],
    },
    {
      kind: 'prose',
      label: 'Harness or collar',
      heading: 'Harness or collar:',
      headingAccent: 'which should your dog wear?',
      paragraphs: [
        'For walks, a well-fitted harness is kinder to most dogs. It spreads the force of a pull across the chest instead of the throat, which matters most for dogs that pull, small breeds with delicate windpipes and flat-faced breeds that already struggle to breathe.',
        'A collar still has a job. It carries your dog\'s ID tag, and it is the quickest thing to grab in an emergency. A flat collar that fits with the two-finger rule, about 2 inches (5 cm) longer than the neck, is all most dogs need.',
        'A harness does not teach your dog anything on its own. A front-clip harness makes pulling less effective, but your dog only stops pulling for good when it learns that a loose leash is what moves it forward.',
      ],
      bullets: [
        'Take the harness off at home: worn all day, straps can rub and mat the coat.',
        'Keep a collar with an ID tag on whenever your dog could get loose.',
        'Choke and prong collars work by causing discomfort, and we do not recommend them.',
      ],
    },
  ],
  faq: [
    {
      question: 'How do I measure my dog for a harness?',
      answer:
        'Wrap a soft tape measure around the widest part of the ribcage, just behind the front legs, with your dog standing. Keep it snug but not tight. Then measure the neck where a collar sits. The chest number decides the harness size; the neck helps when your dog fits two sizes.',
    },
    {
      question: 'What if my dog is between two harness sizes?',
      answer:
        'Pick the size where the chest sits closer to the middle of the range. For a growing puppy, go up a size and tighten it for now. Look at the neck too: a thick neck for the chest points to the larger size, and a narrow head that slips out easily points to the smaller one.',
    },
    {
      question: 'How tight should a dog harness be?',
      answer:
        'Snug enough that two flat fingers fit under each strap, and no looser. If you can fit your whole hand, your dog may back out of it. If you struggle to get two fingers under, it is too tight and can rub or press on the chest.',
    },
    {
      question: 'Can my dog wear a harness all the time?',
      answer:
        'It is best not to. A harness worn all day can rub behind the legs, mat the coat and catch on things when your dog is alone. Put it on for walks and car trips, and use a flat collar with an ID tag at home.',
    },
    {
      question: 'Does a harness stop a dog from pulling?',
      answer:
        'A front-clip harness reduces pulling because it turns your dog to the side when it leans into the leash. It does not teach your dog anything by itself, though. Pulling stops for good when your dog learns that walking on a loose leash is what gets it where it wants to go.',
    },
    {
      question: 'What size collar does my dog need?',
      answer:
        'Measure the neck where the collar sits and add about 2 inches (5 cm). That leaves room for two fingers under the collar. Choose an adjustable collar whose range includes that number, ideally near the middle, and recheck it often if your dog is still growing.',
    },
  ],
  schemaDescription:
    'Free dog harness size calculator that recommends a harness size from XXS to XXL from chest girth, explains how to choose between two sizes and gives the right collar length from neck girth.',
}
