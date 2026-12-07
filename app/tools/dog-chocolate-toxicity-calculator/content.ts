import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-chocolate-toxicity-calculator',
  metaTitle: 'Dog Chocolate Toxicity Calculator: How Much Is Too Much?',
  metaDescription:
    'My dog ate chocolate: enter the type, amount and your dog\'s weight to see the theobromine dose, the risk level and exactly what to do next.',
  eyebrow: '🍫 Free emergency tool',
  h1: 'My dog ate chocolate.',
  h1Accent: 'How bad is it?',
  intro:
    'Enter your dog\'s weight, the kind of chocolate and how much was eaten. You will see the toxic dose per kilo, how serious it is, and what to do in the next hour.',
  micro: 'Based on published methylxanthine thresholds · Works in lb, kg, oz and g · Not a substitute for your vet',
  emergency: true,
  proof: [
    { strong: '8 chocolate types', text: 'from white to cocoa powder' },
    { strong: 'Dose in mg/kg', text: 'the number your vet will ask for' },
    { strong: '5 risk levels', text: 'with next steps for each' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Using the calculator',
      heading: 'Three numbers,',
      headingAccent: 'one clear answer',
      lead: 'The result is only as good as what you put in. Here is how to get each number right when you are in a hurry.',
      steps: [
        {
          title: 'Your dog\'s weight',
          body: 'Use the weight from your last vet visit if you know it. If not, a rough figure is fine: weigh yourself holding your dog on a bathroom scale, then subtract your own weight. Being 10% out changes the dose by about 10%, so do not let this step hold you up.',
        },
        {
          title: 'The type of chocolate',
          body: 'Darker means more dangerous. Look for the cacao percentage on the wrapper. Baking chocolate and cocoa powder are by far the strongest, while white chocolate contains almost none of the toxic compounds. For mixed treats like brownies, pick the closest match and treat the result as an estimate.',
        },
        {
          title: 'The amount eaten',
          body: 'Start from the weight printed on the packet and subtract what is left. If you are not sure, assume the most your dog could have eaten. Vets would rather treat a dose that turns out smaller than miss one that was bigger.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'Chocolate by strength',
      heading: 'How much theobromine is in',
      headingAccent: 'each kind of chocolate',
      lead: 'Theobromine and caffeine are the two compounds that poison dogs. This is how much of them each chocolate holds, and how little it takes for a 22 lb (10 kg) dog to show signs.',
      columns: ['Chocolate', 'Per ounce', 'Per 100 g', 'Signs in a 22 lb dog from'],
      rows: [
        ['White chocolate', 'Trace', 'Trace', 'Not a poisoning risk'],
        ['Milk chocolate', '64 mg', '225 mg', '3.1 oz (89 g)'],
        ['Semi-sweet / dark 45–59%', '152 mg', '536 mg', '1.3 oz (37 g)'],
        ['Dark 60–69%', '204 mg', '718 mg', '1 oz (28 g)'],
        ['Dark 70–85%', '250 mg', '882 mg', '0.8 oz (23 g)'],
        ['Unsweetened baking chocolate', '391 mg', '1,378 mg', '0.5 oz (15 g)'],
        ['Cocoa powder', '648 mg', '2,287 mg', '0.3 oz (9 g)'],
      ],
      note: 'Average values from USDA FoodData Central. Individual products vary, sometimes by a lot. "Signs from" uses the 20 mg/kg level where mild signs usually begin.',
    },
    {
      kind: 'cards',
      label: 'Reading the result',
      heading: 'What each dose level',
      headingAccent: 'means for your dog',
      lead: 'Vets judge chocolate poisoning by the dose of theobromine and caffeine per kilo of body weight. These are the levels the calculator uses.',
      cards: [
        {
          icon: '🟢',
          title: 'Under 20 mg/kg: low risk',
          body: 'Serious poisoning is unlikely. Some dogs vomit or get diarrhea from the fat and sugar. Call your vet for advice if the dose is near the top of this range or your dog has heart problems.',
        },
        {
          icon: '🟠',
          title: '20 to 40 mg/kg: mild to moderate',
          body: 'Expect vomiting, diarrhea, heavy thirst, panting and restlessness. This is the range where vets usually make the dog vomit and give activated charcoal to stop more being absorbed.',
          tone: 'amber',
        },
        {
          icon: '🔴',
          title: '40 to 60 mg/kg: severe',
          body: 'The heart is affected: fast or irregular heartbeat, high blood pressure, muscle tremors and a very agitated dog. Your dog needs to be seen by a vet straight away.',
          tone: 'red',
        },
        {
          icon: '🚨',
          title: 'Over 60 mg/kg: life-threatening',
          body: 'Seizures, collapse and dangerous heart rhythms become possible. This is an emergency. Most dogs still recover with fast hospital treatment, which is why speed matters.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'The next hour',
      heading: 'What to do if your dog',
      headingAccent: 'ate chocolate',
      items: [
        {
          icon: '📞',
          title: 'Call before you drive',
          body: 'Call your vet or a pet poison hotline with the dose from the calculator. They will tell you whether to come in, and a clinic that knows you are coming can be ready.',
        },
        {
          icon: '🧾',
          title: 'Keep the wrapper',
          body: 'The packaging shows the cacao percentage, the weight and any other dangerous ingredients such as raisins, macadamia nuts or xylitol. Bring it with you.',
        },
        {
          icon: '🚫',
          title: 'Do not make your dog sick at home',
          body: 'Salt, mustard and fingers down the throat are dangerous. Hydrogen peroxide can burn the stomach lining and should only be used if a vet tells you to and explains the dose.',
        },
        {
          icon: '⏱️',
          title: 'Write down the time',
          body: 'Vets can usually bring the chocolate back up within the first one to two hours. After that, other treatments are used, so the time of eating changes the plan.',
        },
        {
          icon: '👀',
          title: 'Watch for 72 hours',
          body: 'Theobromine lingers in dogs for days. Restlessness, a racing heart, drinking and peeing a lot, vomiting or trembling at any point mean your dog needs to be seen.',
        },
      ],
    },
    {
      kind: 'prose',
      label: 'The science',
      heading: 'Why chocolate is',
      headingAccent: 'so dangerous for dogs',
      paragraphs: [
        'Chocolate contains theobromine and a smaller amount of caffeine. Both stimulate the heart and nervous system. People clear them in a few hours, but dogs break theobromine down very slowly: about half of a dose is still in the body after 17 hours. The compound also gets reabsorbed from the bladder, so it keeps working for days.',
        'That is why a piece of chocolate that would do nothing to you can make a dog seriously ill, and why the dog\'s size matters so much. The same 2 oz bar of dark chocolate is a mild risk for a Labrador and an emergency for a Chihuahua.',
        'The toxic compounds are not the only problem. Rich chocolate desserts are high in fat, which can trigger pancreatitis a day or two later. Foil and plastic wrappers can block the gut. And many chocolate products contain other ingredients that are dangerous in their own right.',
      ],
      bullets: [
        'Sugar-free chocolate and some protein bars contain xylitol, which can crash blood sugar within 30 minutes.',
        'Fruit-and-nut bars and some cookies contain raisins, which can damage the kidneys.',
        'Macadamia nuts in cookies or chocolates cause weakness and wobbly back legs.',
        'Chocolate-covered coffee beans add a large dose of caffeine on top of the theobromine.',
      ],
    },
  ],
  faq: [
    {
      question: 'How much chocolate can kill a dog?',
      answer:
        'The lethal dose of theobromine in dogs is generally reported at 100 to 200 mg per kilo, and seizures and heart rhythm problems can start from around 60 mg/kg. For a 22 lb (10 kg) dog, 60 mg/kg is roughly 9 oz of milk chocolate or 2.4 oz of 70% dark chocolate. Deaths are rare because most dogs get treatment in time, which is why calling your vet early matters more than any number.',
    },
    {
      question: 'My dog ate chocolate but seems fine. Should I still call the vet?',
      answer:
        'Yes, if the calculator shows 20 mg/kg or more. Signs of chocolate poisoning usually appear 6 to 12 hours after eating, long after the window in which a vet can make your dog vomit it back up. A dog that seems fine at one hour can be very unwell by evening.',
    },
    {
      question: 'Is white chocolate safe for dogs?',
      answer:
        'White chocolate contains almost no theobromine, so it will not cause chocolate poisoning. It is still very high in fat and sugar, so a large amount can cause vomiting, diarrhea or pancreatitis. Check the label too: some white chocolate treats contain macadamia nuts or raisins.',
    },
    {
      question: 'How long after eating chocolate will a dog show symptoms?',
      answer:
        'Usually within 6 to 12 hours, sometimes sooner with cocoa powder or very dark chocolate. Because dogs clear theobromine so slowly, symptoms can last up to 72 hours. Early signs are vomiting, thirst, restlessness and panting; later signs include a racing heart, tremors and seizures.',
    },
    {
      question: 'What will the vet do for chocolate poisoning?',
      answer:
        'If your dog ate the chocolate recently, the vet will usually give an injection to make it vomit, then activated charcoal to soak up what is left in the gut. Dogs with signs may need a drip, heart monitoring, medicine to slow the heart or stop tremors, and frequent walks to empty the bladder, since theobromine can be reabsorbed from urine.',
    },
    {
      question: 'Can a small amount of chocolate hurt a big dog?',
      answer:
        'A small amount of milk chocolate is unlikely to poison a large dog. A 70 lb Labrador would need to eat around 10 oz of milk chocolate to reach the level where signs start. Small amounts of baking chocolate or cocoa powder are a different story, so always check the type, not just the amount.',
    },
  ],
  schemaDescription:
    'Free calculator that estimates the theobromine and caffeine dose a dog has eaten from the type and amount of chocolate and the dog\'s weight, and gives the risk level and next steps.',
}
