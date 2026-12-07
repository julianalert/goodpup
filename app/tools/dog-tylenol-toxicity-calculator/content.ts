import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-tylenol-toxicity-calculator',
  metaTitle: 'Dog Ate Tylenol? Acetaminophen Toxicity Calculator for Dogs',
  metaDescription:
    'Your dog ate Tylenol or another acetaminophen product? Enter the strength, the amount and your dog\'s weight to see the dose in mg/kg, the risk and what to do.',
  eyebrow: '💊 Free emergency tool',
  h1: 'My dog ate Tylenol.',
  h1Accent: 'How dangerous is it?',
  intro:
    'Enter your dog\'s weight, the strength on the pack and how many tablets or how much liquid is missing. You will see the acetaminophen dose per kilo, the risk to the liver and blood, and what to do now.',
  micro: 'Based on published acetaminophen thresholds for dogs · Tablets or liquid · Not a substitute for your vet',
  emergency: true,
  proof: [
    { strong: '6 common strengths', text: 'plus any other tablet' },
    { strong: 'Dose in mg/kg', text: 'ready to read out to your vet' },
    { strong: '4 risk levels', text: 'for the liver and red blood cells' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Using the calculator',
      heading: 'Read the pack,',
      headingAccent: 'then count',
      lead: 'Everything you need is on the box and in the blister pack. Here is where to look.',
      steps: [
        {
          title: 'Find the strength',
          body: 'The strength is printed on the front of the box, usually in mg per tablet or caplet. Children\'s liquids show mg per 5 ml. Acetaminophen is sold as Tylenol and many store brands, and is called paracetamol outside the US.',
        },
        {
          title: 'Check for other active ingredients',
          body: 'Cold, flu, sinus and "PM" products mix acetaminophen with other drugs. Decongestants such as phenylephrine can be dangerous to dogs too. Read the Drug Facts panel and tell your vet everything listed under active ingredients.',
        },
        {
          title: 'Count what is missing',
          body: 'Count the empty blister spaces, or compare what is left in the bottle with the count on the label. If you cannot be sure, assume the highest number your dog could have taken.',
        },
        {
          title: 'Enter your dog\'s weight',
          body: 'Use the weight from your last vet visit if you know it. A rough figure is fine. Being 10% out changes the dose by about 10%, so do not let this step hold you up.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Tablets to danger',
      heading: 'How many tablets reach',
      headingAccent: 'the danger levels',
      lead: 'This is how much of each common product it takes for a 22 lb (10 kg) dog to reach the levels linked to liver damage and to red blood cell damage. Smaller dogs reach them with less.',
      columns: ['Product', 'Strength', 'Liver damage, 22 lb dog', 'Red cell damage, 22 lb dog'],
      rows: [
        ['Children\'s chewable', '80 mg', '12½ tablets', '25 tablets'],
        ['Junior strength', '160 mg', 'Just over 6 tablets', '12½ tablets'],
        ['Regular strength', '325 mg', 'Just over 3 tablets', 'Just over 6 tablets'],
        ['Extra strength', '500 mg', '2 tablets', '4 tablets'],
        ['8 HR or Arthritis', '650 mg', 'About 1½ tablets', 'Just over 3 tablets'],
        ['Infants\' or children\'s liquid', '160 mg per 5 ml', 'About 31 ml (6 teaspoons)', 'About 63 ml (12½ teaspoons)'],
      ],
      note: 'Uses about 100 mg/kg for liver damage and about 200 mg/kg for red blood cell damage in dogs (Merck Veterinary Manual). Individual dogs vary, so do not treat these as safe amounts.',
    },
    {
      kind: 'cards',
      label: 'Reading the result',
      heading: 'What each dose level',
      headingAccent: 'means for your dog',
      lead: 'Vets judge acetaminophen poisoning by milligrams per kilo of body weight. These are the levels the calculator uses.',
      cards: [
        {
          icon: '🟢',
          title: 'Under 50 mg/kg: low',
          body: 'Below the level linked to liver damage. Call your vet for advice anyway, since dogs vary and the count is often uncertain.',
        },
        {
          icon: '🟠',
          title: '50 to 100 mg/kg: moderate',
          body: 'Getting close to the liver damage level. Your vet may make your dog vomit and give activated charcoal to stop more being absorbed.',
          tone: 'amber',
        },
        {
          icon: '🔴',
          title: '100 to 200 mg/kg: high',
          body: 'Liver injury is possible. Your dog needs treatment now, often with the antidote N-acetylcysteine, and liver blood tests over the next few days.',
          tone: 'red',
        },
        {
          icon: '🚨',
          title: 'Over 200 mg/kg: critical',
          body: 'Red blood cells can be damaged so they cannot carry oxygen, on top of the risk to the liver. This is an emergency that needs hospital care straight away.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Warning signs',
      heading: 'Signs of acetaminophen',
      headingAccent: 'poisoning in dogs',
      lead: 'Some signs show within hours, others a day or more later. Any of these after your dog got into acetaminophen means it needs a vet now.',
      items: [
        {
          icon: '🟤',
          title: 'Brown or muddy gums',
          body: 'Damaged red blood cells cannot carry oxygen properly, which turns the gums a brownish, muddy color. Compare them with your own gums if you are unsure.',
        },
        {
          icon: '💨',
          title: 'Fast or labored breathing',
          body: 'A dog short of oxygen breathes fast or with effort, and may seem weak or reluctant to move.',
        },
        {
          icon: '🐾',
          title: 'Swollen face or paws',
          body: 'Puffiness of the face, lips, neck or paws is a typical sign of acetaminophen poisoning and should never be put down to an allergy without a vet check.',
        },
        {
          icon: '🤮',
          title: 'Vomiting and drooling',
          body: 'Often among the first signs. Not eating, belly pain and dullness can follow.',
        },
        {
          icon: '💛',
          title: 'Yellow gums or eyes',
          body: 'A yellow tinge 24 to 72 hours after eating means the liver is struggling. Your dog needs urgent care even if it seemed fine at first.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why a common painkiller',
      headingAccent: 'can poison a dog',
      paragraphs: [
        'The liver turns most acetaminophen into harmless compounds. A small part becomes a toxic byproduct, which the liver neutralizes with a protective molecule called glutathione. Dogs handle acetaminophen less efficiently than people, so a large dose can use up their glutathione. The toxic byproduct then starts to damage liver cells and red blood cells.',
        'The antidote, N-acetylcysteine, works by helping the body rebuild its glutathione. It is most effective when started early, which is why vets want to see dogs before signs appear rather than after.',
        'Vets do occasionally prescribe acetaminophen for dogs, at a carefully calculated dose. Never give it without that advice. And never give it to a cat: cats lack the liver pathway that handles it, and even part of a tablet can kill one. This calculator is for dogs only.',
      ],
      bullets: [
        'Acetaminophen and paracetamol are the same drug, sold as Tylenol and many store brands.',
        'Many cold, flu, sinus, sleep and headache products contain it alongside other drugs.',
        'Some prescription painkillers combine acetaminophen with an opioid such as hydrocodone or oxycodone. Tell your vet if that is what your dog found.',
        'Ibuprofen and naproxen are different drugs with different risks. Use our ibuprofen calculator for Advil or Motrin.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much Tylenol is toxic to a dog?',
      answer:
        'In dogs, liver damage is reported from about 100 mg of acetaminophen per kilo of body weight, and red blood cell damage from about 200 mg/kg. For a 22 lb (10 kg) dog, that is about three and about six regular-strength 325 mg tablets. Smaller dogs reach these levels with less, and individual dogs vary.',
    },
    {
      question: 'Can I give my dog Tylenol for pain?',
      answer:
        'Only if your vet prescribes it and works out the dose. Vets occasionally use acetaminophen in dogs, but the margin for error is small and it is not suitable for every dog. Never guess a dose from a human pack. Ask your vet about pain relief made for dogs.',
    },
    {
      question: 'How long after eating Tylenol will a dog show symptoms?',
      answer:
        'Signs of red blood cell damage, such as brown gums, fast breathing and a swollen face, can appear within hours of a large dose. Liver damage takes longer: yellow gums or eyes, vomiting and weakness tend to show 24 to 72 hours later. Treatment works best before any of this starts.',
    },
    {
      question: 'What will the vet do for acetaminophen poisoning?',
      answer:
        'If your dog ate it recently, the vet will usually make it vomit and give activated charcoal. The antidote, N-acetylcysteine, is given by drip or by mouth, often with other medicines that protect the liver and red blood cells. Dogs with breathing trouble may need oxygen, and blood tests over the next few days check the liver.',
    },
    {
      question: 'Is Tylenol more dangerous for cats than dogs?',
      answer:
        'Much more. Cats cannot break acetaminophen down properly, and a fraction of a regular tablet can be fatal. This calculator is for dogs only. If your cat has swallowed any acetaminophen at all, call your vet immediately.',
    },
    {
      question: 'My dog ate a cold and flu tablet. Is acetaminophen the only worry?',
      answer:
        'No. Cold, flu and sinus products often add a decongestant such as phenylephrine or pseudoephedrine, an antihistamine or a cough suppressant. Decongestants in particular can cause a racing heart, high blood pressure and agitation in dogs. Read every active ingredient on the box to your vet.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates the acetaminophen (Tylenol, paracetamol) dose a dog has swallowed from the product strength and amount, and gives the risk to the liver and red blood cells with next steps.',
}
