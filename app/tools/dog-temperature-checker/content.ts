import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-temperature-checker',
  metaTitle: 'Dog Temperature Checker: Is It Normal, a Fever or Too Low?',
  metaDescription:
    'Is your dog\'s temperature normal? Enter the reading in °F or °C to see if it is a fever, too low or heatstroke, with next steps and how to take it right.',
  h1: 'Is my dog\'s temperature',
  h1Accent: 'normal?',
  intro:
    'Enter the number on your thermometer and how you took it. You will see whether it is normal, a fever, too low or heatstroke, and what to do right now.',
  micro: 'Normal range from the Merck Veterinary Manual · Works in °F and °C · Not a diagnosis',
  proof: [
    { strong: '8 temperature bands', text: 'from hypothermia to heatstroke' },
    { strong: '°F and °C', text: 'shown side by side on every result' },
    { strong: '4 thermometer types', text: 'with a correction for armpit readings' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Step by step',
      heading: 'How to take your dog\'s',
      headingAccent: 'temperature at home',
      lead: 'A rectal reading is the only one vets fully trust. It takes under a minute and most dogs put up with it better than you expect.',
      steps: [
        {
          title: 'Get a digital thermometer',
          body: 'Any digital thermometer from a drugstore works. One with a flexible tip is more comfortable. Never use an old glass thermometer: it can break. Label it for your dog and keep it apart from the family ones.',
        },
        {
          title: 'Ask someone to help',
          body: 'One person holds the dog: an arm under the belly so it cannot sit, the other arm gently around the neck. Small dogs can lie on their side on your lap. Talk calmly and have a treat ready.',
        },
        {
          title: 'Lubricate the tip',
          body: 'Coat the tip with petroleum jelly or a water-based lubricant. This is the step that makes the biggest difference to how your dog reacts.',
        },
        {
          title: 'Insert it gently and wait',
          body: 'Lift the tail and slide the thermometer in with a slight twist: about 1 inch (2.5 cm) for small dogs and up to 2 inches (5 cm) for large dogs. Never force it. Hold it in place until it beeps.',
        },
        {
          title: 'Write it down, then clean up',
          body: 'Note the number and the time. If you check again later, use the same method. Wipe the thermometer, then clean it with soap and water or rubbing alcohol.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Temperature chart',
      heading: 'Dog temperature chart:',
      headingAccent: 'what each reading means',
      lead: 'These are rectal readings for an adult dog. The calculator uses the same bands.',
      columns: ['Reading (°F)', 'Reading (°C)', 'What it means', 'What to do'],
      rows: [
        ['Below 98.0', 'Below 36.7', 'Hypothermia', 'Warm gently and go to a vet now'],
        ['98.0–99.4', '36.7–37.4', 'Low', 'Recheck, then call your vet today'],
        ['99.5–100.9', '37.5–38.2', 'Slightly low', 'Recheck in 15 minutes'],
        ['101.0–102.5', '38.3–39.2', 'Normal', 'Nothing, if your dog seems well'],
        ['102.6–103.4', '39.3–39.6', 'Mildly high', 'Rest in a cool room, recheck in 30 minutes'],
        ['103.5–104.9', '39.7–40.5', 'Fever', 'Call your vet today'],
        ['105.0–105.9', '40.6–41.0', 'Emergency', 'Go to a vet now'],
        ['106.0 and above', '41.1 and above', 'Critical', 'Start cooling and go now'],
      ],
      note: 'Normal range from the Merck Veterinary Manual. In a heavily pregnant dog, a drop below about 99°F (37.2°C) usually means labor within 24 hours. Puppies in their first weeks run lower than adults.',
    },
    {
      kind: 'cards',
      label: 'Too hot or too cold',
      heading: 'Fever, heatstroke',
      headingAccent: 'or hypothermia?',
      lead: 'A high number does not always mean the same thing. What happened before the reading changes what you should do.',
      cards: [
        {
          icon: '🤒',
          title: 'Fever',
          body: 'The body turns up its own thermostat to fight infection or inflammation. Your dog may shiver, hide, sleep more and eat less. Fevers need a vet to find the cause, not cooling with cold water.',
          tone: 'amber',
        },
        {
          icon: '☀️',
          title: 'Heatstroke',
          body: 'Heat from outside overwhelms the body: a hot car, a run on a warm day, a hot room. Heavy panting, drooling, a bright red tongue and wobbly legs are typical. Cooling comes first, then the vet, fast.',
          tone: 'red',
        },
        {
          icon: '🥶',
          title: 'Hypothermia',
          body: 'The body loses heat faster than it makes it. Puppies, tiny and old dogs, wet dogs in cold weather and dogs after anesthesia are most at risk. Warm slowly with blankets and see a vet.',
          tone: 'red',
        },
        {
          icon: '🐾',
          title: 'The drop before labor',
          body: 'Near the due date, a pregnant dog\'s temperature often falls below 99°F (37.2°C). It is a normal sign that puppies are on the way, usually within 24 hours.',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Thermometers compared',
      heading: 'Which thermometer',
      headingAccent: 'should you use?',
      items: [
        {
          icon: '🌡️',
          title: 'Rectal digital thermometer',
          body: 'The most accurate and the cheapest. This is what vets use, and the number to give them on the phone.',
        },
        {
          icon: '👂',
          title: 'Pet ear thermometer',
          body: 'Quick and less fussy for the dog. It reads close to rectal if the probe goes deep into the ear canal. Human ear thermometers are too short for most dogs.',
        },
        {
          icon: '💪',
          title: 'Armpit reading',
          body: 'Better than nothing for a dog that will not tolerate a rectal reading. It runs about 1 to 2°F (0.5 to 1°C) lower, so treat a normal result with caution.',
        },
        {
          icon: '📡',
          title: 'No-contact forehead thermometer',
          body: 'Made for human skin. Fur and the room temperature throw it off, and it often misses a fever. Do not rely on it for a dog.',
        },
        {
          icon: '👃',
          title: 'Feeling the nose or ears',
          body: 'A warm, dry nose does not mean a fever and a cold, wet one does not rule it out. Your hand can tell you something is off, but only a thermometer gives you a number.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'Why it matters',
      heading: 'Why dogs run warmer',
      headingAccent: 'than people',
      paragraphs: [
        'A healthy dog\'s normal temperature is 101.0 to 102.5°F (38.3 to 39.2°C), a good 2 to 3 degrees above ours. So a dog that feels warm to you is not necessarily running a fever, and a reading of 101.5°F is perfectly normal.',
        'Dogs also have fewer ways to shed heat. They sweat only a little, through their paw pads, and rely mostly on panting. That is why a dog can overheat quickly on a warm day, in a parked car or during hard exercise, and why heatstroke is such an emergency.',
        'A thermometer reading is one of the most useful things you can give your vet on the phone. Pair it with the signs you see, such as these, and they can tell you how quickly your dog needs to be seen.',
      ],
      bullets: [
        'Shivering, hiding or seeking a warm spot while the temperature is high.',
        'Not eating, sleeping much more, or not wanting to move.',
        'Fast breathing or panting while resting in a cool room.',
        'Vomiting, diarrhea, coughing, a limp or a wound that looks infected.',
      ],
    },
  ],
  faq: [
    {
      question: 'What is a normal temperature for a dog?',
      answer:
        'A normal rectal temperature for an adult dog is 101.0 to 102.5°F (38.3 to 39.2°C). Excitement, exercise or a warm room can push it up to about 103°F for a short while. Readings of 103.5°F (39.7°C) or more at rest are a fever, and 105°F (40.6°C) or more is an emergency.',
    },
    {
      question: 'How can I tell if my dog has a fever without a thermometer?',
      answer:
        'You cannot tell for sure. A warm, dry nose is not a reliable sign. Dogs with a fever often seem tired, shiver, eat less, have warm ears and a warm belly, and may have red eyes. If you see these signs, take a rectal temperature or call your vet.',
    },
    {
      question: 'Can I use a human thermometer on my dog?',
      answer:
        'Yes. A digital thermometer from a drugstore works well for a rectal reading. Use plenty of lubricant, label it for your dog only and clean it after each use. Do not use a glass thermometer, and do not try to take a reading in the mouth.',
    },
    {
      question: 'What can I give my dog for a fever?',
      answer:
        'Nothing from your own medicine cabinet. Acetaminophen (Tylenol), ibuprofen (Advil, Motrin), naproxen (Aleve) and aspirin can cause liver failure, stomach ulcers or kidney damage in dogs. Offer water, keep your dog in a cool room and call your vet, who can treat the cause safely.',
    },
    {
      question: 'At what temperature should I take my dog to the emergency vet?',
      answer:
        'Go now at 105°F (40.6°C) or above, at 104°F (40°C) or above after heat exposure, or below 98°F (36.7°C). Go at any temperature if your dog collapses, has a seizure, struggles to breathe or has pale or gray gums. A fever between 103.5 and 104.9°F in a dog that is otherwise alert means calling your vet the same day.',
    },
    {
      question: 'How accurate are ear thermometers for dogs?',
      answer:
        'Pet ear thermometers can read close to a rectal temperature when the probe goes deep into the L-shaped ear canal. Small ears, ear infections and wax can throw them off. If an ear reading is borderline or does not match how your dog seems, confirm it with a rectal reading.',
    },
  ],
  schemaDescription:
    'Free checker that tells you whether a dog\'s temperature reading in °F or °C is normal, a fever, low or in the heatstroke range, with an armpit correction and next steps.',
}
