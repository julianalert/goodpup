import type { ToolContent } from '../_components/types'

export const content: ToolContent = {
  href: '/tools/dog-body-condition-score',
  metaTitle: 'Dog Body Condition Score Checker: Is My Dog Overweight?',
  metaDescription:
    'Score your dog from 1 to 9 on the body condition scale vets use. Five hands-on questions give the score, an estimated ideal weight and what to do next.',
  h1: 'Is my dog',
  h1Accent: 'too thin, too heavy or just right?',
  intro:
    'Put your hands on your dog and answer five quick questions. You will get a body condition score from 1 to 9, an estimated ideal weight and a clear next step.',
  micro: 'Based on the WSAVA 9-point scale · Takes about two minutes · Optional ideal weight estimate',
  proof: [
    { strong: '5 hands-on checks', text: 'ribs, waist, belly, back and bones' },
    { strong: '9-point scale', text: 'the one most vets use' },
    { strong: 'Ideal weight', text: 'estimated from the score' },
  ],
  sections: [
    {
      kind: 'steps',
      label: 'Scoring at home',
      heading: 'How to check your dog\'s',
      headingAccent: 'body condition',
      lead: 'You need your hands, good light and a dog that will stand still for a minute. A few treats help. Wet or very fluffy dogs are easier to score after a brush.',
      steps: [
        {
          title: 'Feel the ribs first',
          body: 'Stand behind your dog, put both hands flat on its sides and slide your fingertips over the chest. Compare what you feel with your own hand. Ribs that feel like the back of your hand are ideal. Ribs that feel like your knuckles are too thin. Ribs you can only find by pressing, as on your palm, are under too much fat.',
        },
        {
          title: 'Look down from above',
          body: 'Stand over your dog and look at the line from the last rib to the hips. A dog at a healthy weight has a gentle waist there. Straight sides mean extra weight, and sides that bulge out mean a lot of it.',
        },
        {
          title: 'Look from the side',
          body: 'Crouch down so your eyes are level with the belly. It should slope up from the bottom of the chest toward the back legs. A flat or hanging belly line is a sign of fat inside the abdomen.',
        },
        {
          title: 'Feel the back and tail base',
          body: 'Run a hand along the spine, over the hip bones and onto the top of the tail. You should feel the bones under a thin, smooth layer. Soft pads of fat at the base of the tail are one of the first places extra weight shows.',
        },
        {
          title: 'Step back and look',
          body: 'From a few steps away, check whether you can see ribs, the spine or the hip bones. On a short coat, a faint outline of the last rib or two is fine. More than that means your dog is too thin.',
        },
      ],
    },
    {
      kind: 'table',
      label: 'The 9-point scale',
      heading: 'Body condition scores',
      headingAccent: 'at a glance',
      lead: 'Vets score dogs from 1 to 9. Each point away from the ideal of 4 to 5 is roughly 10% of body weight.',
      columns: ['Score', 'Ribs', 'Shape', 'Compared with ideal'],
      rows: [
        ['1 · Severely underweight', 'Visible from a distance', 'Bones show all over, muscle loss', 'About 40% below'],
        ['2 · Very thin', 'Easy to see', 'Spine and hip bones show', 'About 30% below'],
        ['3 · Thin', 'Easy to feel, may show', 'Very deep waist and tuck', 'About 20% below'],
        ['4 · Ideal, lean', 'Easy to feel, thin cover', 'Waist easy to see', 'Ideal'],
        ['5 · Ideal', 'Felt without pressing', 'Waist and tuck visible', 'Ideal'],
        ['6 · Slightly overweight', 'Felt under a little fat', 'Waist faint', 'About 10% above'],
        ['7 · Overweight', 'Hard to find', 'Waist barely there, fat on back', 'About 20% above'],
        ['8 · Obese', 'Only with firm pressure, if at all', 'No waist, round belly', 'About 30% above'],
        ['9 · Severely obese', 'Cannot be felt', 'Belly sags, fat on neck and legs', '40% or more above'],
      ],
      note: 'Scale adapted from the WSAVA body condition chart. The percentages are a rule of thumb, not an exact measure, and are least reliable at the extremes.',
    },
    {
      kind: 'cards',
      label: 'What your score means',
      heading: 'Four zones,',
      headingAccent: 'four different plans',
      lead: 'The score tells you which way to move, and how carefully. These are the general steps for each zone.',
      cards: [
        {
          icon: '🩺',
          title: '1 to 3: too thin',
          body: 'See your vet before changing the food. Weight loss often has a medical cause, from worms to dental pain. Once your dog is cleared, increase food slowly and weigh it every week.',
          tone: 'red',
        },
        {
          icon: '✅',
          title: '4 to 5: ideal',
          body: 'Keep the portions, the walks and the treat habits you have. Recheck once a month, and again after any change in food, age or routine.',
        },
        {
          icon: '⚖️',
          title: '6 to 7: overweight',
          body: 'A steady loss of 1 to 2% of body weight a week is the goal. Measure every meal, count every treat and add a little more walking. Most dogs get there in a few months.',
          tone: 'amber',
        },
        {
          icon: '🚩',
          title: '8 to 9: obese',
          body: 'Make a plan with your vet. Dogs this heavy have a higher risk of arthritis, diabetes and breathing problems, and the diet needs to protect muscle while the fat comes off.',
          tone: 'red',
        },
      ],
    },
    {
      kind: 'list',
      label: 'Common mistakes',
      heading: 'What can throw off',
      headingAccent: 'your score',
      lead: 'The hand check is simple, but a few things fool almost everyone the first time.',
      items: [
        { icon: '🧶', title: 'Trusting your eyes on a fluffy dog', body: 'A thick coat can hide a lean dog or an overweight one. On long-haired breeds, base the score on what your hands feel, not on the outline.' },
        { icon: '🏋️', title: 'Mistaking muscle for fat', body: 'Athletic and working dogs can be heavy for their size and still lean. If you can feel the ribs easily and see a waist, the extra weight is muscle.' },
        { icon: '🐕', title: 'Comparing with other dogs', body: 'Many pet dogs are overweight, so a dog at a healthy weight can look thin next to them. Score against the chart, not the dog park.' },
        { icon: '🦴', title: 'Forgetting the breed\'s build', body: 'Greyhounds and Whippets often show their last ribs at a healthy weight. Deep-chested breeds have a naturally dramatic tuck. Use the ribs and the back as your main guide.' },
        { icon: '🎈', title: 'Calling every big belly fat', body: 'A round belly on a dog with easy-to-feel ribs and a bony back can be fluid, worms in a puppy, or a hormone problem such as Cushing\'s disease. That needs a vet, not a diet.' },
      ],
    },
    {
      kind: 'prose',
      label: 'Why it matters',
      heading: 'Why a score beats',
      headingAccent: 'the bathroom scale',
      paragraphs: [
        'A number on the scale only means something if you know what your dog should weigh. Breed charts give wide ranges, mixed breeds have none, and two dogs of the same weight can look completely different. The body condition score answers the real question: is there too much fat, too little or the right amount?',
        'It also catches change early. Most owners do not notice a dog getting heavier, because it happens slowly and they see the dog every day. A monthly hand check picks up a creeping waistline long before the collar gets tight.',
        'Keeping a dog lean pays off. In a lifelong study of Labrador Retrievers, the dogs fed to stay lean lived a median of almost two years longer than their littermates and needed treatment for arthritis later in life. Extra weight is linked to joint disease, diabetes, breathing trouble in flat-faced breeds and a higher risk during anesthesia.',
      ],
      bullets: [
        'Use the score with the Dog BMI Calculator for a second opinion based on height and weight.',
        'If your dog is above 5, the Dog Weight Loss Planner turns the score into a calorie target and a timeline.',
        'If the score is right but you want to check portions, the Dog Food Calculator works out daily calories and cups.',
      ],
    },
  ],
  faq: [
    {
      question: 'What is a healthy body condition score for a dog?',
      answer:
        'On the 9-point scale, 4 and 5 are ideal. At a 4 the ribs are easy to feel with a very thin layer over them and the waist is obvious. At a 5 the ribs are felt without pressing and the waist and tuck are visible but gentle. Scores of 1 to 3 are too thin and 6 to 9 are too heavy.',
    },
    {
      question: 'How can I tell if my dog is overweight?',
      answer:
        'Feel the ribs. If you have to press to find them, or cannot find them at all, your dog is carrying extra fat. Other signs are a waist you cannot see from above, a belly that does not tuck up from the side, and soft pads of fat at the base of the tail. Getting tired quickly on walks is often a late sign.',
    },
    {
      question: 'What is the difference between the 5-point and 9-point scales?',
      answer:
        'They describe the same thing in different steps. On the 5-point scale, 3 is ideal, 1 and 2 are thin, and 4 and 5 are heavy. On the 9-point scale, 4 and 5 are ideal. Roughly, each point on the 5-point scale equals two points on the 9-point scale. Most vets and the WSAVA chart use 9 points because it shows smaller changes.',
    },
    {
      question: 'How often should I check my dog\'s body condition?',
      answer:
        'Once a month is enough for most adult dogs. Check every 2 weeks while your dog is losing or gaining weight, and after any big change such as neutering, a new food, an injury that limits exercise, or the move into the senior years.',
    },
    {
      question: 'Why is my dog\'s belly big when I can feel its ribs?',
      answer:
        'A pot belly on an otherwise lean dog is not usually fat. In puppies it is often worms. In adult and older dogs it can be fluid in the abdomen, weak stomach muscles or a hormone condition such as Cushing\'s disease, which also causes heavy thirst and hair loss. Ask your vet to take a look.',
    },
    {
      question: 'Is body condition score more accurate than a dog BMI?',
      answer:
        'They measure different things. A dog BMI compares weight with height and works best as a quick screen. The body condition score looks at where fat actually sits, so it handles mixed breeds, muscular dogs and unusual builds better. Using both gives you a fuller picture, and your vet can add a muscle check on top.',
    },
  ],
  schemaDescription:
    'Free hands-on body condition score checker that rates a dog from 1 to 9 on the WSAVA scale from five questions and estimates its ideal weight.',
}
