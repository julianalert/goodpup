import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/puppy-vaccination-schedule',
  metaTitle: 'Puppy Vaccination Schedule: Your Puppy\'s Shots by Date',
  metaDescription:
    'Enter your puppy\'s birthday for a dated vaccine schedule: core shots, rabies, lepto and lifestyle vaccines, first-year boosters and when it is safe to go out.',
  h1: 'Puppy vaccination schedule,',
  h1Accent: 'with real dates',
  intro:
    'Enter your puppy\'s date of birth, where you live and how it will spend its days. You get every vaccine visit on a calendar, the boosters after that, and how to socialize safely in between.',
  micro: 'Follows the WSAVA 2024 and AAHA 2022 guidelines · US, Canada, UK, Australia and Europe · Your vet has the final say',
  wide: true,
  proof: [
    { strong: '5 regions', text: 'with local vaccine names and rabies rules' },
    { strong: 'Core and lifestyle', text: 'vaccines matched to your dog' },
    { strong: 'Every visit dated', text: 'from 8 weeks to the first-year boosters' },
  ],
  sections: [
    {
      kind: 'table',
      label: 'At a glance',
      heading: 'The typical puppy',
      headingAccent: 'vaccine schedule',
      lead: 'Most vets follow this pattern. The exact weeks shift a little depending on when the first dose is given and which vaccines your puppy needs.',
      columns: ['Age', 'Core vaccine', 'Often given too', 'Why then'],
      rows: [
        ['6–8 weeks', 'First core dose', 'Leptospirosis, kennel cough', 'Protection from the mother starts to fade'],
        ['10–12 weeks', 'Second core dose', 'Leptospirosis, canine flu, Lyme', 'Builds on the first dose'],
        ['14–16 weeks', 'Last core dose, at 16 weeks or older', 'Rabies, second flu and Lyme doses', 'The mother\'s antibodies are gone, so this dose counts'],
        ['26 weeks', 'Core booster or antibody test (WSAVA)', 'Nothing else needed', 'Catches puppies the earlier doses missed'],
        ['1 year after the course', 'Core booster if not given at 26 weeks', 'Rabies, lepto and lifestyle boosters', 'Locks in long-term protection'],
        ['Every year after', 'Core every 3 years', 'Lepto and lifestyle vaccines yearly, rabies every 1 or 3 years', 'Some vaccines last longer than others'],
      ],
      note: 'The core vaccine has different names: DHPP in the US and Canada, DHP or DHPPi in the UK and Europe, C3 or C5 in Australia. Lifestyle vaccines depend on where your dog goes.',
    },
    {
      kind: 'cards',
      label: 'What they prevent',
      heading: 'Core and lifestyle vaccines,',
      headingAccent: 'explained',
      lead: 'Core vaccines protect every dog against diseases that are common, serious and easy to catch. Lifestyle vaccines are added for the places your dog goes.',
      cards: [
        { icon: '🦠', title: 'Distemper', body: 'A virus that attacks the lungs, gut and brain. It is often fatal, and survivors can be left with seizures. Core everywhere.' },
        { icon: '🧫', title: 'Parvovirus', body: 'Causes severe vomiting and bloody diarrhea and kills many untreated puppies. It survives for months in soil and on shoes. Core everywhere.', tone: 'red' },
        { icon: '🫀', title: 'Adenovirus (hepatitis)', body: 'Infectious canine hepatitis damages the liver, kidneys and eyes. The same vaccine also helps against one of the kennel cough viruses. Core everywhere.' },
        { icon: '🦇', title: 'Rabies', body: 'Always fatal and can pass to people. Required by law in most of the US and many other countries. The UK and Australia are rabies-free, so there it is for travel only.', tone: 'amber' },
        { icon: '🐀', title: 'Leptospirosis', body: 'A bacterial infection from the urine of rats and wildlife, often picked up from puddles and ponds. It harms the kidneys and liver and can spread to people.', tone: 'amber' },
        { icon: '🏕️', title: 'Kennel cough, flu and Lyme', body: 'Lifestyle vaccines for dogs that board, go to daycare or groomers, or walk in tick country. Your vet adds them based on your dog\'s life.' },
      ],
    },
    {
      kind: 'list',
      label: 'Before the last shot',
      heading: 'How to socialize your puppy',
      headingAccent: 'before it is fully vaccinated',
      lead: 'Puppies learn what is safe mostly in their first three months. Keeping your puppy at home until the course is done protects it from disease but leaves it scared of the world. You can do both.',
      items: [
        { icon: '🎓', title: 'Join a puppy class', body: 'Classes that check vaccine records are one of the safest places to meet other puppies. The American Veterinary Society of Animal Behavior says puppies can start 7 days after their first vaccine.' },
        { icon: '👜', title: 'Carry your puppy out', body: 'Sit near a busy street, a school pickup or a store entrance and let your puppy watch, listen and meet calm people, with its paws kept off the ground.' },
        { icon: '🐕', title: 'Invite dogs you know', body: 'Healthy, fully vaccinated adult dogs that are gentle with puppies can visit your home or yard. These meetings teach dog manners that people cannot.' },
        { icon: '🚫', title: 'Skip the risky spots', body: 'Dog parks, pet store floors, rest stops and any grass where unknown dogs pee and poop can carry parvovirus. Wait until about 2 weeks after the last puppy dose.' },
        { icon: '🔔', title: 'Bring the world home', body: 'New floors, the vacuum, the doorbell, car rides, being handled and brushed. Keep each new thing short and pair it with treats.' },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why one puppy shot',
      headingAccent: 'is not enough',
      paragraphs: [
        'A newborn puppy gets antibodies from its mother\'s first milk. They protect it for the first weeks of life, but they also block vaccines. Nobody can tell exactly when they fade: in some puppies it is 8 weeks, in others 16 weeks or later.',
        'That is why vets repeat the core vaccine every 2 to 4 weeks. Each dose is another chance to catch the moment the mother\'s antibodies drop. The last dose is given at 16 weeks or older, when almost every puppy can respond.',
        'A few puppies still miss out. The WSAVA guidelines add a booster at 26 weeks, or a blood test to check protection, to close that gap. The AAHA guidelines place the booster within a year of the last puppy dose instead. Both lead to the same place: a dog protected for years.',
      ],
      bullets: [
        'The number of shots matters less than the timing of the last one.',
        'Starting late does not mean starting over. Puppies older than 16 weeks usually need fewer doses.',
        'Missed a visit by a week or two? Book it as soon as you can. Your vet will rarely restart the course.',
      ],
    },
    {
      kind: 'steps',
      label: 'At the vet',
      heading: 'Get the most from',
      headingAccent: 'each vaccine visit',
      steps: [
        { title: 'Bring every record', body: 'The breeder or shelter card shows which doses are done and which vaccine was used. Your vet can carry on from there instead of starting again.' },
        { title: 'Book the next visit before you leave', body: 'The gap between doses matters. Booking at the front desk keeps your puppy inside the 2 to 4 week window.' },
        { title: 'Watch your puppy for a day', body: 'Mild tiredness, a small lump where the shot went in or a slight fever for a day are normal. Facial swelling, hives, vomiting or trouble breathing are not: call your vet straight away.' },
        { title: 'Keep the certificate handy', body: 'Kennels, daycares, groomers, trainers and travel all ask for proof. A photo on your phone saves a trip home.' },
      ],
    },
  ],
  faq: [
    {
      question: 'When should a puppy get its first shots?',
      answer:
        'Most puppies get their first core vaccine at 6 to 8 weeks old. It is then repeated every 2 to 4 weeks until the last dose falls at 16 weeks or older. Many breeders and shelters give the first dose before the puppy goes home, so ask for the record.',
    },
    {
      question: 'How many rounds of shots does a puppy need?',
      answer:
        'Usually three or four, depending on how early the first one is given. What matters most is that the last dose is at 16 weeks or older. On top of that come a booster at 26 weeks or at the 1-year visit, and the lifestyle vaccines your vet recommends.',
    },
    {
      question: 'When can my puppy go outside?',
      answer:
        'Your own yard is fine from day one, as long as unknown dogs cannot get in. Public places where many dogs go are safest from about 2 weeks after the last puppy dose. Until then, carry your puppy on outings and choose puppy classes that check vaccine records.',
    },
    {
      question: 'Does my puppy really need the leptospirosis vaccine?',
      answer:
        'In North America, the AAHA 2022 guidelines recommend it for every dog, because rats, raccoons and other wildlife spread it in cities as well as the countryside. In the UK and most of Europe it is treated as core. It needs two doses 2 to 4 weeks apart the first time, then a booster every year.',
    },
    {
      question: 'My puppy missed a vaccine. Does it have to start over?',
      answer:
        'Usually not. Book the missed dose as soon as you can and your vet will carry on from there. If your puppy is already older than 16 weeks, one or two core doses are often enough. Your vet decides based on your puppy\'s age and records.',
    },
    {
      question: 'Do adult dogs need vaccines every year?',
      answer:
        'Not all of them. After the first-year booster, the core vaccine is needed only every 3 years. Leptospirosis, kennel cough, canine flu and Lyme are yearly, and rabies is every 1 or 3 years depending on the vaccine and local law. A yearly health check is still worth it.',
    },
  ],
  schemaDescription:
    'Free tool that builds a dated puppy vaccination schedule from the date of birth, country and lifestyle, following the WSAVA 2024 and AAHA 2022 guidelines, with boosters and safe socialization advice.',
}
