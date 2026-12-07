import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/airline-dog-crate-size-calculator',
  metaTitle: 'Airline Dog Crate Size Calculator: IATA Kennel Size Guide',
  metaDescription:
    'Work out the minimum IATA travel kennel size for your dog from four measurements, see which typical kennel size fits, and tick off a flight-day checklist.',
  h1: 'What size travel crate',
  h1Accent: 'does my dog need to fly?',
  intro:
    'Airlines size travel kennels with the IATA formula. Enter four measurements to get the minimum inside dimensions, the typical kennel size that fits and a checklist for the day you fly.',
  micro: 'IATA Live Animals Regulations formula · Inches or centimeters · Always confirm with your airline',
  proof: [
    { strong: '4 measurements', text: 'the way airlines check them' },
    { strong: '6 kennel sizes', text: 'from 100 to 700' },
    { strong: '14-point checklist', text: 'for flight day' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Measuring',
      heading: 'How to measure your dog',
      headingAccent: 'for an airline crate',
      lead: 'Measure with your dog standing naturally on a flat floor. A soft tape measure and a helper with treats make it quick.',
      steps: [
        { title: 'A: nose to the root of the tail', body: 'Measure along the back from the tip of the nose to where the tail joins the body. Leave the tail out.' },
        { title: 'B: floor to the elbow', body: 'Measure straight up from the floor to the elbow joint of a front leg. This is the extra length your dog needs to lie down and get up comfortably.' },
        { title: 'C: width across the shoulders', body: 'Measure straight across the shoulders, or across the widest part of the body if that is wider. Do not wrap the tape around the dog.' },
        { title: 'D: standing height', body: 'Measure from the floor to the top of the head, or to the ear tips if they stand up. Your dog must be able to stand with its head up without touching the roof.' },
      ],
    },
    {
      kind: 'table',
      label: 'Kennel sizes',
      heading: 'Travel kennel',
      headingAccent: 'size chart',
      lead: 'The IATA formula turns your measurements into a minimum inside size: length A + ½B, width C × 2, height D. Pick the smallest kennel that is at least that big in all three.',
      columns: ['Kennel size', 'Typical interior (inches)', 'Typical interior (cm)'],
      rows: [
        ['100', '19 × 12 × 12', '48 × 30 × 30'],
        ['200', '24 × 16 × 15', '61 × 41 × 38'],
        ['300', '28 × 19 × 19', '71 × 48 × 48'],
        ['400', '32 × 20 × 22', '81 × 51 × 56'],
        ['500', '36 × 23 × 25', '91 × 58 × 64'],
        ['700', '44 × 28 × 30', '112 × 71 × 76'],
      ],
      note: 'Typical interior dimensions (length × width × height) for plastic travel kennels. They vary by maker, so check the maker\'s size chart and your airline\'s rules before you buy.',
    },
    {
      kind: 'cards',
      label: 'Kennel rules',
      heading: 'What airlines check',
      headingAccent: 'on your dog\'s kennel',
      lead: 'Check-in staff look at more than size. A kennel that fails any of these can be refused at the airport.',
      cards: [
        { icon: '🔩', title: 'Rigid and bolted', body: 'A hard plastic, wood or metal kennel, with the top and bottom held together by metal nuts and bolts. Plastic clips and soft or wire crates are not accepted in the hold.' },
        { icon: '🌬️', title: 'Ventilation', body: 'Openings on at least three sides, and on all four for many international flights. The vents must never be blocked by bags or bedding.' },
        { icon: '🚪', title: 'A secure metal door', body: 'A metal door with a latch that cannot open by accident. If the kennel has wheels, they must be removed or disabled before check-in.', tone: 'amber' },
        { icon: '🏷️', title: 'Bowls, bedding and labels', body: 'Food and water bowls fixed inside and fillable from outside, absorbent bedding, "Live Animal" and "This way up" labels, and your contact details.', tone: 'amber' },
      ],
    },
    {
      kind: 'list',
      label: 'Flight day',
      heading: 'Getting your dog',
      headingAccent: 'ready to fly',
      lead: 'A kennel your dog already trusts and a calm, simple routine on the day make the biggest difference.',
      items: [
        { icon: '🏠', title: 'Crate train for weeks, not days', body: 'Leave the travel kennel open at home with a bed and treats inside, and build up to short car rides in it. A dog that sees the kennel as its own space copes far better.' },
        { icon: '🍽️', title: 'A light meal about 4 hours before', body: 'A small meal well before the flight lowers the chance of an upset stomach. Offer water right up to check-in.' },
        { icon: '💊', title: 'No sedation without your vet', body: 'Sedatives can affect breathing, heart rate and balance in flight, and many airlines refuse sedated pets. If your dog is very anxious, talk to your vet well ahead of the trip.' },
        { icon: '🌡️', title: 'Watch for heat embargoes', body: 'Many airlines will not carry pets in the hold when it is too hot, or too cold, at any airport on the route. Early morning or late evening flights help in summer.' },
        { icon: '✈️', title: 'Fly direct when you can', body: 'Every connection means more time in the kennel and more handling. A direct flight is the simplest trip for your dog.' },
      ],
    },
    {
      kind: 'prose',
      label: 'Special cases',
      heading: 'Snub-nosed breeds and',
      headingAccent: 'flying in the cabin',
      paragraphs: [
        'Snub-nosed (brachycephalic) dogs such as pugs, bulldogs and boxers have narrow airways and struggle to cool down. Stress and heat in a kennel are a real danger for them. Many airlines ask for a kennel about 10% larger than the IATA minimum for these breeds, and some will not carry them in the hold at all. Check your airline\'s rules before you book.',
        'Small dogs can often travel in the cabin instead. The dog rides in a soft carrier that fits under the seat in front of you, usually up to about 18 × 11 × 11 inches. Many airlines cap the dog and carrier together at about 15 to 20 lb, and only allow a few pets per flight, so book early.',
        'Whichever way your dog flies, the airline\'s own rules win over any general guide, including this one.',
      ],
      bullets: [
        'In the cabin, your dog must stay in the carrier under the seat for the whole flight.',
        'Your dog should be able to stand and turn around in the carrier.',
        'Rules for international travel also cover vaccines, microchips and health certificates.',
      ],
    },
  ],
  faq: [
    {
      question: 'How big should a dog crate be for air travel?',
      answer:
        'Under the IATA formula, the inside of the kennel must be at least the dog\'s length (nose to root of tail) plus half its elbow height long, twice its shoulder width wide, and as tall as its standing height to the top of the head or ear tips. Many airlines want a little extra headroom on top.',
    },
    {
      question: 'Can my dog fly in the cabin with me?',
      answer:
        'Usually only if it is small. Most airlines want the dog in a soft carrier that fits under the seat, often up to about 18 × 11 × 11 inches, with the dog and carrier together weighing no more than about 15 to 20 lb. The limits vary by airline, so check yours before you book.',
    },
    {
      question: 'Why do snub-nosed breeds need a bigger crate?',
      answer:
        'Pugs, bulldogs and other flat-faced breeds have narrow airways and overheat easily, so extra space and airflow help them breathe. Many airlines ask for a kennel about 10% larger than the standard minimum, and some do not carry these breeds in the hold at all.',
    },
    {
      question: 'Should I sedate my dog for a flight?',
      answer:
        'Not unless your vet advises it. Sedatives can affect breathing, heart rate and balance in flight, and many airlines refuse sedated animals. Weeks of crate training and a calm routine on the day help more. If your dog is very anxious, talk to your vet well before you travel.',
    },
    {
      question: 'Can I use a wire or soft crate for flying?',
      answer:
        'Not in the hold. Airlines want a rigid kennel made of hard plastic, wood or metal, held together with metal nuts and bolts and fitted with a metal door. Soft carriers are only for small dogs traveling in the cabin.',
    },
    {
      question: 'What is a pet heat embargo?',
      answer:
        'It is a rule that stops pets flying in the hold when temperatures are too high, or too low, at any airport on the route. The dates and limits vary by airline. If you fly in summer, choose early morning or late evening flights and check the rules when you book.',
    },
  ],
  schemaDescription:
    'Free airline dog crate size calculator that applies the IATA Live Animals Regulations formula to four measurements, recommends a typical travel kennel size, checks in-cabin limits and includes a flight-day checklist.',
}
