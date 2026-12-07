import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-ibuprofen-toxicity-calculator',
  metaTitle: 'Dog Ate Ibuprofen? Ibuprofen Toxicity Calculator for Dogs',
  metaDescription:
    'Your dog ate Advil, Motrin or another ibuprofen? Enter the strength, the amount and your dog\'s weight to see the dose in mg/kg, the risk and what to do now.',
  eyebrow: '💊 Free emergency tool',
  h1: 'My dog ate ibuprofen.',
  h1Accent: 'How serious is it?',
  intro:
    'Enter your dog\'s weight, the strength on the pack and how many tablets or how much liquid is missing. You will see the dose per kilo, the risk to the stomach, kidneys and brain, and what to do next.',
  micro: 'Based on published ibuprofen thresholds for dogs · Tablets or liquid · Not a substitute for your vet',
  emergency: true,
  proof: [
    { strong: '7 common strengths', text: 'tablets, chewables and liquids' },
    { strong: 'Dose in mg/kg', text: 'against the levels vets work from' },
    { strong: 'Risk factors', text: 'that shrink the safety margin' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Using the calculator',
      heading: 'Three things to check',
      headingAccent: 'before you call',
      lead: 'Have these ready and your vet can judge the risk in one phone call.',
      steps: [
        {
          title: 'Find the strength',
          body: 'Look at the Drug Facts panel on the box: it says something like "Ibuprofen 200 mg" per tablet, or mg per 5 ml for children\'s liquid. Advil, Motrin and most store brands are 200 mg. Higher strengths are prescription only.',
        },
        {
          title: 'Count tablets or measure liquid',
          body: 'Count the empty blister spaces, or compare what is left with the count on the bottle. For liquids, compare the level with the volume on the label. If you cannot be sure, assume the most your dog could have taken.',
        },
        {
          title: 'Tell us about your dog',
          body: 'Enter its weight, and tick any risk factors. Kidney disease, older age and other anti-inflammatories or steroids all mean harm can start at lower doses, and your vet will want to know.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Tablets to danger',
      heading: 'How many tablets reach',
      headingAccent: 'each danger level',
      lead: 'This is how much of each product it takes for a 22 lb (10 kg) dog to reach each level. Smaller dogs reach them with less, and at-risk dogs can be harmed sooner.',
      columns: ['Product', 'Stomach ulcers (25 mg/kg)', 'Kidney injury (175 mg/kg)', 'Seizures, coma (400 mg/kg)'],
      rows: [
        ['200 mg tablet (Advil, Motrin IB)', '1¼ tablets', 'About 9 tablets', '20 tablets'],
        ['400 mg tablet', 'Just over ½ tablet', 'About 4½ tablets', '10 tablets'],
        ['600 mg tablet', 'Under ½ tablet', 'Just under 3 tablets', 'About 6⅔ tablets'],
        ['800 mg tablet', 'Under ⅓ tablet', 'Just over 2 tablets', '5 tablets'],
        ['Junior chewable, 100 mg', '2½ tablets', '17½ tablets', '40 tablets'],
        ['Children\'s liquid, 100 mg per 5 ml', '12.5 ml', '87.5 ml', '200 ml'],
        ['Infants\' drops, 50 mg per 1.25 ml', 'About 6 ml', 'About 44 ml', '100 ml'],
      ],
      note: 'Thresholds from the Merck Veterinary Manual and ASPCA Animal Poison Control: stomach irritation and ulcers from 25 mg/kg, acute kidney injury from 175 mg/kg, seizures and coma from 400 mg/kg, potentially fatal from 600 mg/kg.',
    },
    {
      kind: 'cards',
      label: 'Reading the result',
      heading: 'What each dose level',
      headingAccent: 'means for your dog',
      lead: 'The higher the dose per kilo, the more organs are at risk. These are the levels the calculator uses.',
      cards: [
        {
          icon: '🟢',
          title: 'Under 25 mg/kg: low',
          body: 'Below the level where ibuprofen usually harms the stomach. Call your vet for advice anyway, especially if your dog is older, has kidney disease or takes other medicines.',
        },
        {
          icon: '🟠',
          title: '25 to 175 mg/kg: stomach',
          body: 'Risk of stomach irritation and ulcers. Your dog should see a vet now: treatment usually means making it vomit, activated charcoal and stomach protectants.',
          tone: 'amber',
        },
        {
          icon: '🔴',
          title: '175 to 400 mg/kg: kidneys',
          body: 'Acute kidney injury becomes likely on top of ulcers. Expect IV fluids for a few days and repeated kidney blood tests.',
          tone: 'red',
        },
        {
          icon: '🚨',
          title: 'Over 400 mg/kg: brain',
          body: 'Seizures, wobbliness and coma are possible, and doses from 600 mg/kg can be fatal. This is an emergency that needs intensive care straight away.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'The next hour',
      heading: 'What to do if your dog',
      headingAccent: 'ate ibuprofen',
      items: [
        {
          icon: '📞',
          title: 'Call before you drive',
          body: 'Call your vet or a pet poison hotline with the dose from the calculator. They will tell you how urgent it is, and a clinic that knows you are coming can be ready.',
        },
        {
          icon: '📦',
          title: 'Bring the pack',
          body: 'The box shows the strength and whether the product also contains other drugs, as many cold and flu products do. Bring it, even if it is chewed.',
        },
        {
          icon: '🚫',
          title: 'Do not make your dog sick at home',
          body: 'Salt, mustard and fingers down the throat are dangerous, and hydrogen peroxide can burn a stomach that may already be irritated. Leave it to your vet unless they tell you otherwise.',
        },
        {
          icon: '💊',
          title: 'List your dog\'s medicines',
          body: 'Tell your vet about any anti-inflammatory, steroid or other medicine your dog takes. Combined with ibuprofen, they raise the risk of ulcers a lot.',
        },
        {
          icon: '🗓️',
          title: 'Keep watching for days',
          body: 'Ulcers and kidney damage can take a few days to show. Black tarry stools, vomiting, not eating, or drinking and peeing more or less than usual mean your dog needs to be seen again.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why ibuprofen is',
      headingAccent: 'riskier for dogs than for people',
      paragraphs: [
        'Ibuprofen is an NSAID, a non-steroidal anti-inflammatory drug. It eases pain by blocking prostaglandins, but prostaglandins also protect the stomach lining and keep blood flowing to the kidneys. Dogs are more sensitive to this than people, so the gap between a dose that helps and a dose that harms is small.',
        'Without that protection, stomach acid can cause ulcers that bleed or even perforate. At higher doses, reduced blood flow injures the kidneys, especially in a dog that is dehydrated, older or already has kidney disease. Very large doses also affect the brain.',
        'Vets do prescribe NSAIDs made for dogs, such as carprofen and meloxicam, at doses designed for them. Giving ibuprofen on top of one of those, or alongside a steroid such as prednisone, sharply raises the risk of ulcers.',
      ],
      bullets: [
        'Ibuprofen is sold as Advil, Motrin and many store brands, on its own or in cold and flu products.',
        'Naproxen (Aleve) is far more dangerous to dogs and is not covered by this calculator. Call your vet.',
        'Aspirin is a different drug with its own risks, and it is not covered here either.',
        'If your dog chewed a bottle, check the original count on the label and count what is left.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much ibuprofen is toxic to a dog?',
      answer:
        'Stomach irritation and ulcers are reported from about 25 mg of ibuprofen per kilo of body weight, acute kidney injury from about 175 mg/kg and seizures or coma from about 400 mg/kg. Doses over 600 mg/kg can be fatal. For a 22 lb (10 kg) dog, just over one standard 200 mg tablet reaches the ulcer level.',
    },
    {
      question: 'My dog ate one Advil. What should I do?',
      answer:
        'Call your vet. A single 200 mg tablet is about 25 mg/kg for an 18 lb (8 kg) dog, which is enough to risk stomach ulcers. Bigger dogs are at lower risk from one tablet, but older dogs, dogs with kidney disease and dogs on other anti-inflammatories can be harmed by less.',
    },
    {
      question: 'Can I give my dog ibuprofen for pain?',
      answer:
        'No. Ibuprofen has a narrow safety margin in dogs and can cause ulcers at doses that seem small. Your vet can prescribe an anti-inflammatory made for dogs, such as carprofen or meloxicam, at a safe dose for your dog\'s weight and health.',
    },
    {
      question: 'How long after eating ibuprofen will a dog show symptoms?',
      answer:
        'Vomiting and loss of appetite can start within a few hours. Ulcers, black tarry stools and kidney problems may take one to several days to appear. A dog that seems fine can still be developing an ulcer, so get advice straight away rather than waiting.',
    },
    {
      question: 'What will the vet do for ibuprofen poisoning?',
      answer:
        'If it was recent, your vet will usually make your dog vomit and give activated charcoal, sometimes more than once. Stomach protectants are often continued for days or weeks. Dogs at higher doses go on IV fluids to protect the kidneys, with blood tests to track kidney values, and severe cases may need seizure control and intensive care.',
    },
    {
      question: 'Is Aleve (naproxen) the same as ibuprofen?',
      answer:
        'No. Naproxen is far more dangerous to dogs. It stays in a dog\'s body much longer, and ulcers and kidney injury can happen at a fraction of the ibuprofen dose. This calculator does not cover it. If your dog ate naproxen, call your vet or a pet poison hotline now.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates the ibuprofen (Advil, Motrin) dose a dog has swallowed from the product strength and amount, and gives the risk to the stomach, kidneys and brain with next steps.',
}
