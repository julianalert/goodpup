'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Field, TextInput, Pill } from '../_components/ui'
import c from './Calculator.module.css'

// A plain-language reference written for this page. Severity and timing follow
// the Merck Veterinary Manual and ASPCA Animal Poison Control guidance, and lean
// cautious where dogs vary. Amounts are rough guides, not dosing advice.

type Severity = 'severe' | 'moderate' | 'mild'
type Act = 'now' | 'today' | 'watch'
type CalcKey = 'chocolate' | 'xylitol' | 'grapes' | 'onion' | 'garlic' | 'macadamia' | 'caffeine' | 'tylenol' | 'ibuprofen' | 'peanutButter'

type Food = {
  name: string
  /** Other names and common foods it hides in; searched and shown under the name */
  also: string
  severity: Severity
  why: string
  signs: string
  amount: string
  act: Act
  /** Replaces the default "what to do" line for this urgency */
  todo?: string
  calc?: CalcKey
}

const CALCS: Record<CalcKey, { href: string; label: string }> = {
  chocolate: { href: '/tools/dog-chocolate-toxicity-calculator', label: 'Check the dose with the chocolate calculator' },
  xylitol: { href: '/tools/dog-xylitol-toxicity-calculator', label: 'Check the dose with the xylitol calculator' },
  grapes: { href: '/tools/dog-grape-raisin-toxicity-calculator', label: 'Use the grape and raisin checker' },
  onion: { href: '/tools/dog-onion-toxicity-calculator', label: 'Check the dose with the onion calculator' },
  garlic: { href: '/tools/dog-garlic-toxicity-calculator', label: 'Check the dose with the garlic calculator' },
  macadamia: { href: '/tools/dog-macadamia-nut-toxicity-calculator', label: 'Check the dose with the macadamia calculator' },
  caffeine: { href: '/tools/dog-caffeine-toxicity-calculator', label: 'Check the dose with the caffeine calculator' },
  tylenol: { href: '/tools/dog-tylenol-toxicity-calculator', label: 'Check the dose with the Tylenol calculator' },
  ibuprofen: { href: '/tools/dog-ibuprofen-toxicity-calculator', label: 'Check the dose with the ibuprofen calculator' },
  peanutButter: { href: '/tools/peanut-butter-safety-checker', label: 'Check a jar with the peanut butter checker' },
}

const SEVERITY: Record<Severity, { label: string; tone?: 'red' | 'amber' | 'green'; className: string }> = {
  severe: { label: 'Deadly or severe', tone: 'red', className: c.itemSevere },
  moderate: { label: 'Moderate', tone: 'amber', className: c.itemModerate },
  mild: { label: 'Mild or caution', className: c.itemMild },
}

const ACT: Record<Act, { label: string; className: string; todo: string }> = {
  now: { label: 'Emergency: act now', className: c.actNow, todo: 'Call your vet, an emergency clinic or a pet poison hotline now, even if your dog seems fine.' },
  today: { label: 'Call your vet today', className: c.actToday, todo: 'Call your vet today for advice, and go in sooner if signs appear.' },
  watch: { label: 'Watch at home', className: c.actWatch, todo: 'Call your vet if vomiting or diarrhea lasts more than a day or your dog seems unwell.' },
}

const FOODS: Food[] = [
  // Deadly or severe
  {
    name: 'Chocolate',
    also: 'cocoa powder, baking chocolate, dark chocolate, brownies, chocolate chips, cocoa bean mulch',
    severity: 'severe',
    why: 'Contains theobromine and caffeine, which dogs clear very slowly. The darker the chocolate, the more it holds.',
    signs: 'Vomiting, thirst, restlessness, a racing heart, tremors and seizures, usually within 6 to 12 hours.',
    amount: 'Depends on the type. A square or two of baking chocolate can poison a small dog, while a bite of milk chocolate rarely harms a large one.',
    act: 'now',
    calc: 'chocolate',
  },
  {
    name: 'Xylitol (birch sugar)',
    also: 'E967, wood sugar, sugar-free candy, sugar-free baking, protein bars, keto snacks, some toothpastes',
    severity: 'severe',
    why: 'Triggers a surge of insulin in dogs that crashes blood sugar. Larger doses damage the liver.',
    signs: 'Vomiting, weakness, wobbliness, collapse and seizures, often within an hour. Liver failure can follow over 1 to 3 days.',
    amount: 'Very little. About 0.1 g per kilo can drop blood sugar, which can be one or two pieces of some gums for a small dog.',
    act: 'now',
    calc: 'xylitol',
  },
  {
    name: 'Sugar-free gum and mints',
    also: 'chewing gum, breath mints, nicotine gum, xylitol',
    severity: 'severe',
    why: 'Most sugar-free gum and many mints are sweetened with xylitol. A wad of gum can also clump in the stomach.',
    signs: 'Vomiting, weakness, wobbliness, collapse or seizures, often within an hour.',
    amount: 'Xylitol per piece varies a lot between products. One or two pieces can be enough for a small dog.',
    act: 'now',
    calc: 'xylitol',
  },
  {
    name: 'Peanut butter with xylitol',
    also: 'nut butter, sugar-free peanut butter, keto spreads, birch sugar',
    severity: 'severe',
    why: 'A few nut butters are sweetened with xylitol, sometimes listed only as birch sugar. Plain peanut butter is fine.',
    signs: 'Vomiting, weakness, wobbliness, collapse or seizures, often within an hour.',
    amount: 'Any amount of a spread that contains xylitol is worth a call. Read the label before sharing a new jar.',
    act: 'now',
    calc: 'peanutButter',
  },
  {
    name: 'Grapes, raisins, currants and sultanas',
    also: 'raisin bread, fruitcake, trail mix, raisin cereal, cinnamon raisin bagels, hot cross buns',
    severity: 'severe',
    why: 'Can cause sudden kidney failure. The cause is still not fully understood, and dogs vary a lot in how they react.',
    signs: 'Vomiting within hours, then tiredness, no appetite and less or no urine over 1 to 3 days.',
    amount: 'No known safe amount. Some dogs have been badly affected by a small handful, so treat any amount as serious.',
    act: 'now',
    calc: 'grapes',
  },
  {
    name: 'Onions and onion powder',
    also: 'onion rings, gravy, stuffing, soup, pizza, baby food, dried minced onion',
    severity: 'severe',
    why: 'Sulfur compounds damage red blood cells and can cause anemia. Cooking does not help, and powder is concentrated.',
    signs: 'Vomiting on the first day, then weakness, pale gums, fast breathing and red or brown urine 1 to 5 days later.',
    amount: 'Problems are seen consistently from about 0.5% of body weight at once: roughly 1.6 oz of onion for a 20 lb dog. Small daily amounts add up.',
    act: 'today',
    todo: 'Call your vet today, or now if it was a large amount. Do not wait for signs: they are delayed.',
    calc: 'onion',
  },
  {
    name: 'Garlic',
    also: 'garlic powder, garlic salt, garlic bread, garlic supplements, aioli, garlic for fleas',
    severity: 'severe',
    why: 'Damages red blood cells in the same way as onion, and is commonly described as 3 to 5 times as strong.',
    signs: 'Vomiting on the first day, then weakness, pale gums, fast breathing and red or brown urine 1 to 5 days later.',
    amount: 'Worth a call from about 1 g per kilo, which is roughly two cloves for a 20 lb dog. Daily supplements add up.',
    act: 'today',
    todo: 'Call your vet today, or now if it was a large amount. Do not wait for signs: they are delayed.',
    calc: 'garlic',
  },
  {
    name: 'Leeks, chives, shallots and scallions',
    also: 'green onions, spring onions, ramps, onion family',
    severity: 'severe',
    why: 'Members of the onion family, with the same compounds that damage red blood cells.',
    signs: 'Vomiting, then weakness, pale gums, fast breathing and red or brown urine 1 to 5 days later.',
    amount: 'Treat them like onion by weight. A garnish is unlikely to matter; a bunch eaten by a small dog can.',
    act: 'today',
    calc: 'onion',
  },
  {
    name: 'Coffee, grounds and coffee beans',
    also: 'espresso, cold brew, coffee pods, chocolate-covered coffee beans, caffeine',
    severity: 'severe',
    why: 'Caffeine overstimulates the heart and nervous system. Grounds and beans are far more concentrated than a cup of coffee.',
    signs: 'Restlessness, panting, vomiting, a racing heart, tremors and seizures, usually within 1 to 2 hours.',
    amount: 'A few laps of brewed coffee rarely matter for a big dog. Spoonfuls of grounds, a handful of beans or a pod can poison a small one.',
    act: 'now',
    calc: 'caffeine',
  },
  {
    name: 'Energy drinks, caffeine pills and pre-workout',
    also: 'caffeine tablets, energy shots, diet pills, guarana, pre-workout powder',
    severity: 'severe',
    why: 'Highly concentrated caffeine. A single caffeine pill can hold as much as two cups of coffee.',
    signs: 'Restlessness, panting, vomiting, a racing heart, tremors and seizures, usually within 1 to 2 hours.',
    amount: 'One caffeine pill can be dangerous for a small dog. Pre-workout powders are among the strongest sources.',
    act: 'now',
    calc: 'caffeine',
  },
  {
    name: 'Alcohol',
    also: 'beer, wine, spirits, cocktails, eggnog, cream liqueur, vanilla extract',
    severity: 'severe',
    why: 'Dogs are far more sensitive to alcohol than people. It lowers blood sugar, body temperature and breathing rate.',
    signs: 'Wobbliness, vomiting, drowsiness, slow breathing and collapse, usually within an hour.',
    amount: 'A few laps of a strong drink can affect a small dog. Sweet, creamy drinks are the most tempting to dogs.',
    act: 'now',
  },
  {
    name: 'Raw bread or pizza dough',
    also: 'yeast dough, rising dough, sourdough starter, rolls, dry yeast',
    severity: 'severe',
    why: 'Raw dough keeps rising in the warm stomach, stretching it, while the yeast makes alcohol.',
    signs: 'A swollen belly, retching without bringing anything up, wobbliness, weakness and collapse.',
    amount: 'Any amount that is a mouthful or more for your dog is a problem. Baked bread is not toxic.',
    act: 'now',
  },
  {
    name: 'Hops',
    also: 'home brewing, spent hops, beer making, hop pellets',
    severity: 'severe',
    why: 'Can trigger a dangerous rise in body temperature. Greyhounds and some retrievers appear more sensitive.',
    signs: 'Heavy panting, restlessness, a very high temperature and a racing heart, within hours.',
    amount: 'Even small amounts of fresh, dried or spent hops can be dangerous. Treat any amount as an emergency.',
    act: 'now',
  },
  {
    name: 'Corn cobs',
    also: 'corn on the cob, cob pieces, barbecue leftovers',
    severity: 'severe',
    why: 'Cobs do not break down in the gut and are a common cause of blockages that need surgery.',
    signs: 'Repeated vomiting, not eating, straining to poop and a sore belly. Can take 1 to 3 days or more to show.',
    amount: 'One cob, or a large piece of one, can block a medium or large dog. Corn kernels off the cob are fine.',
    act: 'today',
    todo: 'Call your vet today, even if your dog seems fine. Do not make it vomit: the cob can get stuck on the way up.',
  },
  {
    name: 'Salt, salt dough and play dough',
    also: 'homemade play dough, salt dough ornaments, rock salt, table salt, de-icing salt',
    severity: 'severe',
    why: 'Too much salt upsets the balance of water in the body and the brain (salt poisoning). Homemade doughs are packed with salt.',
    signs: 'Vomiting, extreme thirst, wobbliness, tremors and seizures, within a few hours.',
    amount: 'About 2 to 4 g of salt per kilo can be serious. A tablespoon of salt can be life-threatening for a 10 lb dog.',
    act: 'now',
  },
  {
    name: 'Moldy food, compost and trash',
    also: 'garbage, moldy bread, moldy cheese, rotting fruit, compost heap, spoiled leftovers',
    severity: 'severe',
    why: 'Molds can produce toxins that cause tremors and seizures.',
    signs: 'Vomiting, agitation, panting, tremors, a high temperature and seizures, from 30 minutes to several hours after eating.',
    amount: 'Any amount of visibly moldy food or compost can cause signs. Small dogs are affected fastest.',
    act: 'now',
  },
  {
    name: 'Wild mushrooms',
    also: 'toadstools, lawn mushrooms, foraged mushrooms, death cap',
    severity: 'severe',
    why: 'Some species destroy the liver or kidneys, others affect the nervous system. Most cannot be told apart by sight.',
    signs: 'Vomiting, diarrhea, drooling, wobbliness, tremors or seizures. With the most dangerous types, a dog can seem to improve before liver failure sets in a day or two later.',
    amount: 'One bite can be dangerous. Plain store-bought mushrooms are fine.',
    act: 'now',
    todo: 'Go to a vet now. Take a photo of where it grew and bring a sample in a paper bag.',
  },
  {
    name: 'Raw salmon and trout (Pacific Northwest)',
    also: 'steelhead, raw fish, salmon poisoning disease, fishing trips',
    severity: 'severe',
    why: 'Raw fish from Pacific Northwest rivers and streams can carry a parasite infected with a bacterium that causes salmon poisoning disease.',
    signs: 'Vomiting, bloody diarrhea, fever, not eating and swollen glands, usually about a week after eating. Often fatal without treatment.',
    amount: 'One raw or undercooked fish can be enough. Thorough cooking kills the parasite.',
    act: 'today',
    todo: 'Call your vet today and mention the raw fish. Treatment works well when started early.',
  },
  {
    name: 'Black walnuts and moldy nuts',
    also: 'walnut hulls, moldy walnuts, moldy pecans, fallen nuts in the yard',
    severity: 'severe',
    why: 'Molds on fallen nuts and black walnut hulls can produce toxins that cause tremors and seizures.',
    signs: 'Vomiting, panting, tremors and seizures, from 30 minutes to a few hours after eating.',
    amount: 'Any moldy nuts or hulls can cause signs. Fresh shelled walnuts are not toxic, though they are fatty.',
    act: 'now',
  },
  {
    name: 'Trail mix and fruit-and-nut bars',
    also: 'granola, muesli, energy bites, fruitcake, mixed nuts and raisins',
    severity: 'severe',
    why: 'Often combines raisins, macadamia nuts and chocolate in one handful.',
    signs: 'Depends on the mix: vomiting, weakness, restlessness, or signs of kidney trouble over the next few days.',
    amount: 'Check the label. Any mix with raisins in it should be treated as serious.',
    act: 'now',
    calc: 'grapes',
  },
  {
    name: 'Cannabis edibles',
    also: 'marijuana, THC gummies, pot brownies, weed, cannabis butter',
    severity: 'severe',
    why: 'THC affects dogs strongly, and edibles often also contain chocolate or xylitol.',
    signs: 'Wobbliness, dribbling urine, dilated pupils, jumpiness at sounds, a slow heart rate and low body temperature, within 30 minutes to a few hours.',
    amount: 'Any edible is worth a call. Concentrated oils and butters cause the most severe signs.',
    act: 'now',
    todo: 'Call a vet now and be open about what your dog ate. Vets ask so they can treat your dog safely.',
  },
  {
    name: 'Nicotine: cigarettes, gum, pouches and vapes',
    also: 'cigarette butts, cigars, chewing tobacco, nicotine patches, e-liquid, vape pods',
    severity: 'severe',
    why: 'Nicotine overstimulates the nervous system and heart. Vape liquid is highly concentrated, and nicotine gum can also contain xylitol.',
    signs: 'Drooling, vomiting, agitation, a fast heartbeat and tremors, then weakness and seizures, often within an hour.',
    amount: 'A single cigarette can make a small dog sick. One vape pod can be life-threatening.',
    act: 'now',
  },
  {
    name: 'Acetaminophen (Tylenol)',
    also: 'paracetamol, cold and flu tablets, pain relievers',
    severity: 'severe',
    why: 'Damages the liver and stops red blood cells from carrying oxygen properly.',
    signs: 'Brown or gray gums, fast breathing, a swollen face or paws, vomiting, dark urine and later yellow eyes.',
    amount: 'A single extra-strength tablet can be dangerous for a small dog. Never give it as a painkiller.',
    act: 'now',
    calc: 'tylenol',
  },
  {
    name: 'Ibuprofen and naproxen',
    also: 'Advil, Motrin, Aleve, anti-inflammatories, NSAIDs, pain relievers',
    severity: 'severe',
    why: 'Cause stomach ulcers and kidney damage in dogs. Naproxen lasts much longer in dogs than in people.',
    signs: 'Vomiting (sometimes with blood), black tarry stool, not eating, belly pain and more thirst. Seizures at very high doses.',
    amount: 'One 200 mg ibuprofen tablet can cause stomach problems in a 10 lb dog. A single naproxen tablet can harm a medium-sized dog.',
    act: 'now',
    calc: 'ibuprofen',
  },
  {
    name: 'Vitamin D supplements',
    also: 'vitamin D3, cholecalciferol, high-strength capsules, gummy vitamins',
    severity: 'severe',
    why: 'High doses raise blood calcium to dangerous levels and can cause kidney failure.',
    signs: 'Vomiting, weakness, drinking and peeing more, and no appetite, usually 12 to 36 hours after eating.',
    amount: 'High-strength capsules are the main worry. A bottle chewed open by a small dog is an emergency.',
    act: 'now',
  },

  // Moderate
  {
    name: 'Macadamia nuts',
    also: 'macadamia cookies, chocolate-covered macadamias, trail mix',
    severity: 'moderate',
    why: 'Cause weakness and wobbly back legs in dogs. Exactly why is still unknown.',
    signs: 'Weakness (especially the back legs), wobbliness, vomiting, tremors and fever within about 12 hours. Most dogs recover in 1 to 2 days.',
    amount: 'Signs from about 2.4 g per kilo, roughly one nut for every 2 lb your dog weighs.',
    act: 'today',
    calc: 'macadamia',
  },
  {
    name: 'Tea and tea bags',
    also: 'black tea, green tea, matcha, iced tea, loose-leaf tea, caffeine',
    severity: 'moderate',
    why: 'Contains caffeine. Dry leaves and bags hold much more than a brewed cup, and bags can block the gut.',
    signs: 'Restlessness, vomiting, a fast heartbeat and, in larger amounts, tremors.',
    amount: 'A few laps of tea are unlikely to matter. Several tea bags or a pouch of loose tea can, especially for a small dog.',
    act: 'today',
    calc: 'caffeine',
  },
  {
    name: 'Cooked bones',
    also: 'chicken bones, rib bones, pork chop bones, turkey carcass, steak bones',
    severity: 'moderate',
    why: 'Cooking makes bones brittle. They splinter into sharp pieces that can cut or block the gut.',
    signs: 'Gagging, vomiting, straining to poop, bloody stool, a painful belly or not eating, over the next 1 to 3 days.',
    amount: 'One bone can cause trouble. Larger dogs often pass small pieces, but sharp splinters are a risk at any size.',
    act: 'today',
    todo: 'Call your vet for advice today. Do not make your dog vomit: sharp pieces can do more damage coming back up.',
  },
  {
    name: 'Fatty trimmings, bacon and fried food',
    also: 'turkey skin, ham, sausage, gravy, grease, butter, fast food, holiday leftovers',
    severity: 'moderate',
    why: 'A sudden load of fat can inflame the pancreas (pancreatitis), which can be serious.',
    signs: 'Vomiting, diarrhea, a hunched back, a painful belly and not eating, usually within 1 to 3 days.',
    amount: 'A big helping of fatty leftovers is the typical trigger. Small dogs and breeds such as Miniature Schnauzers are more prone.',
    act: 'watch',
    todo: 'Watch at home. Call your vet the same day if your dog vomits more than once, seems in pain or will not eat.',
  },
  {
    name: 'Fruit pits: cherry, peach, apricot, plum',
    also: 'nectarine pits, mango pits, fruit stones, cherry stems, persimmon seeds',
    severity: 'moderate',
    why: 'Pits, stems and leaves contain compounds that release cyanide when crushed, and large pits can block the gut. The fruit flesh itself is fine.',
    signs: 'Vomiting, not eating and belly pain if a pit is stuck. Rarely, bright red gums, dilated pupils and trouble breathing.',
    amount: 'One swallowed peach or apricot pit can block a medium dog. A few chewed cherry pits are unlikely to poison a large dog.',
    act: 'today',
  },
  {
    name: 'Rhubarb leaves',
    also: 'rhubarb plant, garden rhubarb',
    severity: 'moderate',
    why: 'Contain soluble oxalates, which bind calcium in the blood and can damage the kidneys. The stalks contain less.',
    signs: 'Drooling, vomiting, diarrhea, tremors or weakness from low calcium, and changes in thirst and urination.',
    amount: 'Chewing on the leaves is the main risk. Small dogs are affected by less.',
    act: 'today',
  },
  {
    name: 'Star fruit',
    also: 'carambola',
    severity: 'moderate',
    why: 'Contains soluble oxalates that lower blood calcium and can injure the kidneys.',
    signs: 'Drooling, vomiting, tremors, weakness, and more thirst and urination.',
    amount: 'Unripe fruit holds more oxalate. Any amount eaten by a small dog is worth a call.',
    act: 'today',
  },
  {
    name: 'Nutmeg',
    also: 'mace, pumpkin pie spice, eggnog, spiced baking',
    severity: 'moderate',
    why: 'Contains myristicin, which affects the nervous system.',
    signs: 'Disorientation, agitation, a racing heart, high blood pressure, a dry mouth and belly pain. Seizures in large amounts.',
    amount: 'A pinch baked into food is unlikely to cause problems. Eating ground nutmeg from the jar or a whole nut can.',
    act: 'today',
  },
  {
    name: 'Baking soda and baking powder',
    also: 'sodium bicarbonate, bicarbonate of soda, leavening',
    severity: 'moderate',
    why: 'Large amounts upset the body\'s salt and acid balance and can cause bloating.',
    signs: 'Vomiting, a swollen belly, weakness, muscle spasms and a fast or irregular heartbeat.',
    amount: 'Baked goods are fine. Eating spoonfuls from the box is not.',
    act: 'today',
  },

  // Mild or caution
  {
    name: 'Salty snacks',
    also: 'chips, pretzels, popcorn, crackers, salted nuts',
    severity: 'mild',
    why: 'Salty food makes dogs thirsty and can upset the stomach. Flavored snacks may contain onion or garlic powder.',
    signs: 'Thirst, peeing more, vomiting or diarrhea.',
    amount: 'A few chips are not a problem. A whole bag for a small dog is worth a call.',
    act: 'watch',
  },
  {
    name: 'Avocado',
    also: 'guacamole, avocado pit, avocado toast',
    severity: 'mild',
    why: 'Dogs are much less sensitive to persin than birds or horses. The real risks are the fatty flesh, the pit, and guacamole, which often contains onion and garlic.',
    signs: 'Vomiting or diarrhea. Repeated vomiting or no appetite if the pit is stuck.',
    amount: 'A little flesh rarely causes trouble. A swallowed pit is a blockage risk: call your vet.',
    act: 'watch',
  },
  {
    name: 'Green potatoes and potato sprouts',
    also: 'potato skins, potato leaves, sprouted potatoes',
    severity: 'mild',
    why: 'Green parts, sprouts and leaves contain solanine.',
    signs: 'Drooling, vomiting, diarrhea and tiredness. Rarely confusion or weakness.',
    amount: 'A small piece of green peel is unlikely to matter. Plain cooked potato is fine.',
    act: 'watch',
  },
  {
    name: 'Tomato plants and green tomatoes',
    also: 'tomato leaves, tomato stems, tomato vines, unripe tomatoes',
    severity: 'mild',
    why: 'Leaves, stems and unripe fruit contain compounds related to solanine. Ripe red tomatoes are fine.',
    signs: 'Drooling, vomiting, diarrhea and tiredness. Rarely weakness or confusion.',
    amount: 'It takes more than a nibble. A dog chewing through a garden bed of plants is worth a call.',
    act: 'watch',
  },
  {
    name: 'Apple seeds and cores',
    also: 'apple core, pear seeds, pear core',
    severity: 'mild',
    why: 'Seeds hold a small amount of a compound that releases cyanide when chewed. Cores can cause choking in small dogs.',
    signs: 'Usually none. Choking or vomiting if a core gets stuck.',
    amount: 'A few seeds are harmless; a dog would need to chew a large number to be at risk. Sliced apple without the core is a fine treat.',
    act: 'watch',
  },
  {
    name: 'Almonds and other hard nuts',
    also: 'pecans, pistachios, cashews, hazelnuts, Brazil nuts, mixed nuts',
    severity: 'mild',
    why: 'Not poisonous like macadamias, but fatty, hard to digest and a choking or blockage risk for small dogs. Salted or flavored nuts add salt, onion or garlic.',
    signs: 'Vomiting, diarrhea and a sore belly. Repeated vomiting if a nut is stuck.',
    amount: 'A nut or two is unlikely to matter. A big handful for a small dog, or nuts in their shells, is worth a call.',
    act: 'watch',
  },
  {
    name: 'Milk and dairy',
    also: 'cheese, cream, yogurt, milkshakes, lactose',
    severity: 'mild',
    why: 'Many adult dogs cannot digest lactose well. Rich cheeses are also fatty and salty.',
    signs: 'Gas, diarrhea and vomiting.',
    amount: 'Small amounts of plain yogurt or cheese are fine for most dogs. A bowl of milk often causes diarrhea.',
    act: 'watch',
  },
  {
    name: 'Ice cream',
    also: 'frozen yogurt, gelato, milkshake, frozen desserts',
    severity: 'mild',
    why: 'Dairy and sugar can upset the stomach. Some flavors contain chocolate, coffee, macadamias, raisins or xylitol.',
    signs: 'Vomiting, diarrhea and gas. Check the flavor for other toxic ingredients.',
    amount: 'A lick of plain vanilla is fine for most dogs. A whole tub, or a risky flavor, is worth checking.',
    act: 'watch',
  },
  {
    name: 'Cinnamon',
    also: 'cinnamon rolls, cinnamon sticks, cinnamon oil, ground cinnamon',
    severity: 'mild',
    why: 'Not toxic in the amounts used in food. Breathing in the powder irritates the airways, and the oil irritates the mouth.',
    signs: 'Coughing, sneezing, mouth irritation, and vomiting or diarrhea in larger amounts.',
    amount: 'A sprinkle is fine. Spoonfuls of powder or cinnamon oil are not. Check cinnamon baked goods for nutmeg, raisins and xylitol.',
    act: 'watch',
  },
  {
    name: 'Citrus peel and seeds',
    also: 'lemon, lime, orange, grapefruit, citrus essential oils',
    severity: 'mild',
    why: 'Peels, seeds and plants contain citric acid and oils that irritate the stomach. A few pieces of orange flesh are fine.',
    signs: 'Vomiting, diarrhea and drooling. Large amounts of plant material can make a dog drowsy.',
    amount: 'A segment or two of orange is fine. Chewed peels, whole lemons or concentrated oils are not.',
    act: 'watch',
  },
  {
    name: 'Spicy food and hot peppers',
    also: 'chili, jalapeño, hot sauce, curry, cayenne, salsa',
    severity: 'mild',
    why: 'Capsaicin irritates the mouth and gut. Spicy dishes often contain onion and garlic too.',
    signs: 'Drooling, pawing at the mouth, thirst, vomiting and diarrhea.',
    amount: 'A small taste causes discomfort rather than harm. Check the dish for onion and garlic.',
    act: 'watch',
  },
  {
    name: 'Raw eggs',
    also: 'raw egg whites, eggnog, batter',
    severity: 'mild',
    why: 'Can carry Salmonella. Raw egg whites eaten often can also reduce how much biotin a dog absorbs.',
    signs: 'Vomiting, diarrhea and fever if the egg was contaminated.',
    amount: 'An occasional raw egg rarely causes trouble for a healthy dog. Cooked eggs are the safer choice.',
    act: 'watch',
  },
  {
    name: 'Candy and sweets',
    also: 'gummies, lollipops, hard candy, jelly beans, Halloween candy',
    severity: 'mild',
    why: 'Sugar is not toxic, but wrappers and sticks can block the gut, and many sweets contain xylitol, chocolate or raisins.',
    signs: 'Vomiting and diarrhea. Check the label for more dangerous ingredients.',
    amount: 'A few sugar sweets usually cause no more than an upset stomach. Sugar-free sweets are a different story.',
    act: 'watch',
  },
]

const SEVERITY_ORDER: Severity[] = ['severe', 'moderate', 'mild']
type Filter = 'all' | Severity

const SORTED = [...FOODS].sort(
  (x, y) => SEVERITY_ORDER.indexOf(x.severity) - SEVERITY_ORDER.indexOf(y.severity) || x.name.localeCompare(y.name),
)

function fold(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
}

const HAYSTACK = new Map(SORTED.map(f => [f, fold([f.name, f.also, f.why, f.signs].join(' '))]))

export default function Calculator() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const words = fold(query).split(/[\s,]+/).filter(Boolean)
  const matching = SORTED.filter(f => words.every(w => HAYSTACK.get(f)!.includes(w)))
  const shown = filter === 'all' ? matching : matching.filter(f => f.severity === filter)
  const countFor = (sv: Filter) => (sv === 'all' ? matching.length : matching.filter(f => f.severity === sv).length)

  const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    ...SEVERITY_ORDER.map(sv => ({ value: sv, label: SEVERITY[sv].label })),
  ]

  return (
    <>
      <div className={c.toolbar}>
        <Field label="Search foods" htmlFor="toxic-search" hint="Try a food, an ingredient or a sign, e.g. grapes, gum, pizza, tremors.">
          <TextInput id="toxic-search" type="search" value={query} onChange={setQuery} placeholder="What did your dog eat?" />
        </Field>
        <div className={c.chips} role="group" aria-label="Filter by severity">
          {filters.map(f => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              className={`${c.chip} ${filter === f.value ? c.chipActive : ''}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
              <span className={c.chipCount}>{countFor(f.value)}</span>
            </button>
          ))}
        </div>
      </div>

      <p className={c.count} aria-live="polite">
        {shown.length === FOODS.length
          ? `Showing all ${FOODS.length} foods, most dangerous first.`
          : `Showing ${shown.length} of ${FOODS.length} foods.`}
      </p>

      {shown.length === 0 && matching.length > 0 ? (
        <div className={c.empty}>
          <strong>No {filter !== 'all' ? SEVERITY[filter].label.toLowerCase() : ''} foods match{query.trim() ? ` "${query.trim()}"` : ''}.</strong>{' '}
          {matching.length} {matching.length === 1 ? 'food in another level does' : 'foods in other levels do'}.{' '}
          <button type="button" className={c.chip} onClick={() => setFilter('all')}>
            Show all levels
          </button>
        </div>
      ) : shown.length === 0 ? (
        <div className={c.empty}>
          <strong>Nothing matches{query.trim() ? ` "${query.trim()}"` : ''}.</strong> Not being on this list does not mean a food is safe. If your dog ate something you are unsure about, call your vet.{' '}
          {(query || filter !== 'all') && (
            <button
              type="button"
              className={c.chip}
              onClick={() => { setQuery(''); setFilter('all') }}
            >
              Clear the search
            </button>
          )}
        </div>
      ) : (
        <ul className={c.list}>
          {shown.map(f => {
            const sev = SEVERITY[f.severity]
            const act = ACT[f.act]
            return (
              <li key={f.name} className={`${c.item} ${sev.className}`}>
                <div className={c.itemHead}>
                  <h3 className={c.itemName}>{f.name}</h3>
                  <Pill tone={sev.tone}>{sev.label}</Pill>
                </div>
                <div className={c.itemAlso}>Also: {f.also}</div>
                <dl className={c.facts}>
                  <dt>Why it is dangerous</dt>
                  <dd>{f.why}</dd>
                  <dt>Signs</dt>
                  <dd>{f.signs}</dd>
                  <dt>How much is a problem</dt>
                  <dd>{f.amount}</dd>
                  <dt>How fast to act</dt>
                  <dd>
                    <span className={`${c.act} ${act.className}`}>{act.label}.</span> {f.todo ?? act.todo}
                  </dd>
                </dl>
                {f.calc && (
                  <Link href={CALCS[f.calc].href} className={c.itemLink}>{CALCS[f.calc].label} →</Link>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
