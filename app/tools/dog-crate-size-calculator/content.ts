import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-crate-size-calculator',
  metaTitle: 'Dog Crate Size Calculator: What Size Crate Does My Dog Need?',
  metaDescription:
    'Measure your dog\'s length and height to find the right crate size, from 18 to 54 inches. Includes a weight chart, puppy divider tips and simple fit checks.',
  h1: 'What size crate',
  h1Accent: 'does my dog need?',
  intro:
    'Two tape-measure numbers are all it takes. Enter your dog\'s length and height to get the crate size that lets it stand, turn around and lie flat, without extra room for accidents.',
  micro: 'Typical US wire crate sizes · Inches or centimeters · Puppy divider guide included',
  proof: [
    { strong: '8 crate sizes', text: 'from 18 to 54 inches' },
    { strong: '+4 inches', text: 'of room each way' },
    { strong: 'Puppy mode', text: 'buy for the adult, divide for now' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Measuring',
      heading: 'How to measure your dog',
      headingAccent: 'for a crate',
      lead: 'You need a soft tape measure, a few treats and a dog standing square on all four feet. A helper makes it much easier.',
      steps: [
        { title: 'Measure the length', body: 'Run the tape from the tip of the nose to the base of the tail, where it joins the body. Do not include the tail itself: dogs curl or tuck it when lying down.' },
        { title: 'Measure the height', body: 'With your dog standing, measure from the floor to the top of the head. If the ears stand up, measure to the ear tips instead. A book held flat on the head makes the top easy to find.' },
        { title: 'Add about 4 inches to each', body: 'That is roughly 10 cm. The extra room lets your dog stand without ducking, turn around and stretch out. The calculator does this step for you.' },
        { title: 'Match it to a crate', body: 'Pick the smallest crate whose inside length and height are both at least your numbers. Check the inside measurements on the maker\'s size chart, because the name on the box is only a rough guide.' },
      ],
    },
    {
      kind: 'table',
      label: 'Size chart',
      heading: 'Dog crate',
      headingAccent: 'size chart',
      lead: 'Typical US wire crate sizes. The "fits a dog up to" column is the inside size minus 4 inches of room.',
      columns: ['Crate', 'Typical interior (L × W × H)', 'Fits a dog up to (length × height)', 'Typical weight'],
      rows: [
        ['18"', '18 × 12 × 14 in', '14 × 10 in', 'Up to about 12 lb'],
        ['22"', '22 × 13 × 16 in', '18 × 12 in', 'About 12–20 lb'],
        ['24"', '24 × 18 × 19 in', '20 × 15 in', 'About 20–30 lb'],
        ['30"', '30 × 19 × 21 in', '26 × 17 in', 'About 30–40 lb'],
        ['36"', '36 × 23 × 25 in', '32 × 21 in', 'About 40–70 lb'],
        ['42"', '42 × 28 × 30 in', '38 × 26 in', 'About 70–90 lb'],
        ['48"', '48 × 30 × 33 in', '44 × 29 in', 'About 90–110 lb'],
        ['54"', '54 × 35 × 45 in', '50 × 41 in', '110 lb and up'],
      ],
      note: 'Typical interior dimensions only. They vary by maker, and plastic or soft crates of the same nominal size are often smaller inside. Weight ranges are a rough guide: a long, low dog and a tall, lean dog of the same weight need different crates.',
    },
    {
      kind: 'prose',
      label: 'Bigger is not better',
      heading: 'Why a crate that is too big',
      headingAccent: 'slows house training',
      paragraphs: [
        'Crate training works because most dogs will not soil the place where they sleep. In a crate that fits, your dog holds on and learns to wait for the door to open. In a crate that is too big, it can sleep at one end and pee at the other, and you end up teaching the opposite of what you want.',
        'A snug crate also feels safer. Dogs like a small, enclosed spot to rest, which is why many choose to nap under a desk or behind the couch. A huge open crate can feel exposed, especially to a nervous dog.',
        'Too small is just as bad. A dog that cannot stand up straight, turn around or lie flat will be uncomfortable and stiff, and may start to dislike the crate. The aim is enough room to move and stretch, and no more.',
      ],
      bullets: [
        'For a puppy, buy the crate for its adult size and use a divider panel to shrink the space now.',
        'Move the divider back every couple of weeks as your puppy grows.',
        'Once your dog is reliably house trained, a little extra space is fine.',
      ],
    },
    {
      kind: 'cards',
      label: 'Crate types',
      heading: 'Which type of crate',
      headingAccent: 'suits your dog?',
      lead: 'Size matters most, but the style changes how big a crate feels inside and where you can use it.',
      cards: [
        { icon: '🔲', title: 'Wire crates', body: 'The most common choice for home. Good airflow, easy to see out of, fold flat and usually come with a divider. Add a cover if your dog prefers a den feel.' },
        { icon: '🧳', title: 'Plastic crates', body: 'Enclosed and cozy, which suits dogs that like to hide away. They are the usual choice for travel, but are often smaller inside than a wire crate of the same name.' },
        { icon: '👜', title: 'Soft-sided crates', body: 'Light and handy for trips and calm, crate-trained dogs. Not for chewers, puppies or dogs that try to escape, because they can tear through the fabric.', tone: 'amber' },
        { icon: '🛡️', title: 'Heavy-duty crates', body: 'Thick steel and strong latches for dogs that break out of ordinary crates. If your dog panics in a crate, talk to your vet or a trainer first, as escape attempts can cause injuries.', tone: 'amber' },
      ],
    },
    {
      kind: 'list',
      label: 'Crate training',
      heading: 'Making the crate',
      headingAccent: 'a place your dog likes',
      lead: 'The right size is the start. How you introduce the crate decides whether your dog walks in happily or fights it.',
      items: [
        { icon: '🍖', title: 'Start with good things', body: 'Feed meals near the crate, then inside it, with the door open. Toss treats in and let your dog choose to go in.' },
        { icon: '⏲️', title: 'Build up time slowly', body: 'Close the door for a few seconds while your dog eats, then minutes, then longer while you are in the room. Leave the house only once it is relaxed.' },
        { icon: '🛏️', title: 'Make it comfortable', body: 'A washable bed or blanket and a safe chew help. Skip bedding for puppies that shred it, and never leave toys that can be swallowed.' },
        { icon: '🚫', title: 'Never use it as punishment', body: 'The crate should mean rest and safety. Sending your dog there after a scolding teaches it to dread the crate.' },
        { icon: '🚽', title: 'Respect the bladder', body: 'Young puppies cannot hold on for long, even overnight. Plan potty breaks, and do not leave an adult dog crated for most of the day.' },
      ],
    },
  ],
  faq: [
    {
      question: 'How much bigger than my dog should the crate be?',
      answer:
        'About 4 inches (10 cm) longer than your dog\'s length from nose to the base of the tail, and about 4 inches taller than its height to the top of the head or ear tips. That gives enough room to stand, turn around and lie flat without turning one end into a bathroom.',
    },
    {
      question: 'Should I buy a crate for my puppy\'s adult size?',
      answer:
        'Yes. Buy the crate your dog will need as an adult and use a divider to make the space smaller for now. Set it so your puppy has its current length plus about 4 inches, and move it back as it grows. Our puppy size calculator can estimate its adult weight.',
    },
    {
      question: 'What if my dog is between two crate sizes?',
      answer:
        'If its measurements are larger than a crate\'s inside space, go up to the next size: a crate that is too small is never right. For a house-trained adult the larger size is fine. For a dog still learning, use a divider or a crate cover to make the bigger crate feel cozier.',
    },
    {
      question: 'Is it bad if my dog\'s crate is too small?',
      answer:
        'Yes. A dog that has to duck its head, cannot turn around easily or cannot lie flat on its side will be uncomfortable and may come to hate the crate. If your dog\'s ears touch the roof when it stands, or it always lies curled up tight, it needs the next size.',
    },
    {
      question: 'Is a wire or plastic crate better?',
      answer:
        'Wire crates suit most homes: they have better airflow, fold flat and usually come with a divider. Plastic crates feel more enclosed and are the usual choice for car and air travel. Plastic crates are often smaller inside than a wire crate with the same name, so compare the inside measurements.',
    },
    {
      question: 'Does crate size depend on weight or measurements?',
      answer:
        'Measurements. Weight charts are a handy shortcut, but dogs of the same weight come in very different shapes. A long, low dog may need a bigger crate than its weight suggests, and a tall dog needs height that a weight chart does not show. Use the weight chart as a cross-check.',
    },
  ],
  schemaDescription:
    'Free dog crate size calculator that recommends a crate size from the dog\'s length and height, cross-checks it against a weight chart and gives divider advice for puppies.',
}
