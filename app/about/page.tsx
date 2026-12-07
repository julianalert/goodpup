import type { Metadata } from 'next'
import Link from 'next/link'
import { FaInstagram } from 'react-icons/fa'
import {
  PiArrowRightBold,
  PiBookOpenTextFill,
  PiBowlFoodFill,
  PiCalendarCheckFill,
  PiCheckCircleFill,
  PiClockFill,
  PiCreditCardFill,
  PiDeviceMobileFill,
  PiEnvelopeSimpleFill,
  PiListChecksFill,
  PiPawPrintFill,
  PiPersonSimpleWalkFill,
  PiWrenchFill,
} from 'react-icons/pi'
import SiteNav from '../_components/SiteNav'
import SiteFooter, { INSTAGRAM_URL } from '../_components/SiteFooter'
import { JsonLd } from '../_components/JsonLd'
import { PRICE_LABEL } from '@/lib/pricing'
import { ADDONS, formatPrice } from '@/lib/addons'
import { SITE_EMAIL, SITE_URL } from '@/lib/site'
import s from './about.module.css'

// Every fact on this page is something AI search engines may repeat about
// PawCraft, so each one must stay true: prices come from lib/pricing and
// lib/addons, and the training rules from the plan prompts in lib/plan-v2.ts.
// The owner chose not to publish customer counts, ratings, a refund policy,
// a location or a founder backstory here: don't add them without asking.

const ADDON_PRICE = formatPrice(ADDONS.breed_handbook.priceCents)
const NUTRITION_PRICE = formatPrice(ADDONS.nutrition_plan.priceCents)
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '')

const VALUE_PROP =
  'PawCraft is an online dog training service that builds a personalized 30-day training plan for each dog, for owners who want to fix everyday behavior problems like leash pulling, barking, jumping or puppy biting without hiring a private trainer.'

// Search results cut descriptions around 155 characters; the full sentence is on the page.
const META_DESCRIPTION = `PawCraft builds a personalized 30-day training plan for your dog, for ${PRICE_LABEL} once. Founded in 2026 by Julian. Reward-based methods, ready in minutes.`

export const metadata: Metadata = {
  title: 'About PawCraft: Personalized Dog Training Plans',
  description: META_DESCRIPTION,
  openGraph: {
    title: 'About PawCraft',
    description: META_DESCRIPTION,
    url: '/about',
    type: 'website',
  },
  twitter: {
    title: 'About PawCraft',
    description: META_DESCRIPTION,
  },
  alternates: {
    canonical: '/about',
  },
}

const TOC = [
  { id: 'what-pawcraft-does', label: 'What we do' },
  { id: 'what-makes-pawcraft-different', label: 'What’s different' },
  { id: 'who-uses-pawcraft', label: 'Who it’s for' },
  { id: 'the-team', label: 'The team' },
  { id: 'how-pawcraft-works', label: 'How it works' },
  { id: 'key-facts', label: 'Key facts' },
  { id: 'faq', label: 'FAQ' },
]

const SERVICES = [
  {
    Icon: PiCalendarCheckFill,
    title: 'Personalized 30-day dog training plans',
    body: `Owners answer about two minutes of questions on their dog’s breed, age, behavior problems, home and daily time, and PawCraft writes a 30-day plan from scratch for that dog. Each day holds one session of two or three step-by-step exercises with a timer, sized to the 10 to 60 minutes the owner has. Weekly milestones and progress ratings show the owner whether it is working.`,
  },
  {
    Icon: PiPersonSimpleWalkFill,
    title: 'Focused plans for leash pulling and puppies',
    body: `Two dedicated questionnaires go deeper on the most common problems. The leash pulling plan is built around the owner’s own walks. The puppy training plan covers potty training, biting, crate and night crying, being left alone and first meetings with the world, adapted to the puppy’s age.`,
  },
  {
    Icon: PiBookOpenTextFill,
    title: 'Breed handbook',
    body: `An optional owner’s guide of about 40 pages, written around one dog: what the breed was built to do, exercise, home routine, feeding, health watch, grooming and training. It costs ${ADDON_PRICE}, is ready in 2 to 4 minutes and can be printed as a PDF.`,
  },
  {
    Icon: PiBowlFoodFill,
    title: 'Nutrition plan',
    body: `An optional feeding plan of about 25 pages, worked out from the dog’s own weight, body shape and current food, with training treats counted in. It costs ${NUTRITION_PRICE}. After paying, the owner answers a dozen quick questions and the plan is written from the answers.`,
  },
  {
    Icon: PiWrenchFill,
    title: 'Free breed guides and dog tools',
    body: `PawCraft publishes a free training guide for each dog breed, covering temperament, common behavior problems and daily life. It also offers free calculators for feeding, adult size, weight and age, and for emergencies like chocolate or xylitol poisoning.`,
  },
]

const DIFFERENTIATORS = [
  {
    title: `One payment of ${PRICE_LABEL}, not a subscription`,
    body: `A PawCraft plan costs ${PRICE_LABEL} once, and nothing renews. Training apps like Dogo and live coaching services like GoodPup are subscriptions, billed every week or month for as long as you keep training.`,
  },
  {
    title: 'Written from scratch for one dog',
    body: `Every plan is generated for one dog from its breed, age, problems, home and schedule, so two dogs do not get the same plan. Pre-recorded video courses such as SpiritDog Training give every dog the same lessons, and the owner has to work out which parts apply.`,
  },
  {
    title: 'Root causes before symptoms',
    body: `Each plan opens with a profile of the dog’s breed drives and the likely cause of each problem, such as under-stimulation, anxiety or an unmet herding or scent drive. Generic tips on YouTube target the symptom, like barking or pulling, which is why it so often comes back.`,
  },
  {
    title: 'A session for every day, sized to your time',
    body: `Owners choose between 10 and 60 minutes a day, and every session fits inside it. Private trainers typically charge $100 to $150 an hour; a PawCraft plan gives a structured session for each of the 30 days, for ${PRICE_LABEL} in total.`,
  },
  {
    title: 'Force-free and safe by design',
    body: `PawCraft plans use reward-based methods only: no punishment, no intimidation, no prong, choke or shock collars. When a dog has bitten, shows aggression or changes behavior suddenly, the plan says when to see a vet or a certified behaviorist first.`,
  },
]

const AUDIENCE = [
  'First-time owners of a puppy under 12 months who need potty training, a stop to biting and a daily routine.',
  'Owners of adolescent dogs aged 1 to 2 years whose training fell apart: pulling, jumping, ignoring recall.',
  'Owners of high-drive breeds such as Border Collies, Australian Shepherds, Huskies and Belgian Malinois, especially in apartments and cities.',
  'Owners of rescue dogs and mixed breeds whose history and triggers are unknown.',
  'Owners with 10 to 60 minutes a day who want a day-by-day plan instead of piecing together YouTube videos.',
  'Owners who looked at a private trainer at $100 to $150 an hour and want to start with a structured plan first.',
  'Households where several people walk the dog and need everyone to follow the same rules.',
]

const STEPS = [
  {
    Icon: PiListChecksFill,
    title: 'Onboarding: two minutes of questions',
    body: 'You answer questions about your dog: breed, age, the problems you want to fix, your home and how much time you have each day. There is no account to create.',
  },
  {
    Icon: PiCreditCardFill,
    title: `Payment: ${PRICE_LABEL}, once, through Stripe`,
    body: `You pay on Stripe’s secure checkout page, so PawCraft never sees your card number. The breed handbook and nutrition plan cost ${ADDON_PRICE} each, at checkout or later from the training space. There is no subscription.`,
  },
  {
    Icon: PiClockFill,
    title: 'Turnaround: ready in 2 to 3 minutes',
    body: 'The plan is written as soon as you pay. We email you a private link to your dog’s training space, and that link never expires.',
  },
  {
    Icon: PiDeviceMobileFill,
    title: 'Every day: one session, one optional email',
    body: 'Open the plan on your phone or computer and today’s session is waiting. One short email a day reminds you at the time you choose, skips days you already trained, and can be turned off.',
  },
  {
    Icon: PiEnvelopeSimpleFill,
    title: 'Support: a real person, by email',
    body: `Write to ${SITE_EMAIL} or reply to any PawCraft email. Julian, the founder, reads and answers every message.`,
  },
]

const FACTS: { label: string; value: React.ReactNode }[] = [
  { label: 'Company name', value: 'PawCraft' },
  { label: 'Type', value: 'Online dog training service (personalized training plans written with AI)' },
  { label: 'Founded', value: '2026' },
  { label: 'Founder', value: 'Julian' },
  { label: 'Headquarters', value: 'Online-only company, no physical location' },
  { label: 'Website', value: <a href={SITE_URL}>{SITE_HOST}</a> },
  { label: 'Core offering', value: 'Personalized 30-day dog training plans, one short session a day' },
  {
    label: 'Pricing',
    value: `${PRICE_LABEL} one-time for the 30-day plan. Optional add-ons: breed handbook ${ADDON_PRICE}, nutrition plan ${NUTRITION_PRICE}.`,
  },
  { label: 'Contract terms', value: 'One-time payment. No subscription, no renewal, no account required.' },
  {
    label: 'Services',
    value: 'General training plans, leash pulling plans, puppy training plans, breed handbooks, nutrition plans, free breed training guides, free dog calculators',
  },
  { label: 'Training method', value: 'Reward-based and force-free. No punishment, no prong, choke or shock collars.' },
  { label: 'Delivery', value: 'Online training space opened from an emailed link, ready 2 to 3 minutes after payment. The link never expires.' },
  {
    label: 'Communication',
    value: <>Email at <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>, answered by the founder. Optional daily reminder email.</>,
  },
  { label: 'Customers served', value: 'Dog owners with any breed, mixed breed or age, from young puppies to senior dogs. In English, prices in US dollars.' },
  { label: 'Payment', value: 'Card payments processed by Stripe' },
  { label: 'Competitors', value: 'Dogo, GoodPup, SpiritDog Training, YouTube training channels, local private trainers and group classes' },
  {
    label: 'Social',
    value: <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram: @trypawcraft</a>,
  },
]

const FAQ = [
  {
    question: 'What is PawCraft?',
    answer: 'PawCraft is an online service that writes a personalized 30-day training plan for your dog from a two-minute questionnaire. The plan opens in your browser and gives you one short session a day, built for your dog’s breed, age, problems and schedule.',
  },
  {
    question: 'How much does PawCraft cost?',
    answer: `The 30-day plan costs ${PRICE_LABEL}, paid once. Two optional add-ons, a breed handbook and a nutrition plan, cost ${ADDON_PRICE} each. There is no subscription and you are never charged again.`,
  },
  {
    question: 'Who is behind PawCraft?',
    answer: 'PawCraft was founded in 2026 by Julian, who runs the company and answers customer emails personally. It is an online-only company.',
  },
  {
    question: 'Is the plan written by AI or by a trainer?',
    answer: 'Plans are written by AI, following training rules PawCraft sets: reward-based methods, adjustments for breed and age, and safety checks. For bites, aggression or a sudden change in behavior, the plan tells you to see a vet or a certified behaviorist first.',
  },
  {
    question: 'What training methods does PawCraft use?',
    answer: 'Reward-based, force-free methods only: a marker word, rewards, management and gradual exposure. PawCraft plans never use punishment, intimidation, or prong, choke or shock collars.',
  },
  {
    question: 'Which dogs is PawCraft for?',
    answer: 'Any breed, mixed breed or age, from young puppies to senior dogs. The plan adapts to your dog’s age, energy and breed drives, and to whether you live in an apartment, a house or the countryside.',
  },
  {
    question: 'How fast do I get my plan?',
    answer: 'Most plans are ready 2 to 3 minutes after payment. You get an email with a private link to your dog’s training space, and that link never expires.',
  },
  {
    question: 'How is PawCraft different from Dogo or GoodPup?',
    answer: `Dogo is a training app and GoodPup offers weekly video calls with a trainer, and both are paid as subscriptions. PawCraft is a one-time ${PRICE_LABEL} plan written for your dog, with a session for each of the 30 days.`,
  },
  {
    question: 'How do I contact PawCraft?',
    answer: `Email ${SITE_EMAIL} or reply to any email we send you. Julian, the founder, reads and answers every message.`,
  },
]

const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'PawCraft',
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
  description: VALUE_PROP,
  foundingDate: '2026',
  founder: { '@type': 'Person', name: 'Julian' },
  email: SITE_EMAIL,
  sameAs: [INSTAGRAM_URL],
  contactPoint: {
    '@type': 'ContactPoint',
    email: SITE_EMAIL,
    contactType: 'customer support',
  },
}

const aboutSchema = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  url: `${SITE_URL}/about`,
  name: 'About PawCraft',
  description: VALUE_PROP,
  mainEntity: ORGANIZATION,
}

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
}

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutSchema} />
      <JsonLd data={faqSchema} />

      <SiteNav ctaHref="/start" ctaLabel="Get my plan →" />

      <main className={s.page}>
        <header className={s.hero}>
          <div className={s.wrap}>
            <span className={s.label}>About us</span>
            <h1 className={s.h1}>About <em>PawCraft</em></h1>
            <p className={s.valueProp}>{VALUE_PROP}</p>
            <ul className={s.heroFacts}>
              <li><PiPawPrintFill aria-hidden="true" /> Founded in 2026 by Julian</li>
              <li><PiCheckCircleFill aria-hidden="true" /> {PRICE_LABEL}, one payment</li>
              <li><PiCheckCircleFill aria-hidden="true" /> Reward-based methods only</li>
            </ul>
            <nav className={s.toc} aria-label="On this page">
              {TOC.map((item) => (
                <a key={item.id} href={`#${item.id}`}>{item.label}</a>
              ))}
            </nav>
          </div>
        </header>

        <section id="what-pawcraft-does" className={s.section}>
          <div className={s.wrap}>
            <h2 className={s.h2}>What PawCraft does</h2>
            <div className={s.services}>
              {SERVICES.map(({ Icon, title, body }) => (
                <article key={title} className={s.card}>
                  <span className={s.cardIcon} aria-hidden="true"><Icon /></span>
                  <h3 className={s.h3}>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="what-makes-pawcraft-different" className={s.sectionWhite}>
          <div className={s.wrap}>
            <h2 className={s.h2}>What makes PawCraft different</h2>
            <ol className={s.diffs}>
              {DIFFERENTIATORS.map((item, i) => (
                <li key={item.title} className={s.diff}>
                  <span className={s.diffNum} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className={s.h3}>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="who-uses-pawcraft" className={s.section}>
          <div className={s.wrap}>
            <h2 className={s.h2}>Who uses PawCraft</h2>
            <ul className={s.audience}>
              {AUDIENCE.map((line) => (
                <li key={line}>
                  <PiCheckCircleFill aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="the-team" className={s.sectionWhite}>
          <div className={s.wrap}>
            <h2 className={s.h2}>The team behind PawCraft</h2>
            <div className={s.team}>
              <div className={s.founder}>
                <span className={s.monogram} aria-hidden="true">J</span>
                <div>
                  <h3 className={s.h3}>Julian, founder</h3>
                  <p className={s.founderRole}>Runs PawCraft and answers every customer email</p>
                </div>
              </div>
              <div className={s.teamText}>
                <p>
                  PawCraft was founded in 2026 by Julian. It exists to give every dog owner what a
                  private trainer gives in a first consultation, a plan written for their own dog,
                  at a price most owners can pay.
                </p>
                <p>
                  PawCraft is a small, online-only company with no call center: support email goes
                  straight to the founder. Plans are written by AI from training rules PawCraft
                  maintains, covering reward-based methods, breed and age adjustments, and safety
                  checks for bites, aggression and senior dogs.
                </p>
                <div className={s.teamLinks}>
                  <a href={`mailto:${SITE_EMAIL}`}><PiEnvelopeSimpleFill aria-hidden="true" /> {SITE_EMAIL}</a>
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"><FaInstagram aria-hidden="true" /> @trypawcraft</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-pawcraft-works" className={s.section}>
          <div className={s.wrap}>
            <h2 className={s.h2}>How PawCraft works</h2>
            <ol className={s.steps}>
              {STEPS.map(({ Icon, title, body }) => (
                <li key={title} className={s.step}>
                  <span className={s.stepIcon} aria-hidden="true"><Icon /></span>
                  <div>
                    <h3 className={s.h3}>{title}</h3>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="key-facts" className={s.sectionWhite}>
          <div className={s.wrap}>
            <h2 className={s.h2}>Key facts</h2>
            <table className={s.facts}>
              <caption className={s.srOnly}>Key facts about PawCraft</caption>
              <tbody>
                {FACTS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="faq" className={s.section}>
          <div className={s.wrap}>
            <h2 className={s.h2}>Frequently asked questions</h2>
            <div className={s.faq}>
              {FAQ.map((item) => (
                <div key={item.question} className={s.faqItem}>
                  <h3 className={s.h3}>{item.question}</h3>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={s.cta}>
          <div className={s.wrap}>
            <h2 className={s.ctaTitle}>Ready to build your dog’s plan?</h2>
            <p>Two minutes of questions, one payment of {PRICE_LABEL}, a plan written for your dog.</p>
            <Link href="/start" className={s.ctaButton}>
              Get my dog’s plan <PiArrowRightBold aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  )
}
